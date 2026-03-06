import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACHIEVEMENTS_KEY = "@tipjar_achievements";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
  unlockedAt?: number;
  requirement: number;
  progress: number;
}

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_tip",
    title: "First Tip",
    description: "Send your first tip",
    emoji: "🎯",
    unlocked: false,
    requirement: 1,
    progress: 0,
  },
  {
    id: "tip_5",
    title: "Getting Started",
    description: "Send 5 tips",
    emoji: "🚀",
    unlocked: false,
    requirement: 5,
    progress: 0,
  },
  {
    id: "tip_10",
    title: "Generous Soul",
    description: "Send 10 tips",
    emoji: "💝",
    unlocked: false,
    requirement: 10,
    progress: 0,
  },
  {
    id: "tip_25",
    title: "Tipping Legend",
    description: "Send 25 tips",
    emoji: "👑",
    unlocked: false,
    requirement: 25,
    progress: 0,
  },
  {
    id: "tip_50",
    title: "Master Tipper",
    description: "Send 50 tips",
    emoji: "🏆",
    unlocked: false,
    requirement: 50,
    progress: 0,
  },
  {
    id: "streak_3",
    title: "On Fire",
    description: "Tip 3 days in a row",
    emoji: "🔥",
    unlocked: false,
    requirement: 3,
    progress: 0,
  },
  {
    id: "streak_7",
    title: "Week Warrior",
    description: "Tip 7 days in a row",
    emoji: "⚡",
    unlocked: false,
    requirement: 7,
    progress: 0,
  },
  {
    id: "big_tipper",
    title: "Big Spender",
    description: "Send a tip of 1 SOL or more",
    emoji: "💎",
    unlocked: false,
    requirement: 1,
    progress: 0,
  },
  {
    id: "seeker_verified",
    title: "Seeker Pioneer",
    description: "Verified Seeker device owner",
    emoji: "🔍",
    unlocked: false,
    requirement: 1,
    progress: 0,
  },
  {
    id: "seeker_10_tips",
    title: "Seeker Champion",
    description: "Send 10 tips on Seeker",
    emoji: "👑",
    unlocked: false,
    requirement: 10,
    progress: 0,
  },
];

export function useAchievements() {
  const [achievements, setAchievements] =
    useState<Achievement[]>(DEFAULT_ACHIEVEMENTS);
  const [newlyUnlocked, setNewlyUnlocked] = useState<Achievement[]>([]);

  useEffect(() => {
    loadAchievements();
  }, []);

  const loadAchievements = async () => {
    try {
      const stored = await AsyncStorage.getItem(ACHIEVEMENTS_KEY);
      if (stored) {
        setAchievements(JSON.parse(stored));
      }
    } catch (error) {
      console.error("Failed to load achievements:", error);
    }
  };

  const checkAndUnlock = async (
    totalTips: number,
    currentStreak: number,
    largestTip: number,
    isSeeker = false,
  ) => {
    const updated = [...achievements];
    const justUnlocked: Achievement[] = [];

    updated.forEach((achievement) => {
      if (achievement.unlocked) return;

      let shouldUnlock = false;
      let newProgress = 0;

      switch (achievement.id) {
        case "first_tip":
        case "tip_5":
        case "tip_10":
        case "tip_25":
        case "tip_50":
          newProgress = totalTips;
          shouldUnlock = totalTips >= achievement.requirement;
          break;

        case "streak_3":
        case "streak_7":
          newProgress = currentStreak;
          shouldUnlock = currentStreak >= achievement.requirement;
          break;

        case "big_tipper":
          newProgress = largestTip >= 1 ? 1 : 0;
          shouldUnlock = largestTip >= achievement.requirement;
          break;

        case "seeker_verified":
          newProgress = isSeeker ? 1 : 0;
          shouldUnlock = isSeeker;
          break;

        case "seeker_10_tips":
          newProgress = totalTips;
          shouldUnlock = isSeeker && totalTips >= achievement.requirement;
          break;
      }

      achievement.progress = newProgress;

      if (shouldUnlock && !achievement.unlocked) {
        achievement.unlocked = true;
        achievement.unlockedAt = Date.now();
        justUnlocked.push({ ...achievement });
      }
    });

    if (justUnlocked.length > 0) {
      setAchievements(updated);
      setNewlyUnlocked(justUnlocked);
      await AsyncStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(updated));
    }

    return justUnlocked;
  };

  const clearNewlyUnlocked = () => {
    setNewlyUnlocked([]);
  };

  return {
    achievements,
    newlyUnlocked,
    checkAndUnlock,
    clearNewlyUnlocked,
  };
}
