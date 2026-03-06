import React, { useState, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  ScrollView,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import ConfettiCannon from "react-native-confetti-cannon";
import { sendAndConfirm } from "../hooks/useSendSol";
import { PublicKey } from "@solana/web3.js";
import { useTipHistory } from "../hooks/useTipHistory";
import { useStreak } from "../hooks/useStreak";
import { useAchievements } from "../hooks/useAchievements";
import { haptics } from "../utils/haptics";
import { checkWalletForSGT, calculateFee } from "../utils/seeker";
import { CustomAlert } from "../components/CustomAlert";
import {
  SUPPORTED_TOKENS,
  Token,
  formatTokenAmount,
  PRESET_AMOUNTS,
} from "../utils/tokens";
import { colors, spacing, borderRadius, shadows, typography } from "../utils/theme";

interface SendScreenProps {
  onBack: () => void;
  publicKey: PublicKey;
  initialRecipient?: string;
}

export function SendScreen({
  onBack,
  publicKey,
  initialRecipient = "",
}: SendScreenProps) {
  const [recipient, setRecipient] = useState(initialRecipient);
  const [amount, setAmount] = useState("");
  const [sending, setSending] = useState(false);
  const [isSeeker, setIsSeeker] = useState(false);
  const [checkingSeeker, setCheckingSeeker] = useState(false);
  const [showFeeAcceptance, setShowFeeAcceptance] = useState(false);
  const [pendingFeeApproval, setPendingFeeApproval] = useState(false);
  const confettiRef = useRef<any>(null);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [selectedToken, setSelectedToken] = useState<Token>(
    SUPPORTED_TOKENS[0],
  );

  const { addTip, stats } = useTipHistory(publicKey.toBase58());
  const { recordTip, streak } = useStreak();
  const { checkAndUnlock, newlyUnlocked, clearNewlyUnlocked } =
    useAchievements();

  React.useEffect(() => {
    if (publicKey) {
      checkForSeekerToken();
    }
  }, [publicKey]);

  const checkForSeekerToken = async () => {
    setCheckingSeeker(true);
    try {
      const hasSGT = await checkWalletForSGT(publicKey.toBase58());
      setIsSeeker(hasSGT);
    } catch (error) {
      console.error("[SendScreen] Error checking Seeker:", error);
    } finally {
      setCheckingSeeker(false);
    }
  };

  const currentPresets =
    PRESET_AMOUNTS[selectedToken.symbol as keyof typeof PRESET_AMOUNTS] ||
    PRESET_AMOUNTS.SOL;

  const handleTokenSelect = (symbol: string) => {
    haptics.selection();
    const token = SUPPORTED_TOKENS.find((t) => t.symbol === symbol);
    if (token) {
      setSelectedToken(token);
      setAmount("");
    }
  };

  const handlePresetSelect = (value: number, displayValue: string) => {
    haptics.selection();
    setAmount(displayValue);
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1.05, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  const getFeeAmount = (): number => {
    if (!amount) return 0;
    return calculateFee(parseFloat(amount), isSeeker);
  };

  const getTotalAmount = (): number => {
    const baseAmount = parseFloat(amount) || 0;
    return baseAmount + getFeeAmount();
  };

  const handleSendWithFeeCheck = async () => {
    if (!recipient || !amount) {
      haptics.warning();
      Toast.show({
        type: "error",
        text1: "Missing Info",
        text2: "Please provide a recipient and amount.",
      });
      return;
    }
    const feeAmount = getFeeAmount();
    if (feeAmount > 0) {
      setPendingFeeApproval(true);
      setShowFeeAcceptance(true);
      haptics.light();
    } else {
      haptics.medium();
      await executeSend();
    }
  };

  const handleAcceptFee = async () => {
    setShowFeeAcceptance(false);
    setPendingFeeApproval(false);
    haptics.medium();
    await executeSend();
  };

  const executeSend = async () => {
    setSending(true);
    try {
      const signature = await sendAndConfirm(
        recipient,
        parseFloat(amount),
        publicKey,
        selectedToken.symbol,
        isSeeker,
      );
      if (signature) {
        await addTip({
          signature,
          recipient,
          sender: publicKey.toBase58(),
          amount: parseFloat(amount),
          timestamp: Date.now(),
          type: "sent",
          tokenSymbol: selectedToken.symbol,
        });
        const streakResult = await recordTip();
        const unlockedAchievements = await checkAndUnlock(
          stats.totalSent + 1,
          streakResult.newStreak || 0,
          Math.max(stats.largestTipSent, parseFloat(amount)),
          isSeeker,
        );
        haptics.success();
        confettiRef.current?.start();

        Toast.show({
          type: "success",
          text1: "Tip Sent!",
          text2: `${amount} ${selectedToken.symbol} sent successfully`,
        });

        setTimeout(() => {
          clearNewlyUnlocked();
          onBack();
        }, 1500);
      }
    } catch (error: any) {
      haptics.error();
      console.error("Send Error:", error);
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ConfettiCannon
        count={200}
        origin={{ x: -10, y: 0 }}
        fadeOut={true}
        ref={confettiRef}
        autoStart={false}
      />

      <CustomAlert
        visible={showFeeAcceptance}
        title="Fee Confirmation"
        message={`Tip: ${parseFloat(amount).toFixed(5)} ${selectedToken.symbol}\nFee: ${getFeeAmount().toFixed(5)} ${selectedToken.symbol} (0.5%)\nTotal: ${getTotalAmount().toFixed(5)} ${selectedToken.symbol}\n\nAccept the fee and send your tip?`}
        actions={[
          { text: "Accept & Send", onPress: handleAcceptFee, style: "default" },
          {
            text: "Cancel",
            onPress: () => {
              setShowFeeAcceptance(false);
              setPendingFeeApproval(false);
              haptics.light();
            },
            style: "cancel",
          },
        ]}
        onDismiss={() => {
          setShowFeeAcceptance(false);
          setPendingFeeApproval(false);
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => { haptics.light(); onBack(); }}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={22} color={colors.accentGreen} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Send Tip</Text>
          <View style={{ width: 70 }} />
        </View>

        {/* Streak Display */}
        {streak.currentStreak > 0 && (
          <View style={styles.streakBanner}>
            <Ionicons name="flame" size={16} color={colors.warning} />
            <Text style={styles.streakText}>
              {streak.currentStreak} day streak!
            </Text>
          </View>
        )}

        <View style={styles.form}>
          {/* Token Selector */}
          <Text style={styles.label}>SELECT TOKEN</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tokenScroller}
          >
            {SUPPORTED_TOKENS.map((token) => {
              const active = selectedToken.symbol === token.symbol;
              return (
                <TouchableOpacity
                  key={token.symbol}
                  style={[styles.tokenButton, active && styles.tokenButtonActive]}
                  onPress={() => handleTokenSelect(token.symbol)}
                >
                  <Text style={[styles.tokenIcon, active && styles.tokenIconActive]}>
                    {token.icon}
                  </Text>
                  <Text style={[styles.tokenSymbol, active && styles.tokenSymbolActive]}>
                    {token.symbol}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Seeker Fee Banner */}
          {isSeeker && (
            <View style={styles.feeBanner}>
              <MaterialCommunityIcons name="shield-check" size={20} color={colors.accentPurple} />
              <Text style={styles.feeText}>
                Seeker User: 0% fees (normally 0.5%)
              </Text>
            </View>
          )}

          <Text style={styles.label}>RECIPIENT ADDRESS</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter Solana address"
            placeholderTextColor={colors.textMuted}
            value={recipient}
            onChangeText={setRecipient}
            autoCapitalize="none"
            autoCorrect={false}
            onFocus={() => haptics.light()}
          />

          <Text style={styles.label}>QUICK AMOUNT ({selectedToken.symbol})</Text>
          <View style={styles.presetGrid}>
            {currentPresets.map((preset) => {
              const active = amount === preset.value.toString();
              return (
                <TouchableOpacity
                  key={preset.value}
                  style={[styles.presetButton, active && styles.presetButtonActive]}
                  onPress={() => handlePresetSelect(preset.value, preset.value.toString())}
                >
                  <Text style={[styles.presetLabel, active && styles.presetLabelActive]}>
                    {preset.label}
                  </Text>
                  <Text style={[styles.presetAmount, active && styles.presetAmountActive]}>
                    {preset.value} {selectedToken.symbol}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>OR CUSTOM AMOUNT ({selectedToken.symbol})</Text>
          <TextInput
            style={styles.input}
            placeholder="0.1"
            placeholderTextColor={colors.textMuted}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            onFocus={() => haptics.light()}
          />

          {/* Fee Breakdown */}
          {amount && (
            <View style={styles.feeBreakdownContainer}>
              <View style={styles.feeBreakdownRow}>
                <Text style={styles.feeBreakdownLabel}>Tip amount</Text>
                <Text style={styles.feeBreakdownValue}>
                  {parseFloat(amount).toFixed(5)} {selectedToken.symbol}
                </Text>
              </View>
              {!isSeeker && getFeeAmount() > 0 && (
                <>
                  <View style={styles.feeBreakdownRow}>
                    <Text style={styles.feeBreakdownLabel}>Fee (0.5%)</Text>
                    <Text style={styles.feeBreakdownValue}>
                      {getFeeAmount().toFixed(5)} {selectedToken.symbol}
                    </Text>
                  </View>
                  <View style={[styles.feeBreakdownRow, styles.feeBreakdownTotal]}>
                    <Text style={styles.feeBreakdownLabelBold}>You will send</Text>
                    <Text style={styles.feeBreakdownValueBold}>
                      {getTotalAmount().toFixed(5)} {selectedToken.symbol}
                    </Text>
                  </View>
                </>
              )}
              {isSeeker && (
                <View style={styles.feeBreakdownRow}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                  <Text style={styles.feeBreakdownLabelSeeker}>
                    No fee (Seeker user)
                  </Text>
                </View>
              )}
            </View>
          )}

          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
              style={[styles.sendButton, sending && styles.sendButtonDisabled]}
              onPress={handleSendWithFeeCheck}
              disabled={sending || pendingFeeApproval}
              onPressIn={() => haptics.medium()}
              activeOpacity={0.8}
            >
              {sending ? (
                <ActivityIndicator color={colors.textOnAccent} />
              ) : (
                <View style={styles.sendButtonInner}>
                  <Ionicons name="send" size={18} color={colors.textOnAccent} />
                  <Text style={styles.sendButtonText}>Send Tip</Text>
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.sm,
    gap: 2,
  },
  backButtonText: {
    fontSize: 16,
    color: colors.accentGreen,
    fontWeight: "600",
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  streakBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: 'rgba(255, 181, 71, 0.12)',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.full,
    alignSelf: "center",
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 181, 71, 0.25)',
  },
  streakText: {
    color: colors.warning,
    fontWeight: "700",
    fontSize: 14,
  },
  form: {
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    marginHorizontal: spacing.xl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadows.card,
  },
  label: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  tokenScroller: {
    marginBottom: spacing.md,
    flexGrow: 0,
  },
  tokenButton: {
    backgroundColor: colors.surfaceElevated,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: "transparent",
    marginRight: spacing.sm,
    alignItems: "center",
    minWidth: 80,
  },
  tokenButtonActive: {
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderColor: colors.accentGreen,
  },
  tokenIcon: {
    fontSize: 22,
    marginBottom: spacing.xs,
    color: colors.textSecondary,
  },
  tokenIconActive: {
    color: colors.accentGreen,
  },
  tokenSymbol: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  tokenSymbolActive: {
    color: colors.accentGreen,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    fontSize: 16,
    marginBottom: spacing.md,
    backgroundColor: colors.surfaceElevated,
    color: colors.textPrimary,
  },
  presetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  presetButton: {
    flex: 1,
    minWidth: "47%",
    backgroundColor: colors.surfaceElevated,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: "transparent",
  },
  presetButtonActive: {
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    borderColor: colors.accentGreen,
  },
  presetLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  presetLabelActive: {
    color: colors.accentGreen,
  },
  presetAmount: {
    fontSize: 12,
    color: colors.textMuted,
  },
  presetAmountActive: {
    color: 'rgba(0, 255, 163, 0.7)',
  },
  sendButton: {
    backgroundColor: colors.accentGreen,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: "center",
    marginTop: spacing.lg,
    ...shadows.glow(colors.accentGreen),
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  sendButtonText: {
    color: colors.textOnAccent,
    fontSize: 16,
    fontWeight: "700",
  },
  feeBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.seekerBadgeBg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(153, 69, 255, 0.25)',
  },
  feeText: {
    color: colors.accentPurple,
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
  },
  feeBreakdownContainer: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.accentPurple,
  },
  feeBreakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  feeBreakdownTotal: {
    backgroundColor: 'rgba(153, 69, 255, 0.1)',
    padding: spacing.sm,
    marginTop: spacing.xs,
    borderRadius: borderRadius.sm,
    marginBottom: 0,
  },
  feeBreakdownLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  feeBreakdownValue: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: "600",
  },
  feeBreakdownLabelBold: {
    fontSize: 14,
    color: colors.accentPurple,
    fontWeight: "700",
  },
  feeBreakdownValueBold: {
    fontSize: 14,
    color: colors.accentPurple,
    fontWeight: "700",
  },
  feeBreakdownLabelSeeker: {
    fontSize: 14,
    color: colors.success,
    fontWeight: "600",
  },
});
