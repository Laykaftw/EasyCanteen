import React from 'react';
import { ScrollView, ViewStyle } from 'react-native';
import { spacing, colors } from '../../utils/theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
};

export const Container = ({ children, style }: Props) => (
  <ScrollView contentContainerStyle={[{ padding: spacing.lg, backgroundColor: colors.gray50 }, style]}>
    {children}
  </ScrollView>
);
