import React from 'react';
import { Platform, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme/useAppTheme';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const ScreenContainer: React.FC<Props> = ({ children, style }) => {
  const { colors } = useAppTheme();
  return (
    <SafeAreaView
      style={[
        styles.base,
        Platform.OS === 'web' && styles.webContainer,
        { backgroundColor: colors.background },
        style,
      ]}
      edges={['top', 'left', 'right']}
    >
      {children}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  base: {
    flex: 1,
  },
  webContainer: {
    minHeight: '100vh' as any,
    width: '100%',
  },
});