/**
 * Custom Hooks per preferenze, preset e tema
 */

import { useState, useEffect, useCallback } from 'react';
import {
  getPreferences,
  setPreference,
  getPresets,
  savePreset,
  deletePreset,
  getPresetsByModule,
  type UserPreferences,
  type AudioPreset,
} from '@/lib/storage';

/**
 * Hook per preferenze utente
 */
export function usePreferences() {
  const [preferences, setPreferencesState] = useState<UserPreferences>(getPreferences());

  useEffect(() => {
    const loadPreferences = () => {
      setPreferencesState(getPreferences());
    };

    window.addEventListener('storage', loadPreferences);
    return () => window.removeEventListener('storage', loadPreferences);
  }, []);

  const updatePreference = useCallback(<K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => {
    setPreference(key, value);
    setPreferencesState(getPreferences());
  }, []);

  return {
    preferences,
    updatePreference,
  };
}

/**
 * Hook per gestione preset
 */
export function usePresets(moduleNumber?: number) {
  const [presets, setPresetsState] = useState<AudioPreset[]>([]);

  const loadPresets = useCallback(() => {
    const allPresets = moduleNumber ? getPresetsByModule(moduleNumber) : getPresets();
    setPresetsState(allPresets);
  }, [moduleNumber]);

  useEffect(() => {
    loadPresets();

    window.addEventListener('storage', loadPresets);
    return () => window.removeEventListener('storage', loadPresets);
  }, [loadPresets]);

  const save = useCallback((preset: Omit<AudioPreset, 'id' | 'createdAt'>) => {
    const newPreset = savePreset(preset);
    loadPresets();
    return newPreset;
  }, [loadPresets]);

  const remove = useCallback((presetId: string) => {
    const success = deletePreset(presetId);
    if (success) {
      loadPresets();
    }
    return success;
  }, [loadPresets]);

  return {
    presets,
    savePreset: save,
    deletePreset: remove,
    refreshPresets: loadPresets,
  };
}

/**
 * Hook per gestione tema (dark/light mode)
 */
export function useTheme() {
  const { preferences, updatePreference } = usePreferences();
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const updateResolvedTheme = () => {
      if (preferences.theme === 'system') {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        setResolvedTheme(isDark ? 'dark' : 'light');
      } else {
        setResolvedTheme(preferences.theme);
      }
    };

    updateResolvedTheme();

    // Listen per system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', updateResolvedTheme);

    return () => mediaQuery.removeEventListener('change', updateResolvedTheme);
  }, [preferences.theme]);

  useEffect(() => {
    // Applica theme al document
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  }, [resolvedTheme]);

  const setTheme = useCallback((theme: 'light' | 'dark' | 'system') => {
    updatePreference('theme', theme);
  }, [updatePreference]);

  return {
    theme: preferences.theme,
    resolvedTheme,
    setTheme,
  };
}

/**
 * Hook per haptic feedback (vibrazione mobile)
 */
export function useHaptic() {
  const { preferences } = usePreferences();

  const vibrate = useCallback((pattern: number | number[] = 10) => {
    if (!preferences.enableHapticFeedback) return;
    if (!('vibrate' in navigator)) return;

    try {
      navigator.vibrate(pattern);
    } catch (error) {
      console.warn('Vibrazione non supportata:', error);
    }
  }, [preferences.enableHapticFeedback]);

  const vibrateClick = useCallback(() => vibrate(10), [vibrate]);
  const vibrateSuccess = useCallback(() => vibrate([10, 50, 10]), [vibrate]);
  const vibrateError = useCallback(() => vibrate([10, 100, 10, 100, 10]), [vibrate]);

  return {
    vibrate,
    vibrateClick,
    vibrateSuccess,
    vibrateError,
    isEnabled: preferences.enableHapticFeedback,
  };
}
