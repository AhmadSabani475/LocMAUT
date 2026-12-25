'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { CalculationMode } from '@/lib/maut/types';

interface ModeContextValue {
  mode: CalculationMode;
  setMode: (mode: CalculationMode) => void;
}

const ModeContext = createContext<ModeContextValue>({
  mode: 'raw',
  setMode: () => {},
});

const STORAGE_KEY = 'locmaut_calc_mode';

export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<CalculationMode>('raw');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'raw' || saved === 'scale5') {
        setModeState(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setMode = (next: CalculationMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      {children}
    </ModeContext.Provider>
  );
}

export function useCalculationMode() {
  return useContext(ModeContext);
}
