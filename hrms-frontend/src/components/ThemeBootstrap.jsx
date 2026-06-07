import useAppTheme from '../hooks/useAppTheme';

/** Applies data-theme to document on every route (including public pages). */
export default function ThemeBootstrap() {
  useAppTheme();
  return null;
}
