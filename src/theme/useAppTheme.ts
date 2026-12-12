import { useAppSelector } from '../app/hooks';
import { darkColors, lightColors, ThemeColors } from './tokens';

export function useAppTheme(): {
  colors: ThemeColors;
  isDark: boolean;
} {
  const mode = useAppSelector((state) => state.settings.themeMode);
  const isDark = mode === 'dark';
  return {
    colors: isDark ? darkColors : lightColors,
    isDark,
  };
}