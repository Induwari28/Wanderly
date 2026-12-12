import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../theme/useAppTheme';
import { radius, spacing } from '../theme/tokens';

interface Props {
  label: string;
  variant?: 'primary' | 'accent' | 'neutral';
}

export const StampBadge: React.FC<Props> = ({ label, variant = 'neutral' }) => {
  const { colors } = useAppTheme();

  const bg =
    variant === 'primary'
      ? colors.primary
      : variant === 'accent'
      ? colors.accent
      : colors.surfaceAlt;

  const fg =
    variant === 'primary'
      ? colors.primaryText
      : variant === 'accent'
      ? '#FFFFFF'
      : colors.textMuted;

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: colors.border }]}>
      <Text style={[styles.text, { color: fg }]} numberOfLines={1}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
});