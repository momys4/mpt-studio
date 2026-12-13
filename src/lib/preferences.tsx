import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {DICTIONARIES, Translations, UI_LANGUAGES, UiLanguage} from './i18n';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'mpt_studio_theme_v1';
const LANG_STORAGE_KEY = 'mpt_studio_ui_lang_v1';

const VALID_LANGS = new Set<UiLanguage>(UI_LANGUAGES.map((l) => l.code));

function loadInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'dark';
}

function loadInitialLanguage(): UiLanguage {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && VALID_LANGS.has(saved as UiLanguage)) {
      return saved as UiLanguage;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

function applyThemeToDom(theme: ThemeMode) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
    root.style.colorScheme = 'light';
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  }
}

interface PreferencesContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  language: UiLanguage;
  setLanguage: (lang: UiLanguage) => void;
  t: Translations;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({children}: {children: React.ReactNode}) {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const initial = loadInitialTheme();
    applyThemeToDom(initial);
    return initial;
  });

  const [language, setLanguageState] = useState<UiLanguage>(() =>
    loadInitialLanguage(),
  );

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors
    }
  }, [language]);

  const value = useMemo<PreferencesContextValue>(
    () => ({
      theme,
      setTheme: setThemeState,
      toggleTheme: () =>
        setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')),
      language,
      setLanguage: setLanguageState,
      t: DICTIONARIES[language],
    }),
    [theme, language],
  );

  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
