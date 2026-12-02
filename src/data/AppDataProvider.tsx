import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import type { PhotoImportResult } from '@/core';

/**
 * Local-first app state. Everything lives on the device (AsyncStorage);
 * Supabase sync is opt-in and happens on top of this.
 */
export type AppState = {
  version: 1;
  hasOnboarded: boolean;
  photoImport: PhotoImportResult | null;
  settings: {
    /** Back up derived visits to Supabase. Off by default. */
    cloudBackup: boolean;
  };
  lastSync: { at: string; error?: string } | null;
};

const STORAGE_KEY = 'explorer-map/state/v1';

const initialState: AppState = {
  version: 1,
  hasOnboarded: false,
  photoImport: null,
  settings: { cloudBackup: false },
  lastSync: null,
};

type AppDataContextValue = {
  hydrated: boolean;
  state: AppState;
  setPhotoImport: (result: PhotoImportResult) => void;
  completeOnboarding: () => void;
  setCloudBackup: (enabled: boolean) => void;
  recordSync: (error?: string) => void;
  clearAllLocalData: () => Promise<void>;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        const parsed = JSON.parse(raw) as Partial<AppState>;
        if (parsed.version === 1) {
          setState({ ...initialState, ...parsed, settings: { ...initialState.settings, ...parsed.settings } });
        }
      })
      .catch((e) => console.warn('[AppData] could not load saved state', e))
      .finally(() => !cancelled && setHydrated(true));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((e) =>
      console.warn('[AppData] could not save state', e),
    );
  }, [state, hydrated]);

  const setPhotoImport = useCallback((photoImport: PhotoImportResult) => setState((s) => ({ ...s, photoImport })), []);
  const completeOnboarding = useCallback(() => setState((s) => ({ ...s, hasOnboarded: true })), []);
  const setCloudBackup = useCallback(
    (cloudBackup: boolean) => setState((s) => ({ ...s, settings: { ...s.settings, cloudBackup } })),
    [],
  );
  const recordSync = useCallback(
    (error?: string) => setState((s) => ({ ...s, lastSync: { at: new Date().toISOString(), error } })),
    [],
  );
  const clearAllLocalData = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setState(initialState);
  }, []);

  const value = useMemo(
    () => ({ hydrated, state, setPhotoImport, completeOnboarding, setCloudBackup, recordSync, clearAllLocalData }),
    [hydrated, state, setPhotoImport, completeOnboarding, setCloudBackup, recordSync, clearAllLocalData],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside <AppDataProvider>');
  return ctx;
}
