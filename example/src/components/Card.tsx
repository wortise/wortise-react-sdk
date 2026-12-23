import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { useColors } from '../theme';

export default function Card({ style, ...props }: ViewProps) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.outlineVariant },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
