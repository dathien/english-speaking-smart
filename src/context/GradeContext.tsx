import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { EducationStage, GradeId, SkillType, VisualStyleTier } from '../types';
import { getStageForGrade } from '../data/assets';

const STORAGE_KEY = 'english_smart_grade_state_v1';

export interface GradeProgressRecord {
  recentLessonId: string | null;
  recentLessonTitle: string | null;
  recentUnitId: string | null;
  recentGrade: GradeId;
  lastVisitedAt: number | null;
  completedLessonIds: string[];
  favoriteLessonIds: string[];
  completedWorldEnvIds: string[];
  completedGameIds: string[];
}

interface PersistedState {
  stage: EducationStage;
  grade: GradeId;
  theme: 'light' | 'dark';
  progress: GradeProgressRecord;
}

const DEFAULT_STATE: PersistedState = {
  // Mandatory default: Mở mặc định THPT – Lớp 10
  stage: 'upper-secondary',
  grade: 'grade-10',
  theme: 'light',
  progress: {
    recentLessonId: null,
    recentLessonTitle: null,
    recentUnitId: null,
    recentGrade: 'grade-10',
    lastVisitedAt: null,
    completedLessonIds: [],
    favoriteLessonIds: [],
    completedWorldEnvIds: [],
    completedGameIds: [],
  },
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const grade = parsed.grade || 'grade-10';
    const stage = parsed.stage || getStageForGrade(grade);
    return {
      stage,
      grade,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      progress: {
        ...DEFAULT_STATE.progress,
        ...(parsed.progress || {}),
        completedLessonIds: Array.isArray(parsed.progress?.completedLessonIds)
          ? parsed.progress.completedLessonIds
          : [],
        favoriteLessonIds: Array.isArray(parsed.progress?.favoriteLessonIds)
          ? parsed.progress.favoriteLessonIds
          : [],
        completedWorldEnvIds: Array.isArray(parsed.progress?.completedWorldEnvIds)
          ? parsed.progress.completedWorldEnvIds
          : [],
        completedGameIds: Array.isArray(parsed.progress?.completedGameIds)
          ? parsed.progress.completedGameIds
          : [],
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export interface GradeContextValue {
  stage: EducationStage;
  grade: GradeId;
  styleTier: VisualStyleTier;
  theme: 'light' | 'dark';
  searchQuery: string;
  skillFilter: SkillType | 'all';
  difficultyFilter: 'all' | 'basic' | 'standard' | 'advanced';
  progress: GradeProgressRecord;
  setStage: (nextStage: EducationStage) => boolean;
  setGrade: (nextGrade: GradeId) => boolean;
  resetToDefaultTHPT10: () => void;
  toggleTheme: () => void;
  setSearchQuery: (q: string) => void;
  setSkillFilter: (skill: SkillType | 'all') => void;
  setDifficultyFilter: (diff: 'all' | 'basic' | 'standard' | 'advanced') => void;
  clearAllFilters: () => void;
  hasActiveFilters: boolean;
  markLessonVisited: (lessonId: string, title: string, unitId?: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  toggleLessonFavorite: (lessonId: string) => void;
  markWorldEnvCompleted: (envId: string) => void;
  markGameCompleted: (gameId: string) => void;
  registerUnsavedGuard: (guard: (() => boolean) | null) => void;
}

const GradeContext = createContext<GradeContextValue | null>(null);

const STAGE_DEFAULT_GRADE: Record<EducationStage, GradeId> = {
  primary: 'grade-3',
  'lower-secondary': 'grade-6',
  'upper-secondary': 'grade-10',
  cambridge: 'starters',
};

export const GradeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [persisted, setPersisted] = useState<PersistedState>(loadInitialState);
  const [searchQuery, setSearchQuery] = useState('');
  const [skillFilter, setSkillFilter] = useState<SkillType | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'basic' | 'standard' | 'advanced'>('all');
  const unsavedGuardRef = useRef<(() => boolean) | null>(null);

  // Sync Tailwind dark class on documentElement
  useEffect(() => {
    const root = document.documentElement;
    if (persisted.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [persisted.theme]);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore quota errors in private mode
    }
  }, [persisted]);

  const registerUnsavedGuard = useCallback((guard: (() => boolean) | null) => {
    unsavedGuardRef.current = guard;
  }, []);

  const canSwitchGrade = useCallback((): boolean => {
    if (!unsavedGuardRef.current) return true;
    return unsavedGuardRef.current();
  }, []);

  const setStage = useCallback(
    (nextStage: EducationStage): boolean => {
      if (!canSwitchGrade()) return false;
      setPersisted((prev) => {
        if (prev.stage === nextStage) return prev;
        return {
          ...prev,
          stage: nextStage,
          grade: STAGE_DEFAULT_GRADE[nextStage],
        };
      });
      return true;
    },
    [canSwitchGrade],
  );

  const setGrade = useCallback(
    (nextGrade: GradeId): boolean => {
      if (!canSwitchGrade()) return false;
      const derivedStage = getStageForGrade(nextGrade);
      setPersisted((prev) => ({
        ...prev,
        stage: derivedStage,
        grade: nextGrade,
      }));
      return true;
    },
    [canSwitchGrade],
  );

  const resetToDefaultTHPT10 = useCallback(() => {
    if (!canSwitchGrade()) return;
    setPersisted((prev) => ({
      ...prev,
      stage: 'upper-secondary',
      grade: 'grade-10',
    }));
    setSearchQuery('');
    setSkillFilter('all');
    setDifficultyFilter('all');
  }, [canSwitchGrade]);

  const toggleTheme = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setSkillFilter('all');
    setDifficultyFilter('all');
  }, []);

  const markLessonVisited = useCallback((lessonId: string, title: string, unitId?: string) => {
    setPersisted((prev) => ({
      ...prev,
      progress: {
        ...prev.progress,
        recentLessonId: lessonId,
        recentLessonTitle: title,
        recentUnitId: unitId || prev.progress.recentUnitId,
        recentGrade: prev.grade,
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
      return {
        ...prev,
        progress: { ...prev.progress, completedLessonIds: next },
      };
    });
  }, []);

  const toggleLessonFavorite = useCallback((lessonId: string) => {
    setPersisted((prev) => {
      const exists = prev.progress.favoriteLessonIds.includes(lessonId);
      const next = exists
        ? prev.progress.favoriteLessonIds.filter((id) => id !== lessonId)
        : [...prev.progress.favoriteLessonIds, lessonId];
      return {
        ...prev,
        progress: { ...prev.progress, favoriteLessonIds: next },
      };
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

  const styleTier: VisualStyleTier = useMemo(() => {
    if (persisted.stage === 'upper-secondary') return 'thpt-semirealistic';
    if (persisted.stage === 'lower-secondary') return 'thcs-stylized';
    return 'primary-cartoon';
  }, [persisted.stage]);

  const hasActiveFilters = searchQuery.trim().length > 0 || skillFilter !== 'all' || difficultyFilter !== 'all';

  const value = useMemo<GradeContextValue>(
    () => ({
      stage: persisted.stage,
      grade: persisted.grade,
      styleTier,
      theme: persisted.theme,
      searchQuery,
      skillFilter,
      difficultyFilter,
      progress: persisted.progress,
      setStage,
      setGrade,
      resetToDefaultTHPT10,
      toggleTheme,
      setSearchQuery,
      setSkillFilter,
      setDifficultyFilter,
      clearAllFilters,
      hasActiveFilters,
      markLessonVisited,
      toggleLessonCompleted,
      toggleLessonFavorite,
      markWorldEnvCompleted,
      markGameCompleted,
      registerUnsavedGuard,
    }),
    [
      persisted.stage,
      persisted.grade,
      persisted.theme,
      persisted.progress,
      styleTier,
      searchQuery,
      skillFilter,
      difficultyFilter,
      setStage,
      setGrade,
      resetToDefaultTHPT10,
      toggleTheme,
      clearAllFilters,
      hasActiveFilters,
      markLessonVisited,
      toggleLessonCompleted,
      toggleLessonFavorite,
      markWorldEnvCompleted,
      markGameCompleted,
      registerUnsavedGuard,
    ],
  );

  return <GradeContext.Provider value={value}>{children}</GradeContext.Provider>;
};

export function useGrade(): GradeContextValue {
  const ctx = useContext(GradeContext);
  if (!ctx) throw new Error('useGrade must be used within GradeProvider');
  return ctx;
}
