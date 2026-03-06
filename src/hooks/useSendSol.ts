import {
  transact,
  Web3MobileWallet,
} from "@solana-mobile/mobile-wallet-adapter-protocol-web3js";
import { APP_IDENTITY, CLUSTER } from "../utils/constants";
import {
  PublicKey,
  Transaction,
  SystemProgram,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  createTransferInstruction,
  getAssociatedTokenAddress,
  createAssociatedTokenAccountInstruction,
  TOKEN_PROGRAM_ID,
  ASSOCIATED_TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { buildLegacyTransferTransaction, connection } from "./useTransactions";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getTokenBySymbol, Token } from "../utils/tokens";
import { calculateFee } from "../utils/seeker";
import { TIPJAR_TREASURY_WALLET } from "../utils/constants";

/**
 * Send native SOL with optional fee deduction
 */
export async function sendSol(
  recipientAddress: string,
  amountInSol: number,
  fromPubkey: PublicKey,
  isSeeker: boolean = false,
): Promise<string | null> {
  try {
    const cachedToken = await AsyncStorage.getItem("mwa_auth_token");
    const toPubkey = new PublicKey(recipientAddress);
    const treasuryPubkey = new PublicKey(TIPJAR_TREASURY_WALLET);

    // Calculate fee (0% for Seeker, 0.5% for others)
    const feeAmount = calculateFee(amountInSol, isSeeker);

    console.log(`[DEBUG] Sending ${amountInSol} SOL + ${feeAmount} SOL fee...`);
    const { blockhash } = await connection.getLatestBlockhash();

    // Create transaction with TWO transfers:
    // 1. Tip to recipient
    // 2. Fee to treasury (if any)
    const transaction = new Transaction({
      feePayer: fromPubkey,
      blockhash: blockhash,
      lastValidBlockHeight: (await connection.getLatestBlockhash())
        .lastValidBlockHeight,
    });

    // Add transfer to recipient (exact amount requested)
    const tipLamports = amountInSol * LAMPORTS_PER_SOL;
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: fromPubkey,
        toPubkey: toPubkey,
        lamports: tipLamports,
      }),
    );

    // Add fee transfer to treasury (if fee exists)
    if (feeAmount > 0) {
      const feeLamports = feeAmount * LAMPORTS_PER_SOL;
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: fromPubkey,
          toPubkey: treasuryPubkey,
          lamports: feeLamports,
        }),
      );
    }

    return await transact(async (wallet: Web3MobileWallet) => {
      // Always request fresh authorization for wallet signing
      // Don't reuse cached tokens as they may be invalid for new transactions
      const authResult = await wallet.authorize({
        identity: APP_IDENTITY,
        chain: CLUSTER,
        // Don't pass cached token - get fresh auth
      });

      await AsyncStorage.setItem("mwa_auth_token", authResult.auth_token);

      const signedTransactions = await wallet.signTransactions({
        transactions: [transaction],
      });

      const signedTx = signedTransactions[0];
      const signature = await connection.sendRawTransaction(
        signedTx.serialize(),
        {
          skipPreflight: false,
          preflightCommitment: "confirmed",
        },
      );

      console.log("[DEBUG] SOL Transfer signature:", signature);
      return signature;
    });
  } catch (error: any) {
    console.error("[DEBUG] sendSol error:", error);
    handleTransactionError(error);
    return null;
  }
}

/**
 * Send SPL tokens (USDC, USDT, BONK, etc) with optional fee deduction
 */
