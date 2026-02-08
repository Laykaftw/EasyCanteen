import React from 'react';
import { TouchableOpacity, Text, ViewStyle } from 'react-native';
import { colors, spacing, typography } from '../../utils/theme';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost' | 'danger';
  style?: ViewStyle;
};

export const Button = ({ title, onPress, variant = 'primary', style }: Props) => {
  const bg = variant === 'primary' ? colors.primary : variant === 'danger' ? colors.danger : 'transparent';
  const color = variant === 'primary' ? colors.white : variant === 'danger' ? colors.white : colors.primary;
  const border = variant === 'ghost' ? { borderWidth: 1, borderColor: colors.gray200 } : {};
  return (
    <TouchableOpacity onPress={onPress} style={[{ paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: 10, backgroundColor: bg, alignItems: 'center' }, border, style]}>
      <Text style={[typography.bodyBold, { color }]}>{title}</Text>
    </TouchableOpacity>
  );
};
