import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  StatusBar,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Ionicons } from "@expo/vector-icons";
import { PublicKey } from "@solana/web3.js";
import { HomeScreen } from "./src/screens/HomeScreen";
import { RecipientScreen } from "./src/screens/RecipientScreen";
import { SendScreen } from "./src/screens/SendScreen";
import { StatsScreen } from "./src/screens/StatsScreen";
import { HistoryScreen } from "./src/screens/HistoryScreen";
import { QRScanner } from "./src/components/QRScanner";
import { colors, spacing } from "./src/utils/theme";

type Screen = "home" | "recipient" | "send" | "stats" | "history" | "scan";

interface TabItem {
  key: Screen | "scan";
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  label: string;
}

const TABS: TabItem[] = [
  { key: "home", icon: "wallet-outline", iconActive: "wallet", label: "Home" },
  { key: "scan", icon: "scan-outline", iconActive: "scan", label: "Scan" },
  { key: "recipient", icon: "qr-code-outline", iconActive: "qr-code", label: "My QR" },
  { key: "send", icon: "send-outline", iconActive: "send", label: "Send" },
  { key: "stats", icon: "stats-chart-outline", iconActive: "stats-chart", label: "Stats" },
];

export default function App() {
  const [publicKey, setPublicKey] = useState<PublicKey | null>(null);
  const [currentScreen, setCurrentScreen] = useState<Screen>("home");
  const [scannedAddress, setScannedAddress] = useState<string>("");
  const [showScanner, setShowScanner] = useState(false);

  const handleScanComplete = (address: string) => {
    setScannedAddress(address);
    setShowScanner(false);
    setCurrentScreen("send");
  };

  const renderScreen = () => {
    if (!publicKey && currentScreen !== "home") {
      setCurrentScreen("home");
      return null;
    }

    switch (currentScreen) {
      case "home":
        return (
          <HomeScreen
            publicKey={publicKey}
            setPublicKey={setPublicKey}
            onNavigate={(screen) => {
              if (screen === "scan") {
                setShowScanner(true);
              } else {
                setCurrentScreen(screen as Screen);
              }
            }}
          />
        );
      case "recipient":
        return <RecipientScreen publicKey={publicKey!} />;
      case "send":
        return (
          <SendScreen
            onBack={() => {
              setCurrentScreen("home");
              setScannedAddress("");
            }}
            publicKey={publicKey!}
            initialRecipient={scannedAddress}
          />
        );
      case "stats":
        return <StatsScreen userAddress={publicKey!.toBase58()} />;
      case "history":
        return <HistoryScreen 
          userAddress={publicKey!.toBase58()} 
          onBack={() => setCurrentScreen('home')}
        />;
      default:
        return null;
    }
  };

  const handleTabPress = (tab: TabItem) => {
    if (tab.key === "scan") {
      setShowScanner(true);
    } else {
      setCurrentScreen(tab.key as Screen);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor={colors.background} />
        <View style={styles.content}>{renderScreen()}</View>

        {publicKey && (
          <SafeAreaView edges={['bottom']} style={styles.tabBarSafeArea}>
            <View style={styles.tabBar}>
              {TABS.map((tab) => {
                const isActive = tab.key !== "scan" && currentScreen === tab.key;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    style={styles.tab}
                    onPress={() => handleTabPress(tab)}
                    activeOpacity={0.7}
                  >
                    {isActive && <View style={styles.activeIndicator} />}
                    <Ionicons
                      name={isActive ? tab.iconActive : tab.icon}
                      size={22}
                      color={isActive ? colors.tabActive : colors.tabInactive}
                    />
                    <Text
                      style={[styles.tabLabel, isActive && styles.tabLabelActive]}
                    >
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </SafeAreaView>
        )}

        <Modal
          visible={showScanner}
          animationType="slide"
          onRequestClose={() => setShowScanner(false)}
        >
          <QRScanner
            onScan={handleScanComplete}
            onClose={() => setShowScanner(false)}
          />
        </Modal>
        <Toast />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  tabBarSafeArea: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: spacing.xs,
    position: "relative",
  },
  activeIndicator: {
    position: "absolute",
    top: -spacing.sm,
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.accentGreen,
  },
  tabLabel: {
    fontSize: 10,
    color: colors.tabInactive,
    fontWeight: "500",
    marginTop: 2,
  },
  tabLabelActive: {
    color: colors.tabActive,
    fontWeight: "700",
  },
});
