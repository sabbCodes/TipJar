import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import QRCode from "react-native-qrcode-svg";
import { PublicKey } from "@solana/web3.js";
import ViewShot from "react-native-view-shot";
import RNFS from "react-native-fs";
import Share from "react-native-share";
import Toast from "react-native-toast-message";
import { CustomAlert } from "../components/CustomAlert";
import { colors, spacing, borderRadius, shadows, typography } from "../utils/theme";

import { TipJarLogo } from "../components/TipJarLogo";

interface RecipientScreenProps {
  publicKey: PublicKey;
}

export function RecipientScreen({ publicKey }: RecipientScreenProps) {
  const viewShotRef = useRef<ViewShot>(null);
  const [showShareAlert, setShowShareAlert] = useState(false);
  const [fileName, setFileName] = useState("");
  const qrValue = `solana:${publicKey.toBase58()}`;
  const address = publicKey.toBase58();

  const captureQR = async () => {
    try {
      if (!viewShotRef.current?.capture) {
        Toast.show({ type: "error", text1: "Error", text2: "Unable to capture QR code" });
        return null;
      }
      const uri = await viewShotRef.current.capture();
      return uri;
    } catch (error) {
      console.error("Error capturing QR:", error);
      Toast.show({ type: "error", text1: "Error", text2: "Failed to capture QR code" });
      return null;
    }
  };

  const handleShare = async () => {
    try {
      const imagePath = await captureQR();
      if (!imagePath) return;
      const message = `I'm receiving tips on Solana with TipJar!\n\nScan my QR code using TipJar\nAddress: ${address.slice(0, 4)}...${address.slice(-4)}\n\nDownload TipJar on Solana Seeker dApp store!`;
      await Share.open({
        title: "My TipJar QR Code",
        message,
        url: `file://${imagePath}`,
        type: "image/png",
      });
      Toast.show({ type: "success", text1: "Shared!", text2: "Your QR code was shared" });
    } catch (error: any) {
      if (error.message && !error.message.includes("User did not share")) {
        Toast.show({ type: "error", text1: "Share failed", text2: "Could not share QR code" });
      }
    }
  };

  const handleSaveAndShareOnX = async () => {
    try {
      const imagePath = await captureQR();
      if (!imagePath) return;
      const newFileName = `tipjar-qr-${Date.now()}.png`;
      const destPath = `${RNFS.PicturesDirectoryPath}/${newFileName}`;
      await RNFS.copyFile(imagePath, destPath);
      setFileName(newFileName);
      setShowShareAlert(true);
    } catch (error: any) {
      Toast.show({ type: "error", text1: "Error", text2: "Failed to save QR code" });
    }
  };

  return (
    <View style={styles.container}>
      <CustomAlert
        visible={showShareAlert}
        title="QR Code Saved!"
        message={`Your TipJar QR code has been saved to your Pictures folder.\n\nWhen you post on X, attach the image from your gallery to share it with your followers!`}
        actions={[
          {
            text: "Open X Now",
            onPress: async () => {
              const text = `Receiving tips on Solana with TipJar!\n\nScan my QR code to send me a tip instantly\n\nMy Solana address:\n${address.slice(0, 4)}...${address.slice(-4)}\n\nGet the TipJar app on @solanamobile dApp store!`;
              const webUrl = `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
              const xAppUrl = `x://post?text=${encodeURIComponent(text)}`;
              const twitterAppUrl = `twitter://post?message=${encodeURIComponent(text)}`;
              try { await Linking.openURL(xAppUrl); } catch {
                try { await Linking.openURL(twitterAppUrl); } catch {
                  await Linking.openURL(webUrl);
                }
              }
            },
            style: "default",
          },
          { text: "Do it Later", onPress: () => {}, style: "cancel" },
        ]}
        onDismiss={() => setShowShareAlert(false)}
      />

      <Text style={styles.title}>Your Tip QR Code</Text>
      <Text style={styles.subtitle}>Show this to receive tips</Text>

      <ViewShot
        ref={viewShotRef}
        options={{ format: "png", quality: 1.0 }}
        style={styles.qrWrapper}
      >
        <View style={styles.qrContainer}>
          <View style={{ position: "relative", alignItems: "center", justifyContent: "center" }}>
            <QRCode value={qrValue} size={220} ecl="H" backgroundColor="white" color="#0A0E1A" />
            <View style={{ position: "absolute", backgroundColor: "white", padding: 6, borderRadius: 12 }}>
              <TipJarLogo width={32} height={30} />
            </View>
          </View>
          <View style={styles.qrFooter}>
            <Text style={styles.qrFooterText}>Scan with TipJar</Text>
            <Text style={styles.qrFooterSubtext}>Built on Solana</Text>
          </View>
        </View>
      </ViewShot>

      {/* Address Pill */}
      <View style={styles.addressPill}>
        <Text style={styles.addressText}>{address.slice(0, 4)}...{address.slice(-4)}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.buttonShare} onPress={handleShare} activeOpacity={0.8}>
          <Ionicons name="share-outline" size={18} color={colors.textOnAccent} />
          <Text style={styles.buttonText}>Share QR</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.buttonX} onPress={handleSaveAndShareOnX} activeOpacity={0.8}>
          <Text style={styles.buttonXIcon}>𝕏</Text>
          <Text style={styles.buttonXText}>Post on X</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.hint}>
        Share your QR to WhatsApp, Telegram, or post on X
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xxl,
    backgroundColor: colors.background,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xxxl,
  },
  qrWrapper: {
    marginBottom: spacing.xxl,
  },
  qrContainer: {
    padding: spacing.xxl,
    backgroundColor: "#fff",
    borderRadius: borderRadius.xl,
    ...shadows.card,
    alignItems: "center",
  },
  qrFooter: {
    marginTop: spacing.lg,
    alignItems: "center",
  },
  qrFooterText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 2,
  },
  qrFooterSubtext: {
    fontSize: 11,
    color: "#999",
  },
  addressPill: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.full,
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: '90%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  addressText: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: "center",
    fontFamily: 'monospace',
    flex: 1,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: spacing.md,
    width: "100%",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  buttonShare: {
    backgroundColor: colors.accentGreen,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
    maxWidth: 160,
    justifyContent: "center",
    ...shadows.glow(colors.accentGreen),
  },
  buttonX: {
    backgroundColor: colors.textPrimary,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    flex: 1,
    maxWidth: 160,
    justifyContent: "center",
    ...shadows.subtle,
  },
  buttonText: {
    color: colors.textOnAccent,
    fontWeight: "700",
    fontSize: 15,
  },
  buttonXIcon: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.background,
  },
  buttonXText: {
    color: colors.background,
    fontWeight: "700",
    fontSize: 15,
  },
  hint: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    paddingHorizontal: spacing.xl,
  },
});
