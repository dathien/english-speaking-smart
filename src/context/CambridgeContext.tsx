import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { CambridgeLevel, CambridgeSkillTab, VisualStyleTier } from '../types';
import { CAMBRIDGE_LEVELS_ORDER, LEVEL_META } from '../data/assets';

const STORAGE_KEY = 'english_smart_cambridge_v2';
const LEGACY_GRADE_KEY = 'english_smart_grade_state_v1';
const LEGACY_BACKUP_KEY = 'english_smart_legacy_backup_v1';

export interface CambridgeProgressRecord {
  recentLessonId: string | null;
  recentLessonTitle: string | null;
  recentLevel: CambridgeLevel;
  lastVisitedAt: number | null;
  completedLessonIds: string[];
  favoriteLessonIds: string[];
  completedWorldEnvIds: string[];
  completedGameIds: string[];
  completedMockTestIds: string[];
}

interface PersistedCambridgeState {
  level: CambridgeLevel;
  theme: 'light' | 'dark';
  graphicsQuality: 'auto' | 'low' | 'standard' | 'high';
  progress: CambridgeProgressRecord;
}

const DEFAULT_STATE: PersistedCambridgeState = {
  // Mandatory default on first launch: B1 Preliminary for Schools (PET)
  level: 'pet',
  theme: 'light',
  graphicsQuality: 'auto',
  progress: {
    recentLessonId: null,
    recentLessonTitle: null,
    recentLevel: 'pet',
    lastVisitedAt: null,
    completedLessonIds: [],
    favoriteLessonIds: [],
    completedWorldEnvIds: [],
    completedGameIds: [],
    completedMockTestIds: [],
  },
};

function isValidCambridgeLevel(val: unknown): val is CambridgeLevel {
  return typeof val === 'string' && (CAMBRIDGE_LEVELS_ORDER as string[]).includes(val);
}

/**
 * Safely backs up any prior legacy K-12 state before initializing the 100% Cambridge state.
 * Preserves completed Cambridge lessons, favorites, 2D/3D completions, and game completions.
 */
