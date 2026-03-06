import { Connection, PublicKey } from '@solana/web3.js';
import { 
  unpackMint, 
  getMetadataPointerState, 
  getTokenGroupMemberState, 
  TOKEN_2022_PROGRAM_ID 
} from '@solana/spl-token';
import { HELIUS_RPC_URL } from './constants';

// Official Seeker Genesis Token constants
const SGT_MINT_AUTHORITY = 'GT2zuHVaZQYZSyQMgJPLzvkmyztfyXg2NJunqFp4p3A4';
const SGT_METADATA_ADDRESS = 'GT22s89nU4iWFkNXj1Bw6uYhJJWDRPpShHt4Bk8f99Te';
const SGT_GROUP_MINT_ADDRESS = 'GT22s89nU4iWFkNXj1Bw6uYhJJWDRPpShHt4Bk8f99Te';

/**
 * Check if a wallet owns a Seeker Genesis Token
 * Uses Helius RPC's getTokenAccountsByOwnerV2 for efficient pagination
 * 
 * This is the OFFICIAL method from Solana Mobile documentation
 */
export async function checkWalletForSGT(walletAddress: string): Promise<boolean> {
  try {
    const connection = new Connection(HELIUS_RPC_URL);
    
    // Use getTokenAccountsByOwnerV2 with pagination (Helius-specific method)
    let allTokenAccounts: any[] = [];
    let paginationKey: string | null = null;
    let pageCount = 0;

    console.log(`[Seeker] Starting paginated fetch for wallet: ${walletAddress}`);

    do {
      pageCount++;
      console.log(`[Seeker] Fetching page ${pageCount}...`);

      const requestPayload: any = {
        jsonrpc: '2.0',
        id: `page-${pageCount}`,
        method: 'getTokenAccountsByOwnerV2',
        params: [
          walletAddress,
          { programId: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb' }, // Token-2022 program ID
          {
            encoding: 'jsonParsed',
            limit: 1000, // Maximum accounts per request
            ...(paginationKey && { paginationKey }),
          },
        ],
      };

      const response: Response = await fetch(HELIUS_RPC_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: any = await response.json();

      if (data.error) {
        throw new Error(`RPC error: ${data.error.message}`);
      }

      const pageResults = data.result?.value?.accounts || [];
      console.log(`[Seeker] Page ${pageCount}: Found ${pageResults.length} token accounts`);

      if (pageResults.length > 0) {
        allTokenAccounts.push(...pageResults);
      }

      paginationKey = data.result?.paginationKey || null;

      if (data.result?.totalResults) {
        console.log(`[Seeker] Total results available: ${data.result.totalResults}`);
      }
    } while (paginationKey); // Continue until no more pages

    console.log(
      `[Seeker] Completed pagination: ${pageCount} pages, ${allTokenAccounts.length} total token accounts`
    );

    if (allTokenAccounts.length === 0) {
      console.log('[Seeker] No Token-2022 accounts found for this wallet.');
      return false;
    }

    // Extract mint addresses from token accounts
    const mintPubkeys = allTokenAccounts
      .map((accountInfo) => {
        try {
          if (accountInfo?.account?.data?.parsed?.info?.mint) {
            return new PublicKey(accountInfo.account.data.parsed.info.mint);
          }
          return null;
        } catch (error) {
          return null;
        }
      })
      .filter((mintPubkey): mintPubkey is PublicKey => mintPubkey !== null);

    console.log(`[Seeker] Extracted ${mintPubkeys.length} mint addresses`);

    // Fetch all mint account data in batches of 100 to avoid RPC limits
    const BATCH_SIZE = 100;
    const mintAccountInfos: (any | null)[] = [];

    for (let i = 0; i < mintPubkeys.length; i += BATCH_SIZE) {
      const batch = mintPubkeys.slice(i, i + BATCH_SIZE);
      console.log(
        `[Seeker] Fetching mint info batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(
          mintPubkeys.length / BATCH_SIZE
        )}`
      );

      const batchResults = await connection.getMultipleAccountsInfo(batch);
      mintAccountInfos.push(...batchResults);
    }

    // Check each mint for SGT verification
    console.log(`[Seeker] Checking ${mintAccountInfos.length} mints for SGT verification...`);

    for (let i = 0; i < mintAccountInfos.length; i++) {
      const mintInfo = mintAccountInfos[i];
      if (!mintInfo) continue;

      const mintPubkey = mintPubkeys[i];

      try {
        // Unpack the raw mint account data
        const mint = unpackMint(mintPubkey, mintInfo, TOKEN_2022_PROGRAM_ID);
        const mintAuthority = mint.mintAuthority?.toBase58();

        const hasCorrectMintAuthority = mintAuthority === SGT_MINT_AUTHORITY;

        // Check for correct SGT Metadata
        const metadataPointer = getMetadataPointerState(mint);
        const hasCorrectMetadata =
          metadataPointer &&
          metadataPointer.authority?.toBase58() === SGT_MINT_AUTHORITY &&
          metadataPointer.metadataAddress?.toBase58() === SGT_METADATA_ADDRESS;

        // Check for correct SGT Group Member
        const tokenGroupMemberState = getTokenGroupMemberState(mint);
        const hasCorrectGroupMember =
          tokenGroupMemberState &&
          tokenGroupMemberState.group?.toBase58() === SGT_GROUP_MINT_ADDRESS;

        // If all extensions match and mint authority is correct, then it is an SGT
        if (hasCorrectMintAuthority && hasCorrectMetadata && hasCorrectGroupMember) {
          console.log(
            `[Seeker] ✅ VERIFIED SGT FOUND: Wallet holds a verified SGT (${mint.address.toBase58()}).`
          );
          return true;
        }
      } catch (mintError: any) {
        // Skip this mint if we can't unpack it
        console.log(`[Seeker] Warning: Could not unpack mint ${mintPubkey.toBase58()}: ${mintError.message}`);
        continue;
      }
    }

    // No verified SGT found in wallet
    console.log('[Seeker] No verified SGT found in wallet.');
    return false;
  } catch (error: any) {
    console.error('[Seeker] Error verifying SGT ownership:', error.message);
    return false;
  }
}

/**
 * Get Seeker-exclusive perks
 */
export const getSeekerPerks = () => {
  return {
    zeroFees: true,
    exclusiveBadges: true,
    prioritySupport: true,
    earlyFeatures: true,
    seekerRewards: true,
  };
};

/**
 * Calculate fee based on Seeker status
 */
export const calculateFee = (amount: number, isSeeker: boolean): number => {
  if (isSeeker) {
    return 0; // 0% for Seeker users
  }
  return amount * 0.005; // 0.5% for non-Seeker users
};
