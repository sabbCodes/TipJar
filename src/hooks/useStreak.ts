import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STREAK_KEY = "@tipjar_streak";

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastTipDate: string; // YYYY-MM-DD format
  totalDaysActive: number;
}

const getToday = () => {
  const today = new Date();
  return today.toISOString().split("T")[0]; // YYYY-MM-DD
};

const getDaysBetween = (date1: string, date2: string) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export function useStreak() {
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    lastTipDate: "",
    totalDaysActive: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStreak();
  }, []);

  const loadStreak = async () => {
    try {
      const stored = await AsyncStorage.getItem(STREAK_KEY);
      if (stored) {
        const data = JSON.parse(stored) as StreakData;

        // Check if streak is still valid
        const today = getToday();
        if (data.lastTipDate) {
          const daysSinceLastTip = getDaysBetween(data.lastTipDate, today);

          // If more than 1 day has passed, reset current streak
          if (daysSinceLastTip > 1) {
            data.currentStreak = 0;
          }
        }

        setStreak(data);
      }
    } catch (error) {
      console.error("Failed to load streak:", error);
    } finally {
      setLoading(false);
    }
  };

  const recordTip = async () => {
    try {
      const today = getToday();

      let newStreak = { ...streak };

      // If already tipped today, don't update
      if (newStreak.lastTipDate === today) {
        return { streakIncreased: false, newStreak: newStreak.currentStreak };
      }

      // Check if this continues the streak
      if (newStreak.lastTipDate) {
        const daysSinceLastTip = getDaysBetween(newStreak.lastTipDate, today);

        if (daysSinceLastTip === 1) {
          // Consecutive day - increase streak
          newStreak.currentStreak += 1;
        } else if (daysSinceLastTip > 1) {
          // Streak broken - start fresh
          newStreak.currentStreak = 1;
        }
      } else {
        // First tip ever
        newStreak.currentStreak = 1;
      }

      // Update longest streak
      if (newStreak.currentStreak > newStreak.longestStreak) {
        newStreak.longestStreak = newStreak.currentStreak;
      }

      // Update last tip date and total days
      newStreak.lastTipDate = today;
      newStreak.totalDaysActive += 1;

      setStreak(newStreak);
      await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(newStreak));

      return {
        streakIncreased: true,
        newStreak: newStreak.currentStreak,
        isNewRecord: newStreak.currentStreak === newStreak.longestStreak,
      };
    } catch (error) {
      console.error("Failed to record tip for streak:", error);
      return { streakIncreased: false, newStreak: 0 };
    }
  };

  const resetStreak = async () => {
    const resetData: StreakData = {
      currentStreak: 0,
      longestStreak: 0,
      lastTipDate: "",
      totalDaysActive: 0,
    };
    setStreak(resetData);
    await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(resetData));
  };

  return {
    streak,
    loading,
    recordTip,
    resetStreak,
  };
}