function loadInitialState(): PersistedCambridgeState {
  try {
    const rawCurrent = localStorage.getItem(STORAGE_KEY);
    if (rawCurrent) {
      const parsed = JSON.parse(rawCurrent) as Partial<PersistedCambridgeState>;
      const level: CambridgeLevel = isValidCambridgeLevel(parsed.level) ? parsed.level : 'pet';
      return {
        level,
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        graphicsQuality:
          parsed.graphicsQuality === 'low' ||
          parsed.graphicsQuality === 'standard' ||
          parsed.graphicsQuality === 'high'
            ? parsed.graphicsQuality
            : 'auto',
        progress: {
          ...DEFAULT_STATE.progress,
          ...(parsed.progress || {}),
          recentLevel: isValidCambridgeLevel(parsed.progress?.recentLevel)
            ? parsed.progress!.recentLevel
            : level,
          completedLessonIds: Array.isArray(parsed.progress?.completedLessonIds)
            ? parsed.progress!.completedLessonIds
            : [],
          favoriteLessonIds: Array.isArray(parsed.progress?.favoriteLessonIds)
            ? parsed.progress!.favoriteLessonIds
            : [],
          completedWorldEnvIds: Array.isArray(parsed.progress?.completedWorldEnvIds)
            ? parsed.progress!.completedWorldEnvIds
            : [],
          completedGameIds: Array.isArray(parsed.progress?.completedGameIds)
            ? parsed.progress!.completedGameIds
            : [],
          completedMockTestIds: Array.isArray(parsed.progress?.completedMockTestIds)
            ? parsed.progress!.completedMockTestIds
            : [],
        },
      };
    }

    // Safe migration & backup from legacy storage key if present
    const rawLegacy = localStorage.getItem(LEGACY_GRADE_KEY);
    if (rawLegacy) {
      if (!localStorage.getItem(LEGACY_BACKUP_KEY)) {
        localStorage.setItem(
          LEGACY_BACKUP_KEY,
          JSON.stringify({ backedUpAt: Date.now(), sourceKey: LEGACY_GRADE_KEY, data: rawLegacy }),
        );
      }
      const legacy = JSON.parse(rawLegacy) as {
        grade?: string;
        theme?: string;
        progress?: Partial<CambridgeProgressRecord>;
      };
      const migratedLevel: CambridgeLevel = isValidCambridgeLevel(legacy.grade) ? legacy.grade : 'pet';
      const migrated: PersistedCambridgeState = {
        level: migratedLevel,
        theme: legacy.theme === 'dark' ? 'dark' : 'light',
        graphicsQuality: 'auto',
        progress: {
          ...DEFAULT_STATE.progress,
          recentLevel: migratedLevel,
          completedLessonIds: Array.isArray(legacy.progress?.completedLessonIds)
            ? legacy.progress!.completedLessonIds.filter((id) => !id.startsWith('G'))
            : [],
          favoriteLessonIds: Array.isArray(legacy.progress?.favoriteLessonIds)
            ? legacy.progress!.favoriteLessonIds.filter((id) => !id.startsWith('G'))
            : [],
          completedWorldEnvIds: Array.isArray(legacy.progress?.completedWorldEnvIds)
            ? legacy.progress!.completedWorldEnvIds
            : [],
          completedGameIds: Array.isArray(legacy.progress?.completedGameIds)
            ? legacy.progress!.completedGameIds
            : [],
          completedMockTestIds: [],
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }

    return DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}

export interface CambridgeContextValue {
  level: CambridgeLevel;
  styleTier: VisualStyleTier;
  activeSkill: CambridgeSkillTab;
  theme: 'light' | 'dark';
  graphicsQuality: 'auto' | 'low' | 'standard' | 'high';
  searchQuery: string;
  topicFilter: string;
  progress: CambridgeProgressRecord;
  setLevel: (nextLevel: CambridgeLevel) => boolean;
  setActiveSkill: (nextSkill: CambridgeSkillTab) => void;
  resetToDefaultPET: () => void;
  toggleTheme: () => void;
  setGraphicsQuality: (q: 'auto' | 'low' | 'standard' | 'high') => void;
  setSearchQuery: (q: string) => void;
  setTopicFilter: (t: string) => void;
  clearAllFilters: () => void;
  hasActiveFilters: boolean;
  markLessonVisited: (lessonId: string, title: string, lvl?: CambridgeLevel) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  toggleLessonFavorite: (lessonId: string) => void;
  markWorldEnvCompleted: (envId: string) => void;
  markGameCompleted: (gameId: string) => void;
  markMockTestCompleted: (testId: string) => void;
  registerUnsavedGuard: (guard: (() => boolean) | null) => void;
  canNavigateAway: () => boolean;
}

const CambridgeContext = createContext<CambridgeContextValue | null>(null);

export const CambridgeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [persisted, setPersisted] = useState<PersistedCambridgeState>(loadInitialState);
  const [activeSkill, setActiveSkill] = useState<CambridgeSkillTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState('all');
  const unsavedGuardRef = useRef<(() => boolean) | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (persisted.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [persisted.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota issues in private browsing
    }
  }, [persisted]);

  const registerUnsavedGuard = useCallback((guard: (() => boolean) | null) => {
    unsavedGuardRef.current = guard;
  }, []);

  const canSwitchLevel = useCallback((): boolean => {
    if (!unsavedGuardRef.current) return true;
    return unsavedGuardRef.current();
  }, []);

  const setLevel = useCallback(
    (nextLevel: CambridgeLevel): boolean => {
      if (!canSwitchLevel()) return false;
      setPersisted((prev) => ({ ...prev, level: nextLevel }));
      // If activeSkill was 'use-of-english' and new level doesn't have Use of English, switch cleanly to 'reading'
      setActiveSkill((curr) =>
        curr === 'use-of-english' && !LEVEL_META[nextLevel].hasUseOfEnglish ? 'reading' : curr,
      );
      return true;
    },
    [canSwitchLevel],
  );

  const resetToDefaultPET = useCallback(() => {
    if (!canSwitchLevel()) return;
    setPersisted((prev) => ({ ...prev, level: 'pet' }));
    setActiveSkill('overview');
    setSearchQuery('');
    setTopicFilter('all');
  }, [canSwitchLevel]);

  const toggleTheme = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setGraphicsQuality = useCallback((q: 'auto' | 'low' | 'standard' | 'high') => {
    setPersisted((prev) => ({ ...prev, graphicsQuality: q }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setTopicFilter('all');
  }, []);

  const markLessonVisited = useCallback((lessonId: string, title: string, lvl?: CambridgeLevel) => {
    setPersisted((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        recentLessonId: lessonId,
        recentLessonTitle: title,
        recentLevel: lvl || prev.level,
        lastVisitedAt: Date.now(),
      },
    }));
  }, []);

  const toggleLessonCompleted = useCallback((lessonId: string) => {
    setPersisted((prev) => {
      const exists = prev.progress.completedLessonIds.includes(lessonId);
      const next = exists
        ? prev.progress.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.progress.completedLessonIds, lessonId];
      return { ...prev, progress: { ...prev.progress, completedLessonIds: next } };
    });
  }, []);

  const toggleLessonFavorite = useCallback((lessonId: string) => {
    setPersisted((prev) => {
      const exists = prev.progress.favoriteLessonIds.includes(lessonId);
      const next = exists
        ? prev.progress.favoriteLessonIds.filter((id) => id !== lessonId)
        : [...prev.progress.favoriteLessonIds, lessonId];
      return { ...prev, progress: { ...prev.progress, favoriteLessonIds: next } };
    });
  }, []);

  const markWorldEnvCompleted = useCallback((envId: string) => {
    setPersisted((prev) => {
      if (prev.progress.completedWorldEnvIds.includes(envId)) return prev;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          completedWorldEnvIds: [...prev.progress.completedWorldEnvIds, envId],
        },
      };
    });
  }, []);

  const markGameCompleted = useCallback((gameId: string) => {
    setPersisted((prev) => {
      if (prev.progress.completedGameIds.includes(gameId)) return prev;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          completedGameIds: [...prev.progress.completedGameIds, gameId],
        },
      };
    });
  }, []);

  const markMockTestCompleted = useCallback((testId: string) => {
    setPersisted((prev) => {
      if (prev.progress.completedMockTestIds.includes(testId)) return prev;
      return {
        ...prev,
        progress: {
          ...prev.progress,
          completedMockTestIds: [...prev.progress.completedMockTestIds, testId],
        },
      };
    });
  }, []);

  const styleTier: VisualStyleTier = LEVEL_META[persisted.level].styleTier;
  const hasActiveFilters = searchQuery.trim().length > 0 || topicFilter !== 'all';

  const value = useMemo<CambridgeContextValue>(
    () => ({
      level: persisted.level,
      styleTier,
      activeSkill,
      theme: persisted.theme,
      graphicsQuality: persisted.graphicsQuality,
      searchQuery,
      topicFilter,
      progress: persisted.progress,
      setLevel,
      setActiveSkill,
      resetToDefaultPET,
      toggleTheme,
      setGraphicsQuality,
      setSearchQuery,
      setTopicFilter,
      clearAllFilters,
      hasActiveFilters,
      markLessonVisited,
      toggleLessonCompleted,
      toggleLessonFavorite,
      markWorldEnvCompleted,
      markGameCompleted,
      markMockTestCompleted,
      registerUnsavedGuard,
      canNavigateAway: canSwitchLevel,
    }),
    [
      persisted.level,
      persisted.theme,
      persisted.graphicsQuality,
      persisted.progress,
      styleTier,
      activeSkill,
      searchQuery,
      topicFilter,
      setLevel,
      resetToDefaultPET,
      toggleTheme,
      setGraphicsQuality,
      clearAllFilters,
      hasActiveFilters,
      markLessonVisited,
      toggleLessonCompleted,
      toggleLessonFavorite,
      markWorldEnvCompleted,
      markGameCompleted,
      markMockTestCompleted,
      registerUnsavedGuard,
      canSwitchLevel,
    ],
  );

  return <CambridgeContext.Provider value={value}>{children}</CambridgeContext.Provider>;
};

export function useCambridge(): CambridgeContextValue {
  const ctx = useContext(CambridgeContext);
  if (!ctx) throw new Error('useCambridge must be used within CambridgeProvider');
  return ctx;
}
