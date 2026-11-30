import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { AppButton } from './AppButton';

interface PermissionModalProps {
  visible: boolean;
  title: string;
  description: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  confirmTitle?: string;
  cancelTitle?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const PermissionModal: React.FC<PermissionModalProps> = ({
  visible,
  title,
  description,
  icon,
  confirmTitle = 'Allow Access',
  cancelTitle = 'Not Now',
  onConfirm,
  onCancel,
}) => {
  const { colors, spacing, typography, borderRadius } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surfaceElevated,
              borderRadius: borderRadius.xl,
              padding: spacing.xxl,
              borderColor: colors.border,
            },
          ]}
          accessible={true}
          accessibilityRole="alert"
        >
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: colors.primaryLight,
                borderRadius: borderRadius.full,
                width: 64,
                height: 64,
                marginBottom: spacing.md,
              },
            ]}
          >
            <MaterialCommunityIcons name={icon} size={32} color={colors.primary} />
          </View>

          <Text
            style={[
              styles.title,
              {
                color: colors.text,
                fontSize: typography.fontSizes.xl,
                fontWeight: typography.weights.bold,
                marginBottom: spacing.xs,
              },
            ]}
          >
            {title}
          </Text>

          <Text
            style={[
              styles.description,
              {
                color: colors.textSecondary,
                fontSize: typography.fontSizes.sm,
                marginBottom: spacing.xl,
              },
            ]}
          >
            {description}
          </Text>

          <View style={styles.buttonRow}>
            <AppButton
              title={cancelTitle}
              variant="secondary"
              onPress={onCancel}
              style={{ flex: 1, marginRight: spacing.sm }}
            />
            <AppButton
              title={confirmTitle}
              variant="primary"
              onPress={onConfirm}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  iconCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    width: '100%',
  },
});