export async function sendToken(
  recipientAddress: string,
  amount: number,
  fromPubkey: PublicKey,
  token: Token,
  isSeeker: boolean = false,
): Promise<string | null> {
  try {
    const cachedToken = await AsyncStorage.getItem("mwa_auth_token");
    const toPubkey = new PublicKey(recipientAddress);
    const mintPubkey = new PublicKey(token.mint);

    // Calculate fee (0% for Seeker, 0.5% for others)
    const feeAmount = calculateFee(amount, isSeeker);

    console.log(
      `[DEBUG] Sending ${amount} ${token.symbol} + ${feeAmount} ${token.symbol} fee...`,
    );

    // Get latest blockhash
    const { blockhash } = await connection.getLatestBlockhash();

    // Get sender's token account
    const fromTokenAccount = await getAssociatedTokenAddress(
      mintPubkey,
      fromPubkey,
    );

    // Get or create recipient's token account
    const toTokenAccount = await getAssociatedTokenAddress(
      mintPubkey,
      toPubkey,
    );

    // Get treasury token account for fees
    const treasuryPubkey = new PublicKey(TIPJAR_TREASURY_WALLET);
    const treasuryTokenAccount = await getAssociatedTokenAddress(
      mintPubkey,
      treasuryPubkey,
    );

    // Check if recipient token account exists
    const toAccountInfo = await connection.getAccountInfo(toTokenAccount);
    const recipientAccountExists = toAccountInfo !== null;

    // Check if treasury token account exists
    const treasuryAccountInfo =
      await connection.getAccountInfo(treasuryTokenAccount);
    const treasuryAccountExists = treasuryAccountInfo !== null;

    // Convert amounts to token's smallest unit
    const tipAmount = Math.floor(amount * Math.pow(10, token.decimals));
    const feeTokenAmount = Math.floor(feeAmount * Math.pow(10, token.decimals));

    // Build transaction
    const transaction = new Transaction({
      feePayer: fromPubkey,
      blockhash: blockhash,
      lastValidBlockHeight: (await connection.getLatestBlockhash())
        .lastValidBlockHeight,
    });

    // If recipient token account doesn't exist, create it
    if (!recipientAccountExists) {
      console.log("[DEBUG] Creating recipient token account...");
      transaction.add(
        createAssociatedTokenAccountInstruction(
          fromPubkey, // payer
          toTokenAccount, // associated token account
          toPubkey, // owner
          mintPubkey, // mint
        ),
      );
    }

    // If treasury token account doesn't exist and we have a fee, create it
    if (!treasuryAccountExists && feeTokenAmount > 0) {
      console.log("[DEBUG] Creating treasury token account...");
      transaction.add(
        createAssociatedTokenAccountInstruction(
          fromPubkey, // payer
          treasuryTokenAccount, // associated token account
          treasuryPubkey, // owner
          mintPubkey, // mint
        ),
      );
    }

    // Add transfer instruction for TIP to recipient
    transaction.add(
      createTransferInstruction(
        fromTokenAccount, // source
        toTokenAccount, // destination
        fromPubkey, // owner
        tipAmount, // amount in smallest units (TIP ONLY, not including fee)
      ),
    );

    // Add transfer instruction for FEE to treasury (if any)
    if (feeTokenAmount > 0) {
      transaction.add(
        createTransferInstruction(
          fromTokenAccount, // source
          treasuryTokenAccount, // destination
          fromPubkey, // owner
          feeTokenAmount, // amount in smallest units (FEE ONLY)
        ),
      );
    }

    // Don't serialize yet - pass the transaction object to signTransactions
    return await transact(async (wallet: Web3MobileWallet) => {
      // Always request fresh authorization for wallet signing
      // Don't reuse cached tokens as they may be invalid for new transactions
      const authResult = await wallet.authorize({
        identity: APP_IDENTITY,
        chain: CLUSTER,
        // Don't pass cached token - get fresh auth
      });

      await AsyncStorage.setItem("mwa_auth_token", authResult.auth_token);

      const signedTransactions = await wallet.signTransactions({
        transactions: [transaction],
      });

      const signedTx = signedTransactions[0];
      const signature = await connection.sendRawTransaction(
        signedTx.serialize(),
        {
          skipPreflight: false,
          preflightCommitment: "confirmed",
        },
      );

      console.log(`[DEBUG] ${token.symbol} Transfer signature:`, signature);
      return signature;
    });
  } catch (error: any) {
    console.error(`[DEBUG] sendToken error for ${token.symbol}:`, error);
    handleTransactionError(error);
    return null;
  }
}

/**
 * Unified send function - routes to SOL or SPL token transfer
 */
export async function sendAndConfirm(
  recipientAddress: string,
  amount: number,
  fromPubkey: PublicKey,
  tokenSymbol: string = "SOL",
  isSeeker: boolean = false,
): Promise<string | null> {
  try {
    let signature: string | null;

    if (tokenSymbol === "SOL") {
      // Native SOL transfer
      signature = await sendSol(recipientAddress, amount, fromPubkey, isSeeker);
    } else {
      // SPL token transfer
      const token = getTokenBySymbol(tokenSymbol);
      if (!token) {
        Toast.show({
          type: "error",
          text1: "Token Not Supported",
          text2: `${tokenSymbol} is not available`,
        });
        return null;
      }
      signature = await sendToken(
        recipientAddress,
        amount,
        fromPubkey,
        token,
        isSeeker,
      );
    }

    if (!signature) return null;

    // Wait for confirmation
    console.log("[DEBUG] Waiting for confirmation...");
    const confirmation = await connection.confirmTransaction(
      signature,
      "confirmed",
    );

    if (confirmation.value.err) {
      throw new Error(
        `Transaction failed: ${JSON.stringify(confirmation.value.err)}`,
      );
    }

    console.log("[DEBUG] Transaction confirmed!");
    return signature;
  } catch (error: any) {
    console.error("[DEBUG] sendAndConfirm error:", error);
    Toast.show({
      type: "error",
      text1: "Transaction Error",
      text2: error.message || "Failed to send",
    });
    return null;
  }
}

/**
 * Handle transaction errors with user-friendly messages
 */
function handleTransactionError(error: any) {
  let title = "Error";
  let message = error.message || "Transaction failed. Please try again.";

  if (error.code === 4001 || error.name === "CancellationException") {
    title = "Cancelled";
    message = "Transaction was cancelled. Please try again.";
  } else if (error.code === -32603) {
    title = "Failed";
    message =
      "Transaction simulation failed. Check your balance and try again.";
  } else if (
    error.message?.includes("Attempt to debit an account but found no record")
  ) {
    title = "Insufficient Balance";
    message = "You don't have enough tokens for this transaction.";
  }

  Toast.show({
    type: "error",
    text1: title,
    text2: message,
  });
}
