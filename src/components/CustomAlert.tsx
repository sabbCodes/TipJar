import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { colors, spacing, borderRadius, shadows } from "../utils/theme";

interface AlertAction {
  text: string;
  onPress: () => void | Promise<void>;
  style?: "default" | "cancel" | "destructive";
}

interface CustomAlertProps {
  visible: boolean;
  title: string;
  message: string;
  actions: AlertAction[];
  onDismiss?: () => void;
}

export const CustomAlert = ({
  visible,
  title,
  message,
  actions,
  onDismiss,
}: CustomAlertProps) => {
  const handleAction = async (action: AlertAction) => {
    await action.onPress();
    onDismiss?.();
  };

  const cancelAction = actions.find((a) => a.style === "cancel");
  const otherActions = actions.filter((a) => a.style !== "cancel");

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.overlay} />
        <View style={styles.alertBox}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonContainer}>
            {otherActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.button,
                  action.style === "destructive" && styles.destructiveButton,
                ]}
                onPress={() => handleAction(action)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.buttonText,
                    action.style === "destructive" && styles.destructiveText,
                  ]}
                >
                  {action.text}
                </Text>
              </TouchableOpacity>
            ))}

            {cancelAction && (
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => handleAction(cancelAction)}
                activeOpacity={0.7}
              >
                <Text style={[styles.buttonText, styles.cancelText]}>
                  {cancelAction.text}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay,
  },
  alertBox: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: borderRadius.xl,
    padding: spacing.xxl,
    marginHorizontal: spacing.xl,
    maxWidth: 375,
    width: "100%",
    zIndex: 10,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    ...shadows.card,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  message: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
    lineHeight: 22,
  },
  buttonContainer: {
    gap: spacing.md,
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accentGreen,
    alignItems: "center",
  },
  destructiveButton: {
    backgroundColor: colors.error,
  },
  cancelButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textOnAccent,
  },
  destructiveText: {
    color: "#fff",
  },
  cancelText: {
    color: colors.textSecondary,
  },
});
