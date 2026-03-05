"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type ThemeMode = "dark" | "light";

type ThemeContextValue = {
  mode: ThemeMode;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const THEME_STORAGE_KEY = "gm-gn-theme";

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setMode] = useState<ThemeMode>("dark");

  // İlk yüklemede localStorage'dan veya sistem tercihinden modu al
  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = window.localStorage.getItem(THEME_STORAGE_KEY) as
      | ThemeMode
      | null;

    if (stored === "dark" || stored === "light") {
      setMode(stored);
      document.body.dataset.theme = stored;
      return;
    }

    const prefersDark = window.matchMedia?.(
      "(prefers-color-scheme: dark)",
    ).matches;
    const initial: ThemeMode = prefersDark ? "dark" : "light";
    setMode(initial);
    document.body.dataset.theme = initial;
  }, []);

  const toggleTheme = useCallback(() => {
    setMode((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        // Tema seçimimizi hem body data attribute'unda hem de localStorage'da saklıyoruz
        document.body.dataset.theme = next;
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      }
      return next;
    });
  }, []);

  const value: ThemeContextValue = { mode, toggleTheme };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    // Bu hata, sağlayıcı dışında hook kullanılırsa geliştiriciyi uyarır
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
};

