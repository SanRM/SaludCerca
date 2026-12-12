import { createContext, useContext, useState, type ReactNode } from 'react';

export type ThemeName = 'dark' | 'vivid' | 'bold';

export type AppTheme = {
  background: string;
  listBg: string;
  hasRoundedList: boolean;
  surface: string;
  accent: string;
  accentMuted: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  tabBar: string;
  tabBarBorder: string;
  tabBarAccent: string;
  headerText: string;
  headerSubtext: string;
  toggleBg: string;
  toggleText: string;
  chipBg: string;
  chipText: string;
  chipActiveBg: string;
  chipActiveText: string;
  inputBg: string;
  inputBorder: string;
  inputText: string;
  inputPlaceholder: string;
  shadowColor: string;
  shadowOpacity: number;
  statusBarStyle: 'light' | 'dark';
  cardAccentBorder: boolean;
};

const themes: Record<ThemeName, AppTheme> = {
  dark: {
    background: '#0A0F1C',
    listBg: '#0A0F1C',
    hasRoundedList: false,
    surface: '#131B2E',
    accent: '#00D4FF',
    accentMuted: '#062030',
    text: '#E8F4F8',
    textSecondary: '#6B8CAE',
    textMuted: '#3D5A73',
    border: '#1E3050',
    tabBar: '#0D1525',
    tabBarBorder: '#1A2540',
    tabBarAccent: '#00D4FF',
    headerText: '#00D4FF',
    headerSubtext: '#3D5A73',
    toggleBg: '#1A2540',
    toggleText: '#6B8CAE',
    chipBg: '#1A2540',
    chipText: '#6B8CAE',
    chipActiveBg: '#00D4FF',
    chipActiveText: '#0A0F1C',
    inputBg: '#131B2E',
    inputBorder: '#1E3050',
    inputText: '#E8F4F8',
    inputPlaceholder: '#3D5A73',
    shadowColor: '#00D4FF',
    shadowOpacity: 0.2,
    statusBarStyle: 'light',
    cardAccentBorder: false,
  },
  vivid: {
    background: '#6E3FEB',
    listBg: '#F0F4FF',
    hasRoundedList: true,
    surface: '#FFFFFF',
    accent: '#6E3FEB',
    accentMuted: '#EDE9FF',
    text: '#1A1033',
    textSecondary: '#6B6B9A',
    textMuted: '#A0A0C0',
    border: '#E4DCFF',
    tabBar: '#FFFFFF',
    tabBarBorder: '#E4DCFF',
    tabBarAccent: '#6E3FEB',
    headerText: '#FFFFFF',
    headerSubtext: '#C4B5FD',
    toggleBg: 'rgba(255,255,255,0.2)',
    toggleText: '#FFFFFF',
    chipBg: 'rgba(255,255,255,0.2)',
    chipText: '#FFFFFF',
    chipActiveBg: '#FFFFFF',
    chipActiveText: '#6E3FEB',
    inputBg: '#FFFFFF',
    inputBorder: 'transparent',
    inputText: '#1A1033',
    inputPlaceholder: '#A0A0C0',
    shadowColor: '#6E3FEB',
    shadowOpacity: 0.12,
    statusBarStyle: 'light',
    cardAccentBorder: false,
  },
  bold: {
    background: '#FFFBF5',
    listBg: '#FFFBF5',
    hasRoundedList: false,
    surface: '#FFFFFF',
    accent: '#FF4B6E',
    accentMuted: '#FFE8EC',
    text: '#1A0A10',
    textSecondary: '#7A4555',
    textMuted: '#B08A95',
    border: '#FFD6DE',
    tabBar: '#FFFFFF',
    tabBarBorder: '#FFE8EC',
    tabBarAccent: '#FF4B6E',
    headerText: '#FF4B6E',
    headerSubtext: '#B08A95',
    toggleBg: '#FFE8EC',
    toggleText: '#FF4B6E',
    chipBg: '#FFF0F3',
    chipText: '#7A4555',
    chipActiveBg: '#FF4B6E',
    chipActiveText: '#FFFFFF',
    inputBg: '#FFFFFF',
    inputBorder: '#FFD6DE',
    inputText: '#1A0A10',
    inputPlaceholder: '#B08A95',
    shadowColor: '#FF4B6E',
    shadowOpacity: 0.1,
    statusBarStyle: 'dark',
    cardAccentBorder: true,
  },
};

export const themeLabels: Record<ThemeName, string> = {
  dark: '🌙 Dark',
  vivid: '✨ Vivid',
  bold: '🎨 Bold',
};

type ThemeCtx = {
  theme: AppTheme;
  themeName: ThemeName;
  cycleTheme: () => void;
};

const ThemeContext = createContext<ThemeCtx>({
  theme: themes.dark,
  themeName: 'dark',
  cycleTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState<ThemeName>('dark');

  const cycleTheme = () => {
    setName((n) => {
      const order: ThemeName[] = ['dark', 'vivid', 'bold'];
      return order[(order.indexOf(n) + 1) % order.length];
    });
  };

  return (
    <ThemeContext.Provider value={{ theme: themes[name], themeName: name, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
