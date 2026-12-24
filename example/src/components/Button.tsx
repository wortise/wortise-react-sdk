import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useColors } from '../theme';

type Props = {
  disabled?: boolean;
  onPress: () => void;
  testID?: string;
  title: string;
  variant?: 'filled' | 'outlined' | 'text' | 'tonal';
};

export default function Button({ disabled, onPress, testID, title, variant = 'filled' }: Props) {
  const colors = useColors();

  const variants = {
    filled: { background: colors.primary, border: colors.primary, text: colors.onPrimary },
    outlined: { background: 'transparent', border: colors.outline, text: colors.primary },
    text: { background: 'transparent', border: 'transparent', text: colors.primary },
    tonal: {
      background: colors.secondaryContainer,
      border: colors.secondaryContainer,
      text: colors.onSecondaryContainer,
    },
  };

  const { background, border, text } = variants[variant];

  return (
    <Pressable
      accessibilityRole="button"
      android_ripple={{ color: colors.outlineVariant, foreground: true }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'text' && styles.text,
        { backgroundColor: background, borderColor: border },
        (disabled || pressed) && { opacity: disabled ? 0.38 : 0.8 },
      ]}
      testID={testID}
    >
      <Text style={[styles.label, { color: text }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    overflow: 'hidden',
    paddingHorizontal: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
  },
  text: {
    paddingHorizontal: 12,
  },
});
