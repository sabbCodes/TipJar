import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface TipRecord {
  id: string;
  signature: string;
  recipient: string;
  sender: string;
  amount: number;
  timestamp: number;
  type: "sent" | "received";
  tokenSymbol?: string;
}

const STORAGE_KEY = "@tipjar_history";

export function useTipHistory(userAddress?: string) {
  const [tips, setTips] = useState<TipRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Load tips from storage
  useEffect(() => {
    loadTips();
  }, []);

  const loadTips = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const allTips = JSON.parse(stored) as TipRecord[];
        setTips(allTips);
      }
    } catch (error) {
      console.error("Failed to load tips:", error);
    } finally {
      setLoading(false);
    }
  };

  const addTip = async (tip: Omit<TipRecord, "id">) => {
    try {
      const newTip: TipRecord = {
        ...tip,
        id: Date.now().toString() + Math.random().toString(36),
      };

      const updated = [newTip, ...tips];
      setTips(updated);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      return newTip;
    } catch (error) {
      console.error("Failed to save tip:", error);
      throw error;
    }
  };

  const clearHistory = async () => {
    try {
      setTips([]);
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error("Failed to clear history:", error);
    }
  };

  // Filter tips for current user
  const myTips = userAddress
    ? tips.filter(
        (t) => t.sender === userAddress || t.recipient === userAddress,
      )
    : tips;

  const sentTips = myTips.filter((t) => t.type === "sent");
  const receivedTips = myTips.filter((t) => t.type === "received");

  // Calculate stats
  const stats = {
    totalSent: sentTips.length,
    totalReceived: receivedTips.length,
    totalVolumeSent: sentTips.reduce((sum, t) => sum + t.amount, 0),
    totalVolumeReceived: receivedTips.reduce((sum, t) => sum + t.amount, 0),
    averageTipSent:
      sentTips.length > 0
        ? sentTips.reduce((sum, t) => sum + t.amount, 0) / sentTips.length
        : 0,
    largestTipSent:
      sentTips.length > 0 ? Math.max(...sentTips.map((t) => t.amount)) : 0,
  };

  return {
    tips: myTips,
    sentTips,
    receivedTips,
    stats,
    loading,
    addTip,
    clearHistory,
  };
}
