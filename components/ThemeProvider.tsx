'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react';
import type { Theme } from '@/types/task';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function readThemeFromDOM(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');
  // Первый прогон эффекта только фиксирует факт монтирования: тему на <html>
  // уже выставил inline-скрипт из layout, перезаписывать её нельзя.
  const syncedRef = useRef(false);

  useEffect(() => {
    setTheme(readThemeFromDOM());
  }, []);

  useEffect(() => {
    if (!syncedRef.current) {
      syncedRef.current = true;
      return;
    }
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('taskflow-theme', theme);
    } catch {
      // приватный режим / квота — молча пропускаем
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
