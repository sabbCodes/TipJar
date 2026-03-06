import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useTipHistory } from "../hooks/useTipHistory";
import { useAchievements } from '../hooks/useAchievements';
import { useStreak } from '../hooks/useStreak';
import { colors, spacing, borderRadius, shadows, typography } from '../utils/theme';

interface StatsScreenProps {
  userAddress: string;
}

export function StatsScreen({ userAddress }: StatsScreenProps) {
  const { stats, sentTips, receivedTips } = useTipHistory(userAddress);
  const { achievements } = useAchievements();
  const { streak } = useStreak();

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Your Stats</Text>
      <Text style={styles.subtitle}>Track your tipping journey</Text>

      {/* Main Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.greenCard]}>
          <Ionicons name="arrow-up-circle" size={24} color={colors.accentGreen} style={{ marginBottom: spacing.sm }} />
          <Text style={styles.statValue}>{stats.totalSent}</Text>
          <Text style={styles.statLabel}>Tips Sent</Text>
        </View>

        <View style={[styles.statCard, styles.purpleCard]}>
          <Ionicons name="arrow-down-circle" size={24} color={colors.accentPurple} style={{ marginBottom: spacing.sm }} />
          <Text style={styles.statValue}>{stats.totalReceived}</Text>
          <Text style={styles.statLabel}>Tips Received</Text>
        </View>
      </View>

      {/* Volume Stats */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="trending-up" size={18} color={colors.accentGreen} />
          <Text style={styles.sectionTitle}>Volume</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cardLabel}>Total Sent</Text>
          <Text style={styles.cardValue}>
            {stats.totalVolumeSent.toFixed(4)} SOL
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.cardLabel}>Total Received</Text>
          <Text style={styles.cardValue}>
            {stats.totalVolumeReceived.toFixed(4)} SOL
          </Text>
        </View>
      </View>

      {/* Averages */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="analytics" size={18} color={colors.accentGreen} />
          <Text style={styles.sectionTitle}>Insights</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cardLabel}>Average Tip</Text>
          <Text style={styles.cardValue}>
            {stats.averageTipSent.toFixed(4)} SOL
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.cardLabel}>Largest Tip</Text>
          <Text style={styles.cardValue}>
            {stats.largestTipSent.toFixed(4)} SOL
          </Text>
        </View>
      </View>

      {/* Recent Activity Preview */}
      {sentTips.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Ionicons name="time" size={18} color={colors.accentGreen} />
              <Text style={styles.sectionTitle}>Recent Activity</Text>
            </View>
          </View>

          {sentTips.slice(0, 3).map((tip) => (
            <View key={tip.id} style={styles.activityCard}>
              <View style={styles.activityIcon}>
                <Ionicons name="send" size={18} color={colors.accentGreen} />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Sent Tip</Text>
                <Text style={styles.activityAddress}>
                  To: {tip.recipient.slice(0, 4)}...{tip.recipient.slice(-4)}
                </Text>
              </View>
              <View style={styles.activityAmount}>
                <Text style={styles.activityValue}>
                  {tip.amount.toFixed(4)}
                </Text>
                <Text style={styles.activityCurrency}>SOL</Text>
              </View>
            </View>
          ))}
        </>
      )}

      {sentTips.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="rocket-outline" size={56} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No tips yet!</Text>
          <Text style={styles.emptyText}>
            Start tipping to see your stats here
          </Text>
        </View>
      )}

      {/* Streak Section */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="flame" size={18} color={colors.warning} />
          <Text style={styles.sectionTitle}>Streak</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.cardLabel}>Current Streak</Text>
          <Text style={[styles.cardValue, { color: colors.warning }]}>{streak.currentStreak} days</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.cardLabel}>Longest Streak</Text>
          <Text style={styles.cardValue}>{streak.longestStreak} days</Text>
        </View>
      </View>

      {/* Achievements Section */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          <Ionicons name="trophy" size={18} color={colors.warning} />
          <Text style={styles.sectionTitle}>Achievements</Text>
        </View>
        <Text style={styles.achievementCount}>
          {unlockedCount}/{achievements.length}
        </Text>
      </View>

      {achievements.map((achievement) => (
        <View
          key={achievement.id}
          style={[
            styles.achievementCard,
            !achievement.unlocked && styles.achievementLocked,
          ]}
        >
          <View style={styles.achievementIconContainer}>
            {achievement.unlocked ? (
              <Ionicons name="trophy" size={22} color={colors.warning} />
            ) : (
              <Ionicons name="lock-closed-outline" size={22} color={colors.textMuted} />
            )}
          </View>
          <View style={styles.achievementContent}>
            <Text
              style={[
                styles.achievementTitle,
                !achievement.unlocked && styles.achievementTitleLocked,
              ]}
            >
              {achievement.title}
            </Text>
            <Text style={styles.achievementDescription}>
              {achievement.description}
            </Text>
            {!achievement.unlocked && (
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.min((achievement.progress / achievement.requirement) * 100, 100)}%` },
                  ]}
                />
              </View>
            )}
          </View>
          {achievement.unlocked && (
            <Ionicons name="checkmark-circle" size={22} color={colors.success} />
          )}
        </View>
      ))}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  statsGrid: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  statCard: {
    flex: 1,
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    alignItems: "center",
    ...shadows.card,
  },
  greenCard: {
    backgroundColor: 'rgba(0, 255, 163, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.2)',
  },
  purpleCard: {
    backgroundColor: 'rgba(153, 69, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(153, 69, 255, 0.2)',
  },
  statValue: {
    fontSize: 36,
    fontWeight: "800",
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  sectionHeader: {
    marginBottom: spacing.md,
    marginTop: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadows.subtle,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardLabel: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  cardValue: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.accentGreen,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  activityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 2,
  },
  activityAddress: {
    fontSize: 13,
    color: colors.textMuted,
  },
  activityAmount: {
    alignItems: "flex-end",
  },
  activityValue: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.accentGreen,
  },
  activityCurrency: {
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: spacing.md,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.textPrimary,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: "center",
  },
  achievementCount: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.accentPurple,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  achievementLocked: {
    opacity: 0.45,
  },
  achievementIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  achievementTitleLocked: {
    color: colors.textMuted,
  },
  achievementDescription: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  progressBar: {
    height: 4,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 2,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.accentGreen,
    borderRadius: 2,
  },
});
