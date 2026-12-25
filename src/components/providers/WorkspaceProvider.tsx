'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { Alternative, Criterion } from '@/lib/maut/types';

interface WorkspaceContextValue {
  criteria: Criterion[];
  alternatives: Alternative[];
  setCriteria: React.Dispatch<React.SetStateAction<Criterion[]>>;
  setAlternatives: React.Dispatch<React.SetStateAction<Alternative[]>>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

interface WorkspaceProviderProps {
  initialCriteria: Criterion[];
  initialAlternatives: Alternative[];
  children: React.ReactNode;
}

export function WorkspaceProvider({
  initialCriteria,
  initialAlternatives,
  children,
}: WorkspaceProviderProps) {
  const [criteria, setCriteria] = useState<Criterion[]>(initialCriteria);
  const [alternatives, setAlternatives] =
    useState<Alternative[]>(initialAlternatives);

  // Sync smoothly whenever Server Components refresh via router.refresh()
  useEffect(() => {
    setCriteria(initialCriteria);
  }, [initialCriteria]);

  useEffect(() => {
    setAlternatives(initialAlternatives);
  }, [initialAlternatives]);

  return (
    <WorkspaceContext.Provider
      value={{ criteria, alternatives, setCriteria, setAlternatives }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider');
  }
  return ctx;
}
