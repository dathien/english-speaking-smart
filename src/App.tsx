import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  ClipboardCheck,
  Database,
  Download,
  Gamepad2,
  Layers,
  Mic,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  CambridgeLevel,
  CambridgePart,
  CambridgeSkillTab,
  CambridgeSpeakingSet,
  CambridgeThematicUnit,
  Lesson,
  LessonStage,
  MainRoute,
  UserRole,
} from './types';
import {
  CAMBRIDGE_LEVELS_ORDER,
  LEVEL_META,
  isYLELevel,
} from './data/assets';
import {
  CAMBRIDGE_30_TOPICS,
  CAMBRIDGE_THEMATIC_UNITS,
  getThematicUnitById,
  getThematicUnitsByLevel,
} from './data/cambridgeCurriculumData';
import {
  CAMBRIDGE_SPEAKING_SETS,
  getSpeakingSetsByLevel,
} from './data/cambridgeSpeakingSets';
import { VIRTUAL_WORLD_ENVS } from './data/virtualWorldData';
import { GAMES_CATALOG, type GameMetadata } from './components/games/GameDatasets';
import { getLessonStats, mergeLessonsWithCustom } from './data/lessonIndex';
import { DEFAULT_SETTINGS, db, ensureInitialLocalData } from './engines/StorageEngine';
import { CambridgeProvider, useCambridge } from './context/CambridgeContext';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  AppHeader,
  type BreadcrumbSegment,
  type ContextualNavItem,
} from './components/AppHeader';
import { LessonCard } from './components/LessonCard';
import { LessonWorkspace } from './components/LessonWorkspace';
import { MobileRemoteView } from './components/MobileRemoteView';
import { PWAInstallModal, type SettingsModalTab } from './components/PWAInstallModal';
import { SpeakingRecorder } from './components/SpeakingRecorder';
import { speakText } from './engines/SpeakingEngine';
import type { AssessmentTab } from './components/AssessmentCenter';
import type { ClassroomTab } from './components/ClassroomManager';
import type {
  TeacherToolGroupAnchor,
  TeacherToolSection,
} from './components/TeacherToolsHub';

// Lazy-loaded heavy modules for fast initial load and code splitting
const CambridgeLearningWorkspace = lazy(() =>
  import('./components/CambridgeLearningWorkspace').then((m) => ({
    default: m.CambridgeLearningWorkspace,
  })),
);
const VirtualWorldStudio = lazy(() =>
  import('./components/VirtualWorldStudio').then((m) => ({
    default: m.VirtualWorldStudio,
  })),
);
const GamesHub = lazy(() =>
  import('./components/games/GamesHub').then((m) => ({
    default: m.GamesHub,
  })),
);
const AssessmentCenter = lazy(() =>
  import('./components/AssessmentCenter').then((m) => ({
    default: m.AssessmentCenter,
  })),
);
const PresentationStudio = lazy(() =>
  import('./components/PresentationStudio').then((m) => ({
    default: m.PresentationStudio,
  })),
);
const TeacherToolsHub = lazy(() =>
  import('./components/TeacherToolsHub').then((m) => ({
    default: m.TeacherToolsHub,
  })),
);
const ClassroomManager = lazy(() =>
  import('./components/ClassroomManager').then((m) => ({
    default: m.ClassroomManager,
  })),
);

const ROLE_LABELS: Record<UserRole, string> = {
  teacher: 'Giáo viên',
  student: 'Học sinh',
  parent: 'Phụ huynh',
};

const ROUTE_LABELS: Record<MainRoute, string> = {
  home: 'Trang chủ',
  learning: 'Học tập',
  'virtual-world': 'Lab 2D/3D',
  games: 'Trò chơi',
  'exam-prep': 'Luyện thi',
  'teacher-tools': 'Công cụ GV',
  classroom: 'Lớp học',
  settings: 'Cài đặt',
  guide: 'Hướng dẫn',
  remote: 'Điều khiển từ xa',
};

const VALID_ROUTES: MainRoute[] = [
  'home',
  'learning',
  'virtual-world',
  'games',
  'exam-prep',
  'teacher-tools',
  'classroom',
  'settings',
];

type LearningSubView = 'units' | 'speaking';

const SuspenseFallback: React.FC = () => (
  <div className="flex min-h-[340px] items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
    <div className="text-center space-y-2">
      <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      <p className="text-[15px] font-semibold text-slate-600 dark:text-slate-300">
        Đang tải học liệu Cambridge...
      </p>
    </div>
  </div>
);

