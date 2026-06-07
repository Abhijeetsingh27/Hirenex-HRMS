import { useEffect } from 'react';
import useThemeStore from '../store/themeStore';
import { lightPalette, darkPalette } from '../theme/palettes';
import { getChartTheme } from '../utils/chartTheme';

export function useAppTheme() {
  const theme = useThemeStore(s => s.theme);
  const toggleTheme = useThemeStore(s => s.toggleTheme);
  const setTheme = useThemeStore(s => s.setTheme);
  const isDark = theme === 'dark';
  const colors = isDark ? darkPalette : lightPalette;
  const chart = getChartTheme(colors, isDark);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.style.background = isDark ? '#141b26' : '#ffffff';
    document.body.style.color = colors.text;
  }, [theme, isDark, colors.text]);

  return { theme, toggleTheme, setTheme, isDark, colors, chart };
}

export default useAppTheme;
