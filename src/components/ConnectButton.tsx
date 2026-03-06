import React, { useState, useCallback } from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { transact, Web3MobileWallet } from '@solana-mobile/mobile-wallet-adapter-protocol-web3js';
import { PublicKey } from '@solana/web3.js';
import { toByteArray } from 'react-native-quick-base64';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_IDENTITY, CLUSTER } from '../utils/constants';
import { colors, spacing, borderRadius, shadows } from '../utils/theme';
import { TipJarLogo } from './TipJarLogo';

interface ConnectButtonProps {
  onConnect: (publicKey: PublicKey, authToken: string) => void;
  onError: (error: Error) => void;
}


export function ConnectButton({ onConnect, onError }: ConnectButtonProps) {
  const [connecting, setConnecting] = useState(false);

  const handleConnect = useCallback(async () => {
    if (connecting) return;
    setConnecting(true);
    
    try {
      await transact(async (wallet: Web3MobileWallet) => {
        const authResult = await wallet.authorize({
          identity: APP_IDENTITY,
          chain: CLUSTER,
        });
        
        await AsyncStorage.setItem('mwa_auth_token', authResult.auth_token);
        
        const publicKey = new PublicKey(
          toByteArray(authResult.accounts[0].address)
        );
        
        onConnect(publicKey, authResult.auth_token);
      });
    } catch (error: any) {
      if (error.code === 4001) {
        console.log('User cancelled connection');
      } else {
        onError(error);
      }
    } finally {
      setConnecting(false);
    }
  }, [connecting, onConnect, onError]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.iconContainer}>
        <TipJarLogo width={45} height={43} />
      </View>
      <Text style={styles.heroTitle}>TipJar</Text>
      <Text style={styles.heroSubtitle}>Secure, institutional-grade tipping infrastructure for the Solana ecosystem.</Text>

      <TouchableOpacity
        style={[styles.button, connecting && styles.buttonDisabled]}
        onPress={handleConnect}
        disabled={connecting}
        activeOpacity={0.8}
      >
        {connecting ? (
          <ActivityIndicator color={colors.textOnAccent} />
        ) : (
          <View style={styles.buttonInner}>
            <Ionicons name="wallet" size={20} color={colors.textOnAccent} />
            <Text style={styles.buttonText}>Connect Wallet</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text style={styles.footerText}>
        Connect your Solana wallet to start tipping
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xxl,
  },
  iconContainer: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(0, 255, 163, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 163, 0.15)',
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xxxl + spacing.lg,
    maxWidth: 280,
    textAlign: 'center',
    lineHeight: 22,
  },
  button: {
    backgroundColor: colors.accentGreen,
    paddingHorizontal: spacing.xxxl + spacing.lg,
    paddingVertical: spacing.lg + spacing.xs,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    ...shadows.glow(colors.accentGreen),
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  buttonText: {
    color: colors.textOnAccent,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  footerText: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: spacing.xl,
  },
});