/** Interactive Player for structured KET / PET / FCE / CAE Speaking Sets */
const SpeakingSetPlayer: React.FC<{
  speakingSet: CambridgeSpeakingSet;
  ttsAccent: 'en-GB' | 'en-US';
  ttsRate: number;
  onBack: () => void;
}> = ({ speakingSet, ttsAccent, ttsRate, onBack }) => {
  const levelMeta = LEVEL_META[speakingSet.cambridgeLevel];
  const [showSample, setShowSample] = useState(false);

  const primaryModelAnswer =
    speakingSet.questions[0]?.modelAnswer ||
    'Well, from my perspective, this is an engaging topic because it combines everyday experience with clear reasons and examples.';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[42px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-[15px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 whitespace-nowrap"
          >
            <ArrowLeft className="h-[18px] w-[18px]" /> Quay lại danh sách
          </button>
          <div>
            <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
              {speakingSet.code} · {levelMeta.shortName} – {levelMeta.cefr} · {speakingSet.partName}
            </p>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {speakingSet.title}
            </h2>
            <p className="text-[15px] text-slate-600 dark:text-slate-300">{speakingSet.titleVi}</p>
          </div>
        </div>
        <span className="text-[15px] font-semibold text-slate-500 dark:text-slate-400">
          Chủ đề: {speakingSet.topicVi} · ~{speakingSet.durationMinutes} phút
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img
                src={speakingSet.heroImage}
                alt={speakingSet.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[15px] font-extrabold text-indigo-900 dark:text-indigo-300">
                    Kịch bản Giám khảo (Examiner Script)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(speakingSet.examinerScript, { lang: ttsAccent, rate: ttsRate })
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-[10px] bg-indigo-600 px-3.5 text-[15px] font-bold text-white hover:bg-indigo-700 whitespace-nowrap"
                  >
                    <Volume2 className="h-[18px] w-[18px]" /> Nghe câu hỏi
                  </button>
                </div>
                <p className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  “{speakingSet.examinerScript}”
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-4 space-y-1.5">
                <h4 className="text-sm font-extrabold text-slate-500 dark:text-slate-400">
                  Nhiệm vụ thí sinh ({speakingSet.partNameVi})
                </h4>
                <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  {speakingSet.candidatePrompt}
                </p>
              </div>

              {speakingSet.discussionPoints && speakingSet.discussionPoints.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[15px] font-extrabold text-slate-900 dark:text-white">
                    Gợi ý thảo luận tương tác ({speakingSet.discussionPoints.length} ý)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {speakingSet.discussionPoints.map((pt: string, idx: number) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => speakText(pt, { lang: ttsAccent, rate: ttsRate })}
                        className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-left text-[15px] font-medium text-slate-800 dark:text-slate-100 hover:border-indigo-400"
                      >
                        <Volume2 className="h-[18px] w-[18px] text-indigo-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {speakingSet.questions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[15px] font-extrabold text-slate-900 dark:text-white">
                    Câu hỏi luyện tập &amp; mở rộng ({speakingSet.questions.length})
                  </h4>
                  <ul className="space-y-2">
                    {speakingSet.questions.map((q, idx) => (
                      <li
                        key={q.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[15px] font-semibold text-slate-800 dark:text-slate-100">
                            {idx + 1}. {q.prompt}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakText(q.prompt, { lang: ttsAccent, rate: ttsRate })}
                            className="rounded-lg bg-slate-100 dark:bg-slate-700 p-2 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100"
                            title="Đọc câu hỏi"
                          >
                            <Volume2 className="h-[18px] w-[18px]" />
                          </button>
                        </div>
                        {q.vietnameseHint && (
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Gợi ý: {q.vietnameseHint}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Cấu trúc ăn điểm ({levelMeta.cefr})
            </h3>
            <ul className="space-y-2">
              {speakingSet.usefulLanguage.map((phrase: string, idx: number) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-[15px] font-medium text-slate-800 dark:text-slate-200"
                >
                  <span>{phrase}</span>
                  <button
                    type="button"
                    onClick={() => speakText(phrase, { lang: ttsAccent, rate: ttsRate })}
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800"
                    title="Nghe phát âm mẫu"
                  >
                    <Volume2 className="h-[18px] w-[18px]" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() => setShowSample((s) => !s)}
                className="inline-flex items-center gap-1.5 min-h-[40px] rounded-[10px] bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 text-[15px] font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100"
              >
                <Sparkles className="h-[18px] w-[18px]" />
                {showSample ? 'Ẩn câu trả lời tham khảo' : 'Xem câu trả lời tham khảo'}
              </button>
              {showSample && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5 space-y-2">
                  <p className="text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed">
                    {primaryModelAnswer}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(primaryModelAnswer, { lang: ttsAccent, rate: ttsRate })
                    }
                    className="inline-flex items-center gap-1.5 text-[15px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
                  >
                    <Volume2 className="h-[18px] w-[18px]" /> Nghe câu trả lời mẫu
                  </button>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-extrabold text-slate-500 dark:text-slate-400 mb-2">
                Tiêu chí đánh giá Cambridge Speaking
              </h4>
              <p className="text-[15px] text-slate-700 dark:text-slate-300">
                {speakingSet.assessmentCriteria.join(' · ')}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Mic className="h-5 w-5 text-orange-600" /> Ghi âm luyện nói &amp; Lưu bài
            </h3>
            <SpeakingRecorder
              lessonId={speakingSet.id}
              lessonTitle={`${speakingSet.code} – ${speakingSet.title}`}
              promptText={speakingSet.examinerScript}
              modelAnswer={primaryModelAnswer}
              defaultAccent={ttsAccent}
              defaultRate={ttsRate}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const CambridgeAppShell: React.FC = () => {
  const {
    level,
    activeSkill,
    theme,
    graphicsQuality,
    searchQuery,
    topicFilter,
    progress,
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
    toggleLessonFavorite,
    canNavigateAway,
  } = useCambridge();

  const pwa = usePWAInstall();

  // Read initial URL state cleanly (route / remote / level / skill / teacher tool)
  const initialUrlState = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const pathIsRemote = window.location.pathname.endsWith('/remote');
    const isRemote = pathIsRemote || params.get('remote') === '1' || params.has('room');
    const routeParam = params.get('route') as MainRoute | null;
    const initialRoute: MainRoute =
      routeParam && VALID_ROUTES.includes(routeParam) ? routeParam : 'home';
    const levelParam = params.get('level') as CambridgeLevel | null;
    const validLevelParam =
      levelParam && CAMBRIDGE_LEVELS_ORDER.includes(levelParam) ? levelParam : null;
    const skillParam = params.get('skill') as CambridgeSkillTab | null;

    return {
      isRemote,
      roomCode: params.get('room') || '',
      laptopTest: params.get('laptopTest') === '1',
      initialRoute,
      validLevelParam,
      skillParam,
    };
  }, []);

  // ALL React state hooks declared strictly at top level (zero hooks after early returns)
  const [remoteMode, setRemoteMode] = useState(initialUrlState.isRemote);
  const [remoteInitialRoom, setRemoteInitialRoom] = useState(initialUrlState.roomCode);
  const [remoteLaptopTest, setRemoteLaptopTest] = useState(initialUrlState.laptopTest);

  const [route, setRoute] = useState<MainRoute>(initialUrlState.initialRoute);
  const [headerCollapsed, setHeaderCollapsed] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [customLessons, setCustomLessons] = useState<Lesson[]>([]);
  const [storageReady, setStorageReady] = useState(false);

  // Learning route state
  const [learningSubView, setLearningSubView] = useState<LearningSubView>('units');
  const [activeUnit, setActiveUnit] = useState<CambridgeThematicUnit | null>(null);
  const [activeYLELesson, setActiveYLELesson] = useState<Lesson | null>(null);
  const [activeSpeakingSet, setActiveSpeakingSet] = useState<CambridgeSpeakingSet | null>(null);
  const [speakingPartFilter, setSpeakingPartFilter] = useState<CambridgePart | 'all'>('all');

  // Contextual sub-bar states synchronized with each workspace
  const [activeWorldEnvId, setActiveWorldEnvId] = useState<string | null>(null);
  const [worldEnvScope, setWorldEnvScope] = useState<'all' | 'level'>('all');
  const [worldRenderMode, setWorldRenderMode] = useState<'3d' | '2d'>('3d');
  const [labCatalogReturnTick, setLabCatalogReturnTick] = useState(0);

  const [gameCategoryFilter, setGameCategoryFilter] = useState<'all' | GameMetadata['category']>('all');
  const [gameLevelOnly, setGameLevelOnly] = useState(false);

  const [examTab, setExamTab] = useState<AssessmentTab>('mock-test');
  const [classroomTab, setClassroomTab] = useState<ClassroomTab>('roster');

  // Teacher Tools Hub state
  const [teacherSection, setTeacherSection] = useState<TeacherToolSection>('overview');
  const [teacherGroupFilter, setTeacherGroupFilter] = useState<TeacherToolGroupAnchor>('all');
  const [editorTargetLesson, setEditorTargetLesson] = useState<Lesson | null>(null);

  // Presentation Studio overlay
  const [presentingState, setPresentingState] = useState<{
    lesson: Lesson;
    stage: LessonStage;
  } | null>(null);

  // Offline / Backup modal
  const [pwaModalOpen, setPwaModalOpen] = useState(false);
  const [pwaModalTab, setPwaModalTab] = useState<SettingsModalTab>('install');
  const [settingsNotice, setSettingsNotice] = useState('');

  // Apply explicit ?level= or ?skill= from URL on first mount without clobbering saved default PET
  useEffect(() => {
    if (initialUrlState.validLevelParam && initialUrlState.validLevelParam !== level) {
      setLevel(initialUrlState.validLevelParam);
    }
    if (initialUrlState.skillParam) {
      setActiveSkill(initialUrlState.skillParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep URL query synchronized with active route, level, and skill
  useEffect(() => {
    if (remoteMode) return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('route', route);
      url.searchParams.set('level', level);
      if (route === 'learning' && activeSkill !== 'overview') {
        url.searchParams.set('skill', activeSkill);
      } else {
        url.searchParams.delete('skill');
      }
      if (route === 'teacher-tools' && teacherSection !== 'overview') {
        url.searchParams.set('tool', teacherSection);
      } else {
        url.searchParams.delete('tool');
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    } catch {
      // Ignore history restriction in sandboxed environments
    }
  }, [route, level, activeSkill, teacherSection, remoteMode]);

  const loadLocalDatabase = useCallback(async () => {
    await ensureInitialLocalData();
    const [savedSettings, savedCustom] = await Promise.all([
      db.appSettings.get('default'),
      db.customLessons.toArray(),
    ]);
    if (savedSettings) {
      setSettings({ ...DEFAULT_SETTINGS, ...savedSettings });
    }
    setCustomLessons(savedCustom);
    setStorageReady(true);
  }, []);

  useEffect(() => {
    void loadLocalDatabase();
  }, [loadLocalDatabase]);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void db.appSettings.put(next);
      return next;
    });
  }, []);

  const allLessons = useMemo(() => mergeLessonsWithCustom(customLessons), [customLessons]);
  const lessonStats = useMemo(() => getLessonStats(allLessons), [allLessons]);
  const levelMeta = LEVEL_META[level];
  const isYLE = isYLELevel(level);

  // Sync detail views smoothly when user switches Cambridge level (never auto-changing level when switching route!)
  useEffect(() => {
    setActiveUnit((prev) => {
      if (!prev) return null;
      const sameTopic = CAMBRIDGE_THEMATIC_UNITS.find(
        (u) => u.cambridgeLevel === level && u.topicIndex === prev.topicIndex,
      );
      return sameTopic || null;
    });
    setActiveYLELesson(null);
    setActiveSpeakingSet(null);
    setActiveWorldEnvId(null);
    setSpeakingPartFilter('all');
  }, [level]);

  // Thematic units for active level
  const unitsForLevel = useMemo(() => {
    const base = getThematicUnitsByLevel(level);
    const q = searchQuery.trim().toLowerCase();
    return base.filter((u: CambridgeThematicUnit) => {
      if (topicFilter !== 'all' && u.topicEn !== topicFilter) return false;
      if (q) {
        const hay = `${u.code} ${u.title} ${u.titleVi} ${u.topicEn} ${u.topicVi}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [level, searchQuery, topicFilter]);

  // Speaking library for active level
  const yleLessonsForLevel = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allLessons.filter((l) => {
      if (l.level !== level) return false;
      if (speakingPartFilter !== 'all' && l.part !== speakingPartFilter) return false;
      if (q) {
        const hay = `${l.code} ${l.title} ${l.titleVi} ${l.topic}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [allLessons, level, speakingPartFilter, searchQuery]);

  const higherSpeakingSetsForLevel = useMemo(() => {
    if (level !== 'ket' && level !== 'pet' && level !== 'fce' && level !== 'cae') {
      return [] as CambridgeSpeakingSet[];
    }
    const base = getSpeakingSetsByLevel(level);
    const q = searchQuery.trim().toLowerCase();
    return base.filter((s) => {
      if (speakingPartFilter !== 'all' && s.part !== speakingPartFilter) return false;
      if (q) {
        const hay = `${s.code} ${s.title} ${s.titleVi} ${s.topicEn} ${s.topicVi}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [level, speakingPartFilter, searchQuery]);

  // Guarded route navigation (protects unsaved edits in LessonEditor!)
  const handleNavigateRoute = useCallback(
    (nextRoute: MainRoute) => {
      if (nextRoute !== route && !canNavigateAway()) return;
      setRoute(nextRoute);
      if (nextRoute === 'learning') {
        setActiveUnit(null);
        setActiveYLELesson(null);
        setActiveSpeakingSet(null);
      }
      if (nextRoute === 'teacher-tools') {
        setTeacherSection('overview');
        setTeacherGroupFilter('all');
      }
      if (nextRoute === 'virtual-world') {
        setActiveWorldEnvId(null);
        setLabCatalogReturnTick((t) => t + 1);
      }
    },
    [route, canNavigateAway],
  );

  // Skill bar click handler (Contextual bar on Learning)
  const handleSelectSkillTab = useCallback(
    (tab: CambridgeSkillTab) => {
      if (tab === 'practice') {
        if (route !== 'virtual-world' && !canNavigateAway()) return;
        setActiveSkill(tab);
        setActiveWorldEnvId(null);
        setLabCatalogReturnTick((t) => t + 1);
        setRoute('virtual-world');
        return;
      }
      if (tab === 'mock-test') {
        if (route !== 'exam-prep' && !canNavigateAway()) return;
        setActiveSkill(tab);
        setExamTab('mock-test');
        setRoute('exam-prep');
        return;
      }
      setActiveSkill(tab);
      setRoute('learning');
      if (tab === 'speaking' && !activeUnit) {
        setLearningSubView('speaking');
      } else if (tab !== 'speaking' && !activeUnit) {
        setLearningSubView('units');
      }
    },
    [route, canNavigateAway, setActiveSkill, activeUnit],
  );

  const openUnit = useCallback(
    (unit: CambridgeThematicUnit, skillOverride?: CambridgeSkillTab) => {
      if (skillOverride) setActiveSkill(skillOverride);
      setActiveUnit(unit);
      setActiveYLELesson(null);
      setActiveSpeakingSet(null);
      setLearningSubView('units');
      setRoute('learning');
      markLessonVisited(unit.id, `${unit.code}: ${unit.title}`, unit.cambridgeLevel);
    },
    [markLessonVisited, setActiveSkill],
  );

  const openYLELesson = useCallback(
    (lesson: Lesson) => {
      setActiveYLELesson(lesson);
      setActiveUnit(null);
      setActiveSpeakingSet(null);
      setLearningSubView('speaking');
      setRoute('learning');
      markLessonVisited(lesson.id, `${lesson.code}: ${lesson.title}`, lesson.level);
    },
    [markLessonVisited],
  );

  const openPresentation = useCallback((lesson: Lesson, stage: LessonStage = 'speaking') => {
    setPresentingState({ lesson, stage });
  }, []);

  const openEditorForLesson = useCallback((lesson: Lesson | null) => {
    setEditorTargetLesson(lesson);
    setTeacherSection('editor');
    setRoute('teacher-tools');
  }, []);

  const handleResumeRecent = useCallback(() => {
    if (!progress.recentLessonId) return;
    const unitMatch = getThematicUnitById(progress.recentLessonId);
    if (unitMatch) {
      setLevel(unitMatch.cambridgeLevel);
      openUnit(unitMatch);
      return;
    }
    const lessonMatch = allLessons.find((l) => l.id === progress.recentLessonId);
    if (lessonMatch) {
      setLevel(lessonMatch.level);
      openYLELesson(lessonMatch);
      return;
    }
    const spSet = CAMBRIDGE_SPEAKING_SETS.find((s) => s.id === progress.recentLessonId);
    if (spSet) {
      setLevel(spSet.cambridgeLevel);
      setActiveSpeakingSet(spSet);
      setLearningSubView('speaking');
      setRoute('learning');
    }
  }, [progress.recentLessonId, setLevel, openUnit, allLessons, openYLELesson]);

  // Build Contextual Navigation Bar items ONLY for routes that need contextual filters/skills
  const { contextualLabel, contextualItems } = useMemo<{
    contextualLabel?: string;
    contextualItems: ContextualNavItem[];
  }>(() => {
    if (route === 'learning') {
      return {
        contextualLabel: 'Kỹ năng',
        contextualItems: levelMeta.skillTabs.map((skillTab) => ({
          id: skillTab.id,
          label: skillTab.label,
          tooltip: `${skillTab.label} – ${levelMeta.shortName} (${levelMeta.cefr})`,
          active: activeSkill === skillTab.id,
          highlight: skillTab.id === 'use-of-english',
          onClick: () => handleSelectSkillTab(skillTab.id),
        })),
      };
    }

    if (route === 'virtual-world') {
      return {
        contextualLabel: 'Bộ lọc Lab 2D/3D',
        contextualItems: [
          {
            id: 'vw-all',
            label: 'Tất cả 30 môi trường',
            active: worldEnvScope === 'all' && !activeWorldEnvId,
            onClick: () => {
              setWorldEnvScope('all');
              setActiveWorldEnvId(null);
              setLabCatalogReturnTick((t) => t + 1);
            },
          },
          {
            id: 'vw-level',
            label: `Theo cấp độ ${levelMeta.shortName}`,
            active: worldEnvScope === 'level' && !activeWorldEnvId,
            onClick: () => {
              setWorldEnvScope('level');
              setActiveWorldEnvId(null);
              setLabCatalogReturnTick((t) => t + 1);
            },
          },
          {
            id: 'vw-3d',
            label: 'Chế độ 3D tương tác',
            active: worldRenderMode === '3d',
            onClick: () => setWorldRenderMode('3d'),
          },
          {
            id: 'vw-2d',
            label: 'Chế độ 2D nhẹ',
            active: worldRenderMode === '2d',
            onClick: () => setWorldRenderMode('2d'),
          },
        ],
      };
    }

    if (route === 'games') {
      return {
        contextualLabel: 'Bộ lọc Trò chơi',
        contextualItems: [
          {
            id: 'g-all',
            label: 'Tất cả 40 trò chơi',
            active: gameCategoryFilter === 'all' && !gameLevelOnly,
            onClick: () => {
              setGameCategoryFilter('all');
              setGameLevelOnly(false);
            },
          },
          {
            id: 'g-vocab',
            label: 'Từ vựng',
            active: gameCategoryFilter === 'vocabulary',
            onClick: () => setGameCategoryFilter('vocabulary'),
          },
          {
            id: 'g-speaking',
            label: 'Luyện nói',
            active: gameCategoryFilter === 'speaking',
            onClick: () => setGameCategoryFilter('speaking'),
          },
          {
            id: 'g-story',
            label: 'Kể chuyện',
            active: gameCategoryFilter === 'story',
            onClick: () => setGameCategoryFilter('story'),
          },
          {
            id: 'g-grammar',
            label: 'Ngữ pháp',
            active: gameCategoryFilter === 'grammar',
            onClick: () => setGameCategoryFilter('grammar'),
          },
          {
            id: 'g-classroom',
            label: 'Tương tác lớp học',
            active: gameCategoryFilter === 'classroom',
            onClick: () => setGameCategoryFilter('classroom'),
          },
          {
            id: 'g-exam',
            label: 'Luyện thi',
            active: gameCategoryFilter === 'exam-prep',
            onClick: () => setGameCategoryFilter('exam-prep'),
          },
          {
            id: 'g-level-only',
            label: `Chỉ ${levelMeta.shortName}`,
            active: gameLevelOnly,
            highlight: gameLevelOnly,
            onClick: () => setGameLevelOnly((v) => !v),
          },
        ],
      };
    }

    if (route === 'exam-prep') {
      return {
        contextualLabel: 'Phần luyện thi',
        contextualItems: [
          {
            id: 'ex-mock',
            label: 'Cambridge Mock Test',
            active: examTab === 'mock-test',
            onClick: () => setExamTab('mock-test'),
          },
          {
            id: 'ex-bank',
            label: 'Ngân hàng câu hỏi',
            active: examTab === 'bank',
            onClick: () => setExamTab('bank'),
          },
          {
            id: 'ex-gen',
            label: 'Tạo & Trộn đề',
            active: examTab === 'generator',
            onClick: () => setExamTab('generator'),
          },
          {
            id: 'ex-val',
            label: 'Kiểm định học liệu',
            active: examTab === 'validator',
            onClick: () => setExamTab('validator'),
          },
        ],
      };
    }

    if (route === 'teacher-tools') {
      return {
        contextualLabel: 'Nhóm công cụ GV',
        contextualItems: [
          {
            id: 'tt-all',
            label: 'Tổng quan (5 nhóm)',
            active: teacherSection === 'overview' && teacherGroupFilter === 'all',
            onClick: () => {
              if (!canNavigateAway()) return;
              setTeacherSection('overview');
              setTeacherGroupFilter('all');
            },
          },
          {
            id: 'tt-authoring',
            label: 'Soạn & Học liệu',
            active:
              teacherSection === 'editor' ||
              teacherSection === 'assets' ||
              (teacherSection === 'overview' && teacherGroupFilter === 'authoring'),
            onClick: () => {
              if (!canNavigateAway()) return;
              setTeacherSection('overview');
              setTeacherGroupFilter('authoring');
            },
          },
          {
            id: 'tt-presentation',
            label: 'Trình chiếu thông minh',
            active:
              teacherSection === 'present' ||
              teacherSection === 'smart-camera' ||
              teacherSection === 'live-camera' ||
              (teacherSection === 'overview' && teacherGroupFilter === 'presentation'),
            onClick: () => {
              if (!canNavigateAway()) return;
              setTeacherSection('overview');
              setTeacherGroupFilter('presentation');
            },
          },
          {
            id: 'tt-assessment',
            label: 'Kiểm tra & Luyện thi',
            active: teacherSection === 'overview' && teacherGroupFilter === 'assessment',
            onClick: () => {
              if (!canNavigateAway()) return;
              setTeacherSection('overview');
              setTeacherGroupFilter('assessment');
            },
          },
          {
            id: 'tt-scorm',
            label: 'SCORM & LMS',
            highlight: true,
            active:
              teacherSection === 'scorm' ||
              (teacherSection === 'overview' && teacherGroupFilter === 'scorm-lms'),
            onClick: () => {
              if (!canNavigateAway()) return;
              setTeacherSection('overview');
              setTeacherGroupFilter('scorm-lms');
            },
          },
          {
            id: 'tt-data',
            label: 'Quản lý dữ liệu',
            active: teacherSection === 'overview' && teacherGroupFilter === 'data',
            onClick: () => {
              if (!canNavigateAway()) return;
              setTeacherSection('overview');
              setTeacherGroupFilter('data');
            },
          },
        ],
      };
    }

    if (route === 'classroom') {
      return {
        contextualLabel: 'Quản lý lớp & Báo cáo',
        contextualItems: [
          {
            id: 'cl-roster',
            label: 'Danh sách lớp',
            active: classroomTab === 'roster',
            onClick: () => setClassroomTab('roster'),
          },
          {
            id: 'cl-assign',
            label: 'Giao bài học',
            active: classroomTab === 'assignments',
            onClick: () => setClassroomTab('assignments'),
          },
          {
            id: 'cl-assess',
            label: 'Chấm Speaking Rubric',
            active: classroomTab === 'assessment',
            onClick: () => setClassroomTab('assessment'),
          },
          {
            id: 'cl-rec',
            label: 'Bản ghi âm luyện nói',
            active: classroomTab === 'recordings',
            onClick: () => setClassroomTab('recordings'),
          },
          {
            id: 'cl-cam',
            label: 'Smart Camera chữa bài',
            active: classroomTab === 'smart-camera',
            onClick: () => setClassroomTab('smart-camera'),
          },
        ],
      };
    }

    return { contextualItems: [] };
  }, [
    route,
    levelMeta,
    activeSkill,
    handleSelectSkillTab,
    worldEnvScope,
    worldRenderMode,
    activeWorldEnvId,
    gameCategoryFilter,
    gameLevelOnly,
    examTab,
    teacherSection,
    teacherGroupFilter,
    classroomTab,
    canNavigateAway,
  ]);

  // Build Breadcrumbs dynamically
  const breadcrumbs = useMemo<BreadcrumbSegment[]>(() => {
    const items: BreadcrumbSegment[] = [
      {
        label: 'Trang chủ',
        onClick: route === 'home' ? undefined : () => handleNavigateRoute('home'),
      },
      {
        label: `${levelMeta.shortName} – ${levelMeta.cefr}`,
      },
    ];

    if (route !== 'home') {
      items.push({
        label: ROUTE_LABELS[route],
        onClick:
          activeUnit || activeYLELesson || activeSpeakingSet || teacherSection !== 'overview'
            ? () => handleNavigateRoute(route)
            : undefined,
      });
    }

    if (route === 'learning') {
      if (activeUnit) {
        items.push({ label: `${activeUnit.code}: ${activeUnit.title}` });
      } else if (activeYLELesson) {
        items.push({ label: `${activeYLELesson.code}: ${activeYLELesson.title}` });
      } else if (activeSpeakingSet) {
        items.push({ label: `${activeSpeakingSet.code}: ${activeSpeakingSet.title}` });
      } else if (learningSubView === 'speaking') {
        items.push({ label: 'Thư viện Speaking' });
      } else {
        items.push({ label: '30 Chủ đề Cambridge' });
      }
    }

    if (route === 'teacher-tools' && teacherSection !== 'overview') {
      const sectionLabels: Record<Exclude<TeacherToolSection, 'overview'>, string> = {
        editor: 'Soạn & Chỉnh sửa bài',
        assets: 'Hình ảnh & Âm thanh',
        present: 'Presentation Studio',
        'smart-camera': 'Smart Camera',
        'live-camera': 'Live Camera',
        scorm: 'SCORM 1.2 / 2004 & LMS',
        guide: 'Hướng dẫn sử dụng',
      };
      items.push({ label: sectionLabels[teacherSection] });
    }

    return items;
  }, [
    route,
    levelMeta,
    activeUnit,
    activeYLELesson,
    activeSpeakingSet,
    learningSubView,
    teacherSection,
    handleNavigateRoute,
  ]);

  // --- EARLY FULLSCREEN ROUTES (all hooks already called above!) ---
  if (remoteMode) {
    return (
      <MobileRemoteView
        initialRoomCode={remoteInitialRoom}
        initialLaptopTest={remoteLaptopTest}
        customSignalingUrl={settings.customSignalingUrl}
        onExit={() => {
          setRemoteMode(false);
          setRemoteLaptopTest(false);
          if (window.location.search.includes('remote') || window.location.pathname.endsWith('/remote')) {
            window.history.replaceState({}, '', '/');
          }
        }}
      />
    );
  }

  if (presentingState) {
    return (
      <Suspense fallback={<SuspenseFallback />}>
        <PresentationStudio
          lessons={allLessons}
          initialLesson={presentingState.lesson}
          initialStage={presentingState.stage}
          customSignalingUrl={settings.customSignalingUrl}
          onExit={() => setPresentingState(null)}
        />
      </Suspense>
    );
  }

  const speakingTotalForLevel = isYLE
    ? yleLessonsForLevel.length
    : higherSpeakingSetsForLevel.length + yleLessonsForLevel.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* ==================== UNIFIED APP HEADER & CONTEXTUAL NAVIGATION ==================== */}
      <AppHeader
        route={route}
        level={level}
        role={settings.role}
        theme={theme}
        isOnline={pwa.isOnline}
        collapsed={headerCollapsed}
        onToggleCollapse={() => setHeaderCollapsed((v) => !v)}
        onNavigateRoute={handleNavigateRoute}
        onSelectLevel={(lv) => {
          setLevel(lv);
        }}
        onResetDefaultPET={resetToDefaultPET}
        onSelectRole={(r) => void updateSettings({ role: r })}
        onToggleTheme={toggleTheme}
        onOpenOfflineModal={() => {
          setPwaModalTab('install');
          setPwaModalOpen(true);
        }}
        contextualLabel={contextualLabel}
        contextualItems={contextualItems}
        breadcrumbs={breadcrumbs}
      />

      {/* ==================== MAIN CONTENT WORKSPACE ==================== */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 sm:px-5 py-6 min-w-0">
        {/* ==================== ROUTE: HOME ==================== */}
        {route === 'home' && (
          <div className="space-y-8">
            {/* Editorial Cambridge Hero */}
            <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-[#162C53] text-white shadow-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <p className="text-[15px] font-bold text-amber-300">
                      Cambridge English Learning &amp; Practice · Vai trò: {ROLE_LABELS[settings.role]}
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.15]">
                      {levelMeta.fullName}
                    </h1>
                    <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                      {levelMeta.learningGoalVi}
                    </p>
                    <p className="text-[15px] text-indigo-200 font-medium">
                      {levelMeta.cefr} · {levelMeta.durationRange} · {levelMeta.examOverviewVi}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setLearningSubView('units');
                        handleNavigateRoute('learning');
                      }}
                      className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] bg-amber-400 px-5 text-[15px] font-extrabold text-slate-950 hover:bg-amber-300 transition shadow-sm whitespace-nowrap"
                    >
                      <BookOpen className="h-5 w-5 shrink-0" /> Học Chủ đề {levelMeta.shortName} ({unitsForLevel.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLearningSubView('speaking');
                        setRoute('learning');
                      }}
                      className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] bg-white/15 border border-white/25 px-5 text-[15px] font-bold text-white hover:bg-white/25 transition whitespace-nowrap"
                    >
                      <Mic className="h-5 w-5 shrink-0" /> Luyện Speaking ({speakingTotalForLevel} bộ)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigateRoute('virtual-world')}
                      className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] bg-white/10 border border-white/20 px-4 text-[15px] font-bold text-white hover:bg-white/20 transition whitespace-nowrap"
                    >
                      <Box className="h-[18px] w-[18px] shrink-0" /> Lab 2D/3D
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNavigateRoute('exam-prep')}
                      className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] bg-white/10 border border-white/20 px-4 text-[15px] font-bold text-white hover:bg-white/20 transition whitespace-nowrap"
                    >
                      <ClipboardCheck className="h-[18px] w-[18px] shrink-0" /> Thi thử {levelMeta.shortName}
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[340px]">
                  <img
                    src={levelMeta.heroImage}
                    alt={levelMeta.fullName}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#162C53]/85 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#162C53] lg:via-[#162C53]/20 lg:to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-slate-950/80 px-4 py-3 text-[14px] text-slate-100 border border-white/15">
                    <span className="font-bold text-amber-300">Lưu ý thang điểm: </span>
                    {levelMeta.scoringNoteVi}
                  </div>
                </div>
              </div>
            </section>

            {/* Resume recent lesson */}
            {progress.recentLessonId && progress.recentLessonTitle && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/30 px-5 py-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-indigo-600 text-white shrink-0">
                    <Play className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
                      Tiếp tục bài học gần nhất · {LEVEL_META[progress.recentLevel].shortName} – {LEVEL_META[progress.recentLevel].cefr}
                    </p>
                    <p className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                      {progress.recentLessonTitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResumeRecent}
                  className="inline-flex items-center gap-1.5 min-h-[42px] rounded-[10px] bg-indigo-600 px-4 text-[15px] font-bold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
                >
                  Tiếp tục học <ArrowRight className="h-[18px] w-[18px]" />
                </button>
              </div>
            )}

            {/* 4 Key System Metrics */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => {
                  setLearningSubView('units');
                  handleNavigateRoute('learning');
                }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-indigo-400 transition shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <BookOpen className="h-6 w-6 text-indigo-600" />
                  <span className="text-sm font-semibold text-slate-500">
                    {CAMBRIDGE_THEMATIC_UNITS.length} đơn vị · 7 cấp độ
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  30 Chủ đề
                </p>
                <p className="text-[15px] text-slate-600 dark:text-slate-400">
                  {levelMeta.hasUseOfEnglish ? 'Đủ kỹ năng + Use of English' : 'Đủ 4 kỹ năng'} · Đã xong {progress.completedLessonIds.length}
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setLearningSubView('speaking');
                  setRoute('learning');
                }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-indigo-400 transition shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <Mic className="h-6 w-6 text-orange-600" />
                  <span className="text-sm font-semibold text-slate-500">144 YLE + 168 KET–CAE</span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {allLessons.length + CAMBRIDGE_SPEAKING_SETS.length} Bộ Speaking
                </p>
                <p className="text-[15px] text-slate-600 dark:text-slate-400">
                  Đúng số Part Cambridge ({levelMeta.shortName}: {levelMeta.speakingPartsCount} Parts)
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleNavigateRoute('virtual-world')}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-indigo-400 transition shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <Box className="h-6 w-6 text-teal-600" />
                  <span className="text-sm font-semibold text-slate-500">
                    {progress.completedWorldEnvIds.length}/{VIRTUAL_WORLD_ENVS.length} đã khám phá
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  30 Môi trường 2D/3D
                </p>
                <p className="text-[15px] text-slate-600 dark:text-slate-400">
                  Nhân vật 3D có cử động, tương tác vật thể &amp; hội thoại thực tế
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleNavigateRoute('games')}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-indigo-400 transition shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <Gamepad2 className="h-6 w-6 text-rose-600" />
                  <span className="text-sm font-semibold text-slate-500">
                    {progress.completedGameIds.length}/{GAMES_CATALOG.length} đã chơi
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  40 Trò chơi &amp; Thi thử
                </p>
                <p className="text-[15px] text-slate-600 dark:text-slate-400">
                  Trò chơi lớp học, Ngân hàng đề, SCORM &amp; Xuất Word/PDF
                </p>
              </button>
            </section>

            {/* Featured Thematic Units for Current Level */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    Chủ đề nổi bật – {levelMeta.fullName}
                  </h2>
                  <p className="text-[15px] text-slate-600 dark:text-slate-400">
                    Chọn nhanh bài học để luyện Từ vựng, Ngữ pháp, Nghe – Nói – Đọc – Viết
                    {levelMeta.hasUseOfEnglish ? ' và Use of English' : ''}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLearningSubView('units');
                    handleNavigateRoute('learning');
                  }}
                  className="inline-flex items-center gap-1.5 text-[15px] font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap"
                >
                  Xem tất cả chủ đề ({unitsForLevel.length}) <ArrowRight className="h-[18px] w-[18px]" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {getThematicUnitsByLevel(level)
                  .slice(0, 6)
                  .map((unit: CambridgeThematicUnit) => (
                    <LessonCard
                      key={unit.id}
                      id={unit.id}
                      code={unit.code}
                      title={unit.title}
                      subtitle={unit.titleVi}
                      gradeLabel={`${levelMeta.shortName} – ${levelMeta.cefr}`}
                      unitLabel={`Chủ đề ${unit.topicIndex}`}
                      skillLabel={levelMeta.hasUseOfEnglish ? '4 kỹ năng + UoE' : '4 kỹ năng'}
                      durationMinutes={unit.durationMinutes}
                      imageUrl={unit.heroImage}
                      isCompleted={progress.completedLessonIds.includes(unit.id)}
                      isFavorite={progress.favoriteLessonIds.includes(unit.id)}
                      onOpen={() => openUnit(unit)}
                      onToggleFavorite={() => toggleLessonFavorite(unit.id)}
                    />
                  ))}
              </div>
            </section>

            {/* 7-Level Cambridge Roadmap Strip */}
            <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xs">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Lộ trình 7 cấp độ Cambridge English (Pre A1 – C1)
                </h2>
                <p className="text-[15px] text-slate-600 dark:text-slate-400">
                  Bấm trực tiếp vào bất kỳ cấp độ nào để chuyển toàn bộ học liệu, trò chơi, Lab 2D/3D và luyện thi sang cấp độ tương ứng.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
                {CAMBRIDGE_LEVELS_ORDER.map((lv) => {
                  const m = LEVEL_META[lv];
                  const active = lv === level;
                  return (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setLevel(lv)}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 hover:border-indigo-300'
                      }`}
                    >
                      <span className="text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                        {m.cefr}
                      </span>
                      <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                        {m.shortName}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                        Speaking {m.speakingPartsCount} Parts
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ==================== ROUTE: LEARNING ==================== */}
        {route === 'learning' && (
          <div className="space-y-6">
            {activeUnit ? (
              <Suspense fallback={<SuspenseFallback />}>
                <CambridgeLearningWorkspace
                  unit={activeUnit}
                  role={settings.role}
                  initialTab={activeSkill}
                  ttsAccent={settings.ttsAccent}
                  ttsRate={settings.ttsRate}
                  onBack={() => setActiveUnit(null)}
                  onOpenVirtualWorld={(envId) => {
                    handleNavigateRoute('virtual-world');
                    if (envId) setActiveWorldEnvId(envId);
                  }}
                />
              </Suspense>
            ) : activeYLELesson ? (
              <LessonWorkspace
                lesson={activeYLELesson}
                role={settings.role}
                onBack={() => setActiveYLELesson(null)}
                onOpenPresentation={(l, st) => openPresentation(l, st)}
                onDuplicateToEditor={
                  settings.role === 'teacher' ? (l) => openEditorForLesson(l) : undefined
                }
              />
            ) : activeSpeakingSet ? (
              <SpeakingSetPlayer
                speakingSet={activeSpeakingSet}
                ttsAccent={settings.ttsAccent}
                ttsRate={settings.ttsRate}
                onBack={() => setActiveSpeakingSet(null)}
              />
            ) : (
              <>
                {/* Learning Hub Header & Sub-view Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
                  <div>
                    <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {levelMeta.cefr} · {levelMeta.durationRange}
                    </p>
                    <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      Trung tâm Học tập – {levelMeta.fullName}
                    </h1>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setLearningSubView('units')}
                      className={`inline-flex items-center gap-2 min-h-[42px] rounded-[10px] px-4 text-[15px] font-extrabold whitespace-nowrap transition ${
                        learningSubView === 'units'
                          ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      <Layers className="h-[18px] w-[18px]" /> Chủ đề Cambridge ({unitsForLevel.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setLearningSubView('speaking')}
                      className={`inline-flex items-center gap-2 min-h-[42px] rounded-[10px] px-4 text-[15px] font-extrabold whitespace-nowrap transition ${
                        learningSubView === 'speaking'
                          ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      <Mic className="h-[18px] w-[18px]" /> Thư viện Speaking ({speakingTotalForLevel})
                    </button>
                  </div>
                </div>

                {/* Search & Topic / Part Filters */}
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm theo mã bài, tên chủ đề, kỹ năng..."
                      className="w-full min-h-[42px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 text-[15px] text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  {learningSubView === 'units' ? (
                    <select
                      value={topicFilter}
                      onChange={(e) => setTopicFilter(e.target.value)}
                      className="min-h-[42px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-[15px] font-semibold text-slate-800 dark:text-slate-100"
                    >
                      <option value="all">Tất cả 30 chủ đề</option>
                      {CAMBRIDGE_30_TOPICS.map((t) => (
                        <option key={t.index} value={t.topicEn}>
                          {t.index}. {t.topicEn} ({t.topicVi})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSpeakingPartFilter('all')}
                        className={`min-h-[40px] rounded-[10px] px-3.5 text-[15px] font-bold whitespace-nowrap ${
                          speakingPartFilter === 'all'
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        Tất cả Parts
                      </button>
                      {([1, 2, 3, 4] as CambridgePart[])
                        .filter((p) => p <= levelMeta.speakingPartsCount)
                        .map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setSpeakingPartFilter(p)}
                            className={`min-h-[40px] rounded-[10px] px-3.5 text-[15px] font-bold whitespace-nowrap ${
                              speakingPartFilter === p
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            Part {p}
                          </button>
                        ))}
                    </div>
                  )}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="inline-flex items-center gap-1.5 min-h-[40px] rounded-[10px] bg-slate-100 dark:bg-slate-800 px-3.5 text-[15px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 whitespace-nowrap"
                    >
                      <X className="h-[18px] w-[18px]" /> Xóa lọc
                    </button>
                  )}
                </div>

                {/* Sub-view A: Thematic Units */}
                {learningSubView === 'units' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {unitsForLevel.map((unit: CambridgeThematicUnit) => (
                      <LessonCard
                        key={unit.id}
                        id={unit.id}
                        code={unit.code}
                        title={unit.title}
                        subtitle={unit.titleVi}
                        gradeLabel={`${levelMeta.shortName} – ${levelMeta.cefr}`}
                        unitLabel={`Chủ đề ${unit.topicIndex}`}
                        skillLabel={levelMeta.hasUseOfEnglish ? '4 kỹ năng + UoE' : '4 kỹ năng'}
                        durationMinutes={unit.durationMinutes}
                        imageUrl={unit.heroImage}
                        isCompleted={progress.completedLessonIds.includes(unit.id)}
                        isFavorite={progress.favoriteLessonIds.includes(unit.id)}
                        onOpen={() => openUnit(unit)}
                        onToggleFavorite={() => toggleLessonFavorite(unit.id)}
                      />
                    ))}
                  </div>
                )}

                {/* Sub-view B: Cambridge Speaking Library */}
                {learningSubView === 'speaking' && (
                  <div className="space-y-6">
                    {!isYLE && higherSpeakingSetsForLevel.length > 0 && (
                      <div className="space-y-3">
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                          Bộ đề Luyện nói {levelMeta.fullName} ({higherSpeakingSetsForLevel.length} bộ ·{' '}
                          {levelMeta.speakingPartsCount} Parts chuẩn Cambridge)
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                          {higherSpeakingSetsForLevel.map((sp) => (
                            <LessonCard
                              key={sp.id}
                              id={sp.id}
                              code={sp.code}
                              title={sp.title}
                              subtitle={`${sp.partName} · ${sp.titleVi}`}
                              gradeLabel={`${levelMeta.shortName} – ${levelMeta.cefr}`}
                              unitLabel={`Part ${sp.part}`}
                              skillLabel="Speaking"
                              durationMinutes={sp.durationMinutes}
                              imageUrl={sp.heroImage}
                              isCompleted={progress.completedLessonIds.includes(sp.id)}
                              isFavorite={progress.favoriteLessonIds.includes(sp.id)}
                              onOpen={() => {
                                setActiveSpeakingSet(sp);
                                markLessonVisited(sp.id, `${sp.code}: ${sp.title}`, sp.cambridgeLevel);
                              }}
                              onToggleFavorite={() => toggleLessonFavorite(sp.id)}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {yleLessonsForLevel.length > 0 && (
                      <div className="space-y-3">
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                          {isYLE
                            ? `Bài giảng Luyện nói ${levelMeta.fullName} (${yleLessonsForLevel.length} bài · 8 bước dạy chuẩn lớp học)`
                            : `Bài giảng ${levelMeta.shortName} giáo viên tự tạo (${yleLessonsForLevel.length} bài)`}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                          {yleLessonsForLevel.map((lesson) => (
                            <LessonCard
                              key={lesson.id}
                              id={lesson.id}
                              code={lesson.code}
                              title={lesson.title}
                              subtitle={lesson.titleVi}
                              gradeLabel={`${levelMeta.shortName} – ${levelMeta.cefr}`}
                              unitLabel={`Part ${lesson.part}`}
                              skillLabel={lesson.isCustom ? 'Bài giáo viên tạo' : 'Speaking 8 bước'}
                              durationMinutes={lesson.durationMinutes}
                              imageUrl={lesson.illustration.heroImageUrl || lesson.illustration.customImageUrl}
                              illustrationSpec={lesson.illustration}
                              isCompleted={progress.completedLessonIds.includes(lesson.id)}
                              isFavorite={progress.favoriteLessonIds.includes(lesson.id)}
                              canEdit={settings.role === 'teacher'}
                              onOpen={() => openYLELesson(lesson)}
                              onPresent={() => openPresentation(lesson, 'speaking')}
                              onEdit={
                                settings.role === 'teacher'
                                  ? () => openEditorForLesson(lesson)
                                  : undefined
                              }
                              onToggleFavorite={() => toggleLessonFavorite(lesson.id)}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ==================== ROUTE: LAB 2D/3D (VIRTUAL WORLD) ==================== */}
        {route === 'virtual-world' && (
          <Suspense fallback={<SuspenseFallback />}>
            <VirtualWorldStudio
              initialEnvId={activeWorldEnvId}
              ttsAccent={settings.ttsAccent}
              ttsRate={settings.ttsRate}
              externalEnvScope={worldEnvScope}
              externalRenderMode={worldRenderMode}
              catalogReturnTick={labCatalogReturnTick}
              onRenderModeChange={setWorldRenderMode}
              onActiveEnvChange={setActiveWorldEnvId}
            />
          </Suspense>
        )}

        {/* ==================== ROUTE: 40 GAMES ==================== */}
        {route === 'games' && (
          <Suspense fallback={<SuspenseFallback />}>
            <GamesHub
              allLessons={allLessons}
              externalCategoryFilter={gameCategoryFilter}
              externalLevelOnly={gameLevelOnly}
            />
          </Suspense>
        )}

        {/* ==================== ROUTE: EXAM PREP / ASSESSMENT CENTER ==================== */}
        {route === 'exam-prep' && (
          <Suspense fallback={<SuspenseFallback />}>
            <AssessmentCenter
              allCambridgeLessons={allLessons}
              externalTab={examTab}
              onTabChange={setExamTab}
              onOpenLessonEditor={(l) => openEditorForLesson(l)}
            />
          </Suspense>
        )}

        {/* ==================== ROUTE: TEACHER TOOLS HUB (5 ORGANIZED GROUPS + SCORM/LMS) ==================== */}
        {route === 'teacher-tools' && (
          <Suspense fallback={<SuspenseFallback />}>
            <TeacherToolsHub
              allLessons={allLessons}
              initialSection={teacherSection}
              activeGroupFilter={teacherGroupFilter}
              editorTargetLesson={editorTargetLesson}
              ttsAccent={settings.ttsAccent}
              ttsRate={settings.ttsRate}
              onChangeSection={(nextSection) => {
                if (nextSection !== teacherSection && !canNavigateAway()) return;
                setTeacherSection(nextSection);
              }}
              onSelectEditorLesson={setEditorTargetLesson}
              onLessonsChanged={loadLocalDatabase}
              onPreviewLesson={(l) => openYLELesson(l)}
              onPresentLesson={(l, st) => openPresentation(l, st)}
              onOpenRemote={(laptopTest) => {
                setRemoteLaptopTest(laptopTest);
                setRemoteInitialRoom(laptopTest ? 'LOCAL-TEST' : '');
                setRemoteMode(true);
              }}
              onOpenExamTab={(tab) => {
                setExamTab(tab);
                setRoute('exam-prep');
              }}
              onOpenClassroomGrading={() => {
                setClassroomTab('assessment');
                setRoute('classroom');
              }}
              onOpenPwaModal={(tab) => {
                setPwaModalTab(tab);
                setPwaModalOpen(true);
              }}
            />
          </Suspense>
        )}

        {/* ==================== ROUTE: CLASSROOM MANAGER ==================== */}
        {route === 'classroom' && (
          <Suspense fallback={<SuspenseFallback />}>
            <ClassroomManager
              role={settings.role}
              allLessons={allLessons}
              externalTab={classroomTab}
              onTabChange={setClassroomTab}
              onOpenLesson={(l) => openYLELesson(l)}
            />
          </Suspense>
        )}

        {/* ==================== ROUTE: SETTINGS ==================== */}
        {route === 'settings' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-1">
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Cài đặt Hệ thống ENGLISH SMART
              </h1>
              <p className="text-[15px] text-slate-600 dark:text-slate-400">
                Tùy chỉnh giọng đọc Cambridge, chất lượng đồ họa 3D, chế độ Offline và sao lưu dữ liệu cục bộ.
              </p>
            </div>

            {settingsNotice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[15px] font-bold text-emerald-900">
                {settingsNotice}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Speech & Audio Settings */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Volume2 className="h-5 w-5 text-indigo-600" /> Giọng đọc tiếng Anh (Web Speech API)
                </h2>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-500">Giọng ưu tiên</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['en-GB', 'en-US'] as const).map((acc) => (
                      <button
                        key={acc}
                        type="button"
                        onClick={() => void updateSettings({ ttsAccent: acc })}
                        className={`min-h-[42px] rounded-[10px] border px-3 text-[15px] font-bold ${
                          settings.ttsAccent === acc
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {acc === 'en-GB' ? 'Anh – Anh (UK)' : 'Anh – Mỹ (US)'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[15px] font-bold text-slate-600 dark:text-slate-300">
                    <span>Tốc độ đọc mẫu</span>
                    <span className="tabular-nums">{settings.ttsRate.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.25}
                    step={0.05}
                    value={settings.ttsRate}
                    onChange={(e) => void updateSettings({ ttsRate: Number(e.target.value) })}
                    className="w-full accent-indigo-600"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        'Welcome to English Smart Cambridge Practice. Let us practise speaking with confidence.',
                        { lang: settings.ttsAccent, rate: settings.ttsRate },
                      )
                    }
                    className="inline-flex items-center gap-1.5 min-h-[40px] rounded-[10px] bg-slate-100 dark:bg-slate-800 px-3.5 text-[15px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                  >
                    <Volume2 className="h-[18px] w-[18px]" /> Nghe thử giọng đọc
                  </button>
                </div>
              </div>

              {/* 3D Graphics Quality & Default Level */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-teal-600" /> Đồ họa 3D &amp; Cấp độ mặc định
                </h2>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-500">
                    Chất lượng hình ảnh 3D (Lab 2D/3D)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        ['auto', 'Tự động'],
                        ['low', 'Nhẹ'],
                        ['standard', 'Chuẩn'],
                        ['high', 'Cao'],
                      ] as const
                    ).map(([q, label]) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => {
                          setGraphicsQuality(q);
                          void updateSettings({ graphicsQuality: q });
                        }}
                        className={`min-h-[40px] rounded-[10px] border px-2 text-[15px] font-bold ${
                          graphicsQuality === q
                            ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <p className="text-[15px] text-slate-600 dark:text-slate-400">
                    Cấp độ đang chọn: <strong>{levelMeta.fullName}</strong>. Mặc định khi mở ứng dụng lần đầu là{' '}
                    <strong>PET – B1</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      resetToDefaultPET();
                      setSettingsNotice('Đã khôi phục cấp độ mặc định về B1 Preliminary for Schools (PET – B1).');
                    }}
                    className="inline-flex items-center gap-2 min-h-[42px] rounded-[10px] bg-indigo-600 px-4 text-[15px] font-bold text-white hover:bg-indigo-700"
                  >
                    <RotateCcw className="h-[18px] w-[18px]" /> Khôi phục mặc định PET – B1
                  </button>
                </div>
              </div>

              {/* Offline PWA & Backup */}
              <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Database className="h-5 w-5 text-emerald-600" /> Cài đặt Offline, Kết nối &amp; Sao lưu dữ liệu cục bộ
                </h2>
                <p className="text-[15px] text-slate-600 dark:text-slate-300">
                  Mọi bài giảng giáo viên tự tạo ({customLessons.length} bài), danh sách lớp, học sinh, bản ghi âm và kết quả đánh giá đều được bảo toàn an toàn trong IndexedDB ({storageReady ? `${lessonStats.total} bài đã nạp` : 'đang nạp...'}).
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPwaModalTab('install');
                      setPwaModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] bg-emerald-700 px-4 text-[15px] font-bold text-white hover:bg-emerald-800 whitespace-nowrap"
                  >
                    <Download className="h-[18px] w-[18px]" /> Cài ứng dụng dùng Offline
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPwaModalTab('connection');
                      setPwaModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] border border-slate-200 dark:border-slate-700 px-4 text-[15px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 whitespace-nowrap"
                  >
                    <Smartphone className="h-[18px] w-[18px]" /> Kết nối tùy chọn (WebRTC / Signaling)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPwaModalTab('backup');
                      setPwaModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] border border-slate-200 dark:border-slate-700 px-4 text-[15px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 whitespace-nowrap"
                  >
                    <Database className="h-[18px] w-[18px]" /> Sao lưu &amp; Khôi phục JSON
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ==================== MANDATORY FOOTER ==================== */}
      <footer className="mt-10 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="space-y-1">
            <p className="text-[15px] font-extrabold text-[#162C53] dark:text-white">
              Copyright © 2026 – Phát triển bởi Thầy Hồ Nguyễn Đa Thiện
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              ENGLISH SMART – CAMBRIDGE ENGLISH LEARNING &amp; PRACTICE · https://english-smart.vercel.app/
            </p>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
            Học liệu luyện tập &amp; mô phỏng phục vụ dạy và học tiếng Anh theo định hướng Cambridge English; không phải sản phẩm thi chính thức của Cambridge Assessment English.
          </p>
        </div>
      </footer>

      {/* Offline / Connection / Backup Modal */}
      {pwaModalOpen && (
        <PWAInstallModal
          initialTab={pwaModalTab}
          isInstallable={pwa.isInstallable}
          isInstalled={pwa.isInstalled}
          isOnline={pwa.isOnline}
          platform={pwa.platform}
          updateAvailable={pwa.updateAvailable}
          onInstall={pwa.install}
          onApplyUpdate={pwa.applyUpdate}
          onDataRestored={loadLocalDatabase}
          onSignalingUrlSaved={(url) => void updateSettings({ customSignalingUrl: url })}
          onClose={() => setPwaModalOpen(false)}
        />
      )}
    </div>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <CambridgeProvider>
        <CambridgeAppShell />
      </CambridgeProvider>
    </ErrorBoundary>
  );
}

export default App;
