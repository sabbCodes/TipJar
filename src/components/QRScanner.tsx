import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, Camera } from "expo-camera";
import Toast from "react-native-toast-message";
import { colors, spacing, borderRadius } from "../utils/theme";

interface QRScannerProps {
  onScan: (address: string) => void;
  onClose: () => void;
}

export function QRScanner({ onScan, onClose }: QRScannerProps) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
    if (scanned) return;
    setScanned(true);
    const address = data.replace("solana:", "").split("?")[0].trim();
    if (address && address.length >= 32 && address.length <= 44) {
      onScan(address);
    } else {
      Toast.show({ type: "error", text1: "Invalid QR Code", text2: "This doesn't look like a Solana address" });
      setScanned(false);
    }
  };

  if (hasPermission === null) {
    return (<View style={styles.container}><Text style={styles.text}>Requesting camera permission...</Text></View>);
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>No access to camera</Text>
        <TouchableOpacity style={styles.button} onPress={onClose}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView 
        style={styles.camera} 
        facing="back" 
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned} 
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
      >
        {/* Full-screen darkening mask */}
        <SafeAreaView style={styles.maskContainer} edges={['top', 'bottom']}>
          {/* Top Mask with Close Button */}
          <View style={styles.maskTop}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
            <View style={styles.instructionContainer}>
              <Text style={styles.instructions}>{scanned ? "Processing..." : "Point camera at a code"}</Text>
              <Text style={styles.instructionsSub}>Scan a Solana address or TipJar QR</Text>
            </View>
          </View>

          {/* Center row with clear cutout */}
          <View style={styles.maskCenterRow}>
            <View style={styles.maskSide} />
            
            {/* The actual scan cutout */}
            <View style={styles.scanArea}>
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />
            </View>
            
            <View style={styles.maskSide} />
          </View>

          {/* Bottom Mask */}
          <View style={styles.maskBottom} />
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const SCAN_AREA_SIZE = 250;
const CS = 32;
const CT = 5;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" },
  camera: { flex: 1, width: "100%", height: "100%" },
  
  // Dark overlay styles
  maskContainer: {
    flex: 1,
    width: '100%',
  },
  maskTop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    width: "100%",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
  },
  maskBottom: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    width: "100%",
  },
  maskCenterRow: {
    flexDirection: 'row',
    height: SCAN_AREA_SIZE,
  },
  maskSide: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  
  // Close Button
  closeButton: { 
    alignSelf: "flex-end", 
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)', 
    justifyContent: "center", 
    alignItems: "center", 
    marginBottom: spacing.xxxl,
  },
  
  // Scan cut-out
  scanArea: { 
    width: SCAN_AREA_SIZE, 
    height: SCAN_AREA_SIZE, 
    position: "relative",
    backgroundColor: "transparent",
  },
  
  // Animated/Colored Corners
  corner: { position: "absolute", width: CS, height: CS },
  cornerTL: { top: 0, left: 0, borderTopWidth: CT, borderLeftWidth: CT, borderColor: colors.accentGreen, borderTopLeftRadius: borderRadius.xl },
  cornerTR: { top: 0, right: 0, borderTopWidth: CT, borderRightWidth: CT, borderColor: colors.accentGreen, borderTopRightRadius: borderRadius.xl },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: CT, borderLeftWidth: CT, borderColor: colors.accentGreen, borderBottomLeftRadius: borderRadius.xl },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: CT, borderRightWidth: CT, borderColor: colors.accentGreen, borderBottomRightRadius: borderRadius.xl },
  
  // Text Instructions
  instructionContainer: { alignItems: 'center', marginTop: 'auto', marginBottom: spacing.xl },
  instructions: { color: colors.textPrimary, fontSize: 18, textAlign: "center", fontWeight: "700", marginBottom: spacing.xs, letterSpacing: 0.5 },
  instructionsSub: { color: colors.textSecondary, fontSize: 14, textAlign: "center" },
  
  text: { color: colors.textPrimary, fontSize: 16, marginBottom: spacing.xl },
  button: { backgroundColor: colors.accentGreen, paddingHorizontal: spacing.xxl, paddingVertical: spacing.md, borderRadius: borderRadius.sm },
  buttonText: { color: colors.textOnAccent, fontSize: 16, fontWeight: "600" },
});
