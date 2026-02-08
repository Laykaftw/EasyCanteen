import React from 'react';
import { View, ViewStyle } from 'react-native';
import { colors, spacing } from '../../utils/theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
};

export const Card = ({ children, style }: Props) => (
  <View style={[{ backgroundColor: colors.white, padding: spacing.lg, borderRadius: 12, borderWidth: 1, borderColor: colors.gray100, marginBottom: spacing.md }, style]}>
    {children}
  </View>
);
