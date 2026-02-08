import React from 'react';
import { Text } from 'react-native';
import { typography, colors } from '../../utils/theme';

export const H1 = ({ children }: { children: React.ReactNode }) => (
  <Text style={[typography.h1, { color: colors.gray900 }]}>{children}</Text>
);
export const H2 = ({ children }: { children: React.ReactNode }) => (
  <Text style={[typography.h2, { color: colors.gray900 }]}>{children}</Text>
);
export const Body = ({ children }: { children: React.ReactNode }) => (
  <Text style={[typography.body, { color: colors.gray800 }]}>{children}</Text>
);
