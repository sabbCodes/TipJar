import ReactNativeHapticFeedback from "react-native-haptic-feedback";

const options = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

export const haptics = {
  // Light tap for regular interactions
  light: () => {
    ReactNativeHapticFeedback.trigger("impactLight", options);
  },

  // Medium for important actions
  medium: () => {
    ReactNativeHapticFeedback.trigger("impactMedium", options);
  },

  // Heavy for major actions
  heavy: () => {
    ReactNativeHapticFeedback.trigger("impactHeavy", options);
  },

  // Success feedback
  success: () => {
    ReactNativeHapticFeedback.trigger("notificationSuccess", options);
  },

  // Warning feedback
  warning: () => {
    ReactNativeHapticFeedback.trigger("notificationWarning", options);
  },

  // Error feedback
  error: () => {
    ReactNativeHapticFeedback.trigger("notificationError", options);
  },

  // Selection changed
  selection: () => {
    ReactNativeHapticFeedback.trigger("selection", options);
  },
};
