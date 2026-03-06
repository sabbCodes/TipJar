import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { ConnectButton } from '../components/ConnectButton';
import { connection } from '../hooks/useTransactions';
import { useTipHistory } from '../hooks/useTipHistory';
import { haptics } from "../utils/haptics";
import { checkWalletForSGT } from '../utils/seeker';
import { colors, spacing, borderRadius, shadows, typography } from '../utils/theme';

type Screen = "home" | "recipient" | "send" | "stats" | "history" | "scan";

interface HomeScreenProps {
  publicKey: PublicKey | null;
  setPublicKey: (pk: PublicKey | null) => void;
  onNavigate: (screen: Screen) => void;
}

export function HomeScreen({ publicKey, setPublicKey, onNavigate }: HomeScreenProps) {
  const [balance, setBalance] = useState<number | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [isSeeker, setIsSeeker] = useState(false);
  const [checkingSeeker, setCheckingSeeker] = useState(false);

  // Load history if connected
  const { tips, loading: loadingHistory } = useTipHistory(publicKey?.toBase58() || '');
  const recentTips = tips.slice(0, 3);

  const fetchBalance = useCallback(async (addr: PublicKey) => {
    setLoadingBalance(true);
    try {
      const bal = await connection.getBalance(addr);
      setBalance(bal / LAMPORTS_PER_SOL);
    } catch (e: any) {
      console.error('Failed to fetch balance', e);
      Toast.show({
        type: 'error',
        text1: 'Network Error',
        text2: 'Could not fetch balance. Check your connection.',
      });
      setBalance(null);
    } finally {
      setLoadingBalance(false);
    }
  }, []);

  useEffect(() => {
    if (publicKey) {
      fetchBalance(publicKey);
      checkForSeekerToken();
    } else {
      setBalance(null);
      setIsSeeker(false);
    }
  }, [publicKey, fetchBalance]);

  const checkForSeekerToken = async () => {
    if (!publicKey) return;
    setCheckingSeeker(true);
    try {
      const hasSGT = await checkWalletForSGT(publicKey.toBase58());
      setIsSeeker(hasSGT);
    } catch (error) {
      console.error('[HomeScreen] Error checking Seeker status:', error);
    } finally {
      setCheckingSeeker(false);
    }
  };

  const handleDisconnect = async () => {
    haptics.light();
    await AsyncStorage.removeItem('mwa_auth_token');
    setPublicKey(null);
  };

  const shortAddress = publicKey
    ? `${publicKey.toBase58().slice(0, 4)}...${publicKey.toBase58().slice(-4)}`
    : '';

  const formatDate = (timestamp: number) => {
    const diffMins = Math.floor((Date.now() - timestamp) / 60000);
    if (diffMins < 60) return `${diffMins}m`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h`;
    return `${Math.floor(diffHours / 24)}d`;
  };

  if (!publicKey) {
    return (
      <View style={styles.containerCenter}>
        <ConnectButton 
          onConnect={(pk) => setPublicKey(pk)} 
          onError={(err) => console.error('Connect Error:', err)} 
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Area */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.profileAvatar}>
              <Ionicons name="person" size={16} color={colors.accentGreen} />
            </View>
            <Text style={styles.greetingText}>Welcome back</Text>
          </View>
          
          <TouchableOpacity style={styles.walletPill} onPress={handleDisconnect} activeOpacity={0.7}>
            <View style={styles.walletDot} />
            <Text style={styles.walletAddress}>{shortAddress}</Text>
          </TouchableOpacity>
        </View>

        {/* Portfolio Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          {loadingBalance ? (
            <ActivityIndicator size="large" color={colors.accentGreen} style={{ marginVertical: spacing.lg }} />
          ) : (
            <View style={styles.balanceContainer}>
              <Text style={styles.balanceValue}>
                {balance?.toFixed(4) ?? '0.0000'}
              </Text>
              <Text style={styles.balanceCurrency}>SOL</Text>
            </View>
          )}

          <View style={styles.balanceFooter}>
            <View style={styles.changePill}>
              <Ionicons name="caret-up" size={12} color={colors.success} />
              <Text style={styles.changeText}>2.4% Today</Text>
            </View>

            {/* Seeker Badge */}
            {checkingSeeker ? (
              <ActivityIndicator size="small" color={colors.accentPurple} />
            ) : isSeeker ? (
              <View style={styles.seekerMiniBadge}>
                <MaterialCommunityIcons name="shield-check" size={14} color={colors.accentPurple} />
                <Text style={styles.seekerMiniText}>Seeker</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Quick Actions Grid */}
        <View style={styles.actionsGrid}>
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => { haptics.light(); onNavigate('send'); }}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconWrapper, { backgroundColor: 'rgba(0, 255, 163, 0.1)' }]}>
              <Ionicons name="send" size={22} color={colors.accentGreen} />
            </View>
            <Text style={styles.actionLabel}>Send</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => { haptics.light(); onNavigate('recipient'); }}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconWrapper, { backgroundColor: 'rgba(153, 69, 255, 0.1)' }]}>
              <Ionicons name="qr-code" size={22} color={colors.accentPurple} />
            </View>
            <Text style={styles.actionLabel}>Receive</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => { haptics.light(); onNavigate('scan'); }}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconWrapper, { backgroundColor: 'rgba(77, 166, 255, 0.1)' }]}>
              <Ionicons name="scan" size={22} color={colors.info} />
            </View>
            <Text style={styles.actionLabel}>Scan</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Activity Module */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          {tips.length > 0 && (
            <TouchableOpacity onPress={() => { haptics.light(); onNavigate('history'); }}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.activityCard}>
          {loadingHistory ? (
            <ActivityIndicator size="small" color={colors.textSecondary} style={{ margin: spacing.xl }} />
          ) : recentTips.length > 0 ? (
            recentTips.map((tip, index) => {
              const isSent = tip.type === 'sent';
              return (
                <View key={tip.id} style={[styles.activityRow, index !== recentTips.length - 1 && styles.activityBorder]}>
                  <View style={[styles.activityIcon, isSent ? styles.iconSentBg : styles.iconReceivedBg]}>
                    <Ionicons 
                      name={isSent ? "arrow-up" : "arrow-down"} 
                      size={16} 
                      color={isSent ? colors.error : colors.success} 
                    />
                  </View>
                  <View style={styles.activityDetails}>
                    <Text style={styles.activityType}>{isSent ? 'Sent' : 'Received'}</Text>
                    <Text style={styles.activityAddress}>
                      {isSent ? tip.recipient.slice(0, 4) : tip.sender.slice(0, 4)}...
                      {isSent ? tip.recipient.slice(-4) : tip.sender.slice(-4)}
                    </Text>
                  </View>
                  <View style={styles.activityRight}>
                    <Text style={[styles.activityAmount, isSent ? styles.amountSent : styles.amountReceived]}>
                      {isSent ? '-' : '+'}{tip.amount.toFixed(2)} {tip.tokenSymbol || 'SOL'}
                    </Text>
                    <Text style={styles.activityTime}>{formatDate(tip.timestamp)}</Text>
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyActivity}>
              <Ionicons name="receipt-outline" size={32} color={colors.textMuted} />
              <Text style={styles.emptyActivityText}>No recent transactions</Text>
              <TouchableOpacity 
                style={styles.emptyActivityButton}
                onPress={() => onNavigate('send')}
              >
                <Text style={styles.emptyActivityButtonText}>Make your first tip</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
        
        <View style={{ height: spacing.xxxl }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  containerCenter: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 255, 163, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.2)',
  },
  greetingText: {
    ...typography.bodyBold,
    color: colors.textSecondary,
  },
  walletPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 6,
  },
  walletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accentGreen,
  },
  walletAddress: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'monospace',
    fontWeight: '600',
  },

  // Portfolio Balance Card
  balanceCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadows.card,
  },
  balanceLabel: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  balanceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.md,
  },
  balanceValue: {
    fontSize: 46,
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -1.5,
  },
  balanceCurrency: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.accentGreen,
    marginLeft: spacing.xs,
  },
  balanceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  changePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  changeText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.success,
  },
  seekerMiniBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(153, 69, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: 'rgba(153, 69, 255, 0.2)',
  },
  seekerMiniText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accentPurple,
    textTransform: 'uppercase',
  },

  // Quick Actions Grid
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xxxl,
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    backgroundColor: colors.surface,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.borderLight,
    ...shadows.subtle,
  },
  actionIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },

  // Recent Activity
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accentGreen,
  },
  activityCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: 'hidden',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  activityBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  iconSentBg: {
    backgroundColor: 'rgba(255, 77, 106, 0.1)',
  },
  iconReceivedBg: {
    backgroundColor: 'rgba(0, 214, 143, 0.1)',
  },
  activityDetails: {
    flex: 1,
  },
  activityType: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  activityAddress: {
    fontSize: 13,
    color: colors.textSecondary,
    fontFamily: 'monospace',
  },
  activityRight: {
    alignItems: 'flex-end',
  },
  activityAmount: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  amountSent: {
    color: colors.textPrimary,
  },
  amountReceived: {
    color: colors.success,
  },
  activityTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  emptyActivity: {
    padding: spacing.xxxl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  emptyActivityText: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  emptyActivityButton: {
    marginTop: spacing.xs,
  },
  emptyActivityButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accentGreen,
  },
});
