import { useEffect, useState, type ReactNode } from 'react';
import { getSettings } from '../api';

import { SettingsContext } from './useSettings';
const CACHE_KEY = 'site-settings';

/** Last known settings, so returning visitors see real content before the API answers. */
function cachedSettings(): Record<string, string> {
  try {
    const value = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Record<string, string>>(cachedSettings);
  const [isLoading, setIsLoading] = useState(true);

  const loadSettings = async () => {
    try {
      const { data } = await getSettings();
      if (!data || typeof data !== 'object') throw new Error('Unexpected settings response');
      setSettings(data);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch { /* Storage may be unavailable. */ }
    } catch (e) {
      console.error('Failed to load settings', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, isLoading, refreshSettings: loadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
