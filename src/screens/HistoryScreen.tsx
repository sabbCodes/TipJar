import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTipHistory } from "../hooks/useTipHistory";
import { haptics } from "../utils/haptics";
import { colors, spacing, borderRadius, shadows, typography } from "../utils/theme";

interface HistoryScreenProps {
  userAddress: string;
  onBack?: () => void;
}

export function HistoryScreen({ userAddress, onBack }: HistoryScreenProps) {
  const { tips, loading } = useTipHistory(userAddress);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const renderTip = ({ item }: { item: any }) => {
    const isSent = item.type === "sent";

    return (
      <TouchableOpacity style={styles.tipCard} activeOpacity={0.7}>
        <View
          style={[
            styles.iconContainer,
            isSent ? styles.sentIcon : styles.receivedIcon,
          ]}
        >
          <Ionicons
            name={isSent ? "arrow-up" : "arrow-down"}
            size={20}
            color={isSent ? colors.error : colors.success}
          />
        </View>

        <View style={styles.tipContent}>
          <Text style={styles.tipType}>
            {isSent ? "Sent Tip" : "Received Tip"}
          </Text>
          <Text style={styles.tipAddress}>
            {isSent ? "To: " : "From: "}
            {isSent
              ? `${item.recipient.slice(0, 4)}...${item.recipient.slice(-4)}`
              : `${item.sender.slice(0, 4)}...${item.sender.slice(-4)}`}
          </Text>
          <Text style={styles.tipTime}>{formatDate(item.timestamp)}</Text>
        </View>

        <View style={styles.tipAmount}>
          <Text
            style={[
              styles.amount,
              isSent ? styles.sentAmount : styles.receivedAmount,
            ]}
          >
            {isSent ? "-" : "+"}
            {item.amount.toFixed(4)}
          </Text>
          <Text style={styles.currency}>{item.tokenSymbol || "SOL"}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Back Button */}
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity
            onPress={() => { haptics.light(); onBack(); }}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={22} color={colors.accentGreen} />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.title}>All Transactions</Text>
        {onBack ? <View style={{ width: 70 }} /> : null}
      </View>

      <Text style={styles.subtitle}>{tips.length} total transactions</Text>

      {tips.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={56} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No tips yet</Text>
          <Text style={styles.emptyText}>Your tip history will appear here</Text>
        </View>
      ) : (
        <FlatList
          data={tips}
          renderItem={renderTip}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xl,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.background,
    padding: spacing.xl,
    gap: spacing.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
    paddingTop: spacing.lg,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: -spacing.sm, // Visual alignment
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
    flex: 1,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    textAlign: "center",
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadows.subtle,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  sentIcon: {
    backgroundColor: 'rgba(255, 77, 106, 0.12)',
  },
  receivedIcon: {
    backgroundColor: 'rgba(0, 214, 143, 0.12)',
  },
  tipContent: {
    flex: 1,
  },
  tipType: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  tipAddress: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  tipTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  tipAmount: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 2,
  },
  sentAmount: {
    color: colors.textPrimary,
  },
  receivedAmount: {
    color: colors.success,
  },
  currency: {
    fontSize: 12,
    color: colors.textMuted,
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: colors.textPrimary,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: "center",
  },
});
