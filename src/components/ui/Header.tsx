import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { colors, spacing, typography } from '../../utils/theme';

type Props = {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
};

export const Header = ({ title, subtitle, right }: Props) => {
  return (
    <View style={{
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      backgroundColor: colors.white,
      borderBottomWidth: 1,
      borderBottomColor: colors.gray100,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <View>
        <Text style={[typography.h3, { color: colors.gray900 }]}>{title}</Text>
        {subtitle ? <Text style={[typography.small, { color: colors.gray500, marginTop: 4 }]}>{subtitle}</Text> : null}
      </View>
      <View>
        {right}
      </View>
    </View>
  );
};
