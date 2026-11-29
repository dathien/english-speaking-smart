import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Box,
  ClipboardCheck,
  Database,
  Download,
  Edit3,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Home,
  Images,
  Layers,
  Menu,
  Mic,
  Moon,
  Play,
  Presentation,
  RotateCcw,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sun,
  Users,
  Volume2,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AppSettings,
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
import { filterAssets } from './data/assetManager';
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
import { GAMES_CATALOG } from './components/games/GameDatasets';
import { getLessonStats, mergeLessonsWithCustom } from './data/lessonIndex';
import { DEFAULT_SETTINGS, db, ensureInitialLocalData } from './engines/StorageEngine';
import { CambridgeProvider, useCambridge } from './context/CambridgeContext';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LessonCard } from './components/LessonCard';
import { LessonWorkspace } from './components/LessonWorkspace';
import { MobileRemoteView } from './components/MobileRemoteView';
import { PWAInstallModal, type SettingsModalTab } from './components/PWAInstallModal';
import { SpeakingRecorder } from './components/SpeakingRecorder';
import { speakText } from './engines/SpeakingEngine';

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
const LessonEditor = lazy(() =>
  import('./components/LessonEditor').then((m) => ({
    default: m.LessonEditor,
  })),
);
const ClassroomManager = lazy(() =>
  import('./components/ClassroomManager').then((m) => ({
    default: m.ClassroomManager,
  })),
);
const UserGuide = lazy(() =>
  import('./components/UserGuide').then((m) => ({
    default: m.UserGuide,
  })),
);

const ROLE_LABELS: Record<UserRole, string> = {
  teacher: 'Giáo viên',
  student: 'Học sinh',
  parent: 'Phụ huynh',
};

const MAIN_NAV_ITEMS: Array<{
  id: MainRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'learning', label: 'Học tập', icon: BookOpen },
  { id: 'virtual-world', label: 'Thực hành 2D/3D', icon: Box },
  { id: 'games', label: 'Trò chơi', icon: Gamepad2 },
  { id: 'exam-prep', label: 'Luyện thi', icon: ClipboardCheck },
  { id: 'teacher-tools', label: 'Công cụ giáo viên', icon: Wrench },
  { id: 'classroom', label: 'Quản lý lớp học', icon: Users },
  { id: 'settings', label: 'Cài đặt', icon: SettingsIcon },
];

type LearningSubView = 'units' | 'speaking';
type TeacherToolTab = 'editor' | 'assets' | 'present' | 'remote' | 'guide';

const SuspenseFallback: React.FC = () => (
  <div className="flex min-h-[340px] items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
    <div className="text-center space-y-2">
      <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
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
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" /> Quay lại danh sách
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {speakingSet.code} · {levelMeta.shortName} ({levelMeta.cefr}) · {speakingSet.partName}
            </p>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {speakingSet.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{speakingSet.titleVi}</p>
          </div>
        </div>
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
          Chủ đề: {speakingSet.topicVi} · ~{speakingSet.durationMinutes} phút
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          {/* Visual prompt image */}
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
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold uppercase tracking-wide text-indigo-900 dark:text-indigo-300">
                    Kịch bản Giám khảo (Examiner Script)
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(speakingSet.examinerScript, { lang: ttsAccent, rate: ttsRate })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Nghe câu hỏi
                  </button>
                </div>
                <p className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  “{speakingSet.examinerScript}”
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-4 space-y-1.5">
                <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Nhiệm vụ thí sinh (Candidate Prompt · {speakingSet.partNameVi})
                </h4>
                <p className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  {speakingSet.candidatePrompt}
                </p>
              </div>

              {speakingSet.discussionPoints && speakingSet.discussionPoints.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Gợi ý thảo luận tương tác ({speakingSet.discussionPoints.length} ý)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {speakingSet.discussionPoints.map((pt: string, idx: number) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => speakText(pt, { lang: ttsAccent, rate: ttsRate })}
                        className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 hover:border-indigo-400"
                      >
                        <Volume2 className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {speakingSet.questions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Câu hỏi luyện tập &amp; mở rộng ({speakingSet.questions.length})
                  </h4>
                  <ul className="space-y-2">
                    {speakingSet.questions.map((q, idx) => (
                      <li
                        key={q.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {idx + 1}. {q.prompt}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakText(q.prompt, { lang: ttsAccent, rate: ttsRate })}
                            className="rounded-lg bg-slate-100 dark:bg-slate-700 p-1.5 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100"
                            title="Đọc câu hỏi"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>
                        {q.vietnameseHint && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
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
          {/* Useful Language & Model Response */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Cấu trúc ăn điểm ({levelMeta.cefr})
            </h3>
            <ul className="space-y-2">
              {speakingSet.usefulLanguage.map((phrase: string, idx: number) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  <span>{phrase}</span>
                  <button
                    type="button"
                    onClick={() => speakText(phrase, { lang: ttsAccent, rate: ttsRate })}
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800"
                    title="Nghe phát âm mẫu"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() => setShowSample((s) => !s)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2 text-sm font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100"
              >
                <Sparkles className="h-4 w-4" />
                {showSample ? 'Ẩn câu trả lời tham khảo' : 'Xem câu trả lời tham khảo'}
              </button>
              {showSample && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5 space-y-2">
                  <p className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                    {primaryModelAnswer}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakText(primaryModelAnswer, { lang: ttsAccent, rate: ttsRate })}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Nghe câu trả lời mẫu
                  </button>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                Tiêu chí đánh giá Cambridge Speaking
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {speakingSet.assessmentCriteria.map((c, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Live Recording */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Mic className="h-4 w-4 text-orange-600" /> Ghi âm luyện nói &amp; Lưu bài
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
  } = useCambridge();

  const pwa = usePWAInstall();

  // Remote query detection (runs safely before any render branch)
  const initialRemoteInfo = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const pathIsRemote = window.location.pathname.endsWith('/remote');
    const isRemote = pathIsRemote || params.get('remote') === '1' || params.has('room');
    return {
      isRemote,
      roomCode: params.get('room') || '',
      laptopTest: params.get('laptopTest') === '1',
    };
  }, []);

  // ALL React state hooks declared strictly at top level (zero hooks after early returns)
  const [remoteMode, setRemoteMode] = useState(initialRemoteInfo.isRemote);
  const [remoteInitialRoom, setRemoteInitialRoom] = useState(initialRemoteInfo.roomCode);
  const [remoteLaptopTest, setRemoteLaptopTest] = useState(initialRemoteInfo.laptopTest);

  const [route, setRoute] = useState<MainRoute>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [customLessons, setCustomLessons] = useState<Lesson[]>([]);
  const [storageReady, setStorageReady] = useState(false);

  // Learning route state
  const [learningSubView, setLearningSubView] = useState<LearningSubView>('units');
  const [activeUnit, setActiveUnit] = useState<CambridgeThematicUnit | null>(null);
  const [activeYLELesson, setActiveYLELesson] = useState<Lesson | null>(null);
  const [activeSpeakingSet, setActiveSpeakingSet] = useState<CambridgeSpeakingSet | null>(null);
  const [speakingPartFilter, setSpeakingPartFilter] = useState<CambridgePart | 'all'>('all');

  // Virtual World deep-link
  const [activeWorldEnvId, setActiveWorldEnvId] = useState<string | null>(null);

  // Presentation Studio overlay
  const [presentingState, setPresentingState] = useState<{
    lesson: Lesson;
    stage: LessonStage;
  } | null>(null);

  // Teacher Tools sub-tab + Editor target
  const [teacherTab, setTeacherTab] = useState<TeacherToolTab>('editor');
  const [editorTargetLesson, setEditorTargetLesson] = useState<Lesson | null>(null);
  const [assetSearch, setAssetSearch] = useState('');

  // Offline / Backup modal
  const [pwaModalOpen, setPwaModalOpen] = useState(false);
  const [pwaModalTab, setPwaModalTab] = useState<SettingsModalTab>('install');
  const [settingsNotice, setSettingsNotice] = useState('');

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

  // Reset active detail view if user switches Cambridge level so data stays synced to selected level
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

  // Filtered Cambridge 16:9 visual assets for Teacher Tools -> Asset Manager
  const filteredAssets = useMemo(
    () => filterAssets({ level, search: assetSearch }),
    [level, assetSearch],
  );

  // Skill bar click handler (Tier 3)
  const handleSelectSkillTab = useCallback(
    (tab: CambridgeSkillTab) => {
      setActiveSkill(tab);
      if (tab === 'practice') {
        setRoute('virtual-world');
        return;
      }
      if (tab === 'mock-test') {
        setRoute('exam-prep');
        return;
      }
      setRoute('learning');
      if (tab === 'speaking' && !activeUnit) {
        setLearningSubView('speaking');
      } else if (tab !== 'speaking' && !activeUnit) {
        setLearningSubView('units');
      }
    },
    [setActiveSkill, activeUnit],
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
    setTeacherTab('editor');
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
      {/* ==================== MANDATORY 3-TIER STICKY HEADER ==================== */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xs">
        {/* TIER 1: Brand + Main Navigation + 3-Role Switcher + Theme/Offline */}
        <div className="mx-auto max-w-[1440px] px-3 sm:px-5">
          <div className="flex h-16 items-center justify-between gap-3">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => {
                setRoute('home');
                setActiveUnit(null);
                setActiveYLELesson(null);
                setActiveSpeakingSet(null);
              }}
              className="flex items-center gap-2.5 text-left shrink-0 focus:outline-none"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#162C53] to-indigo-700 text-white shadow-sm">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div className="leading-tight">
                <span className="block text-base sm:text-lg font-extrabold tracking-tight text-[#162C53] dark:text-white">
                  ENGLISH SMART
                </span>
                <span className="block text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                  Cambridge English · Pre A1 → C1
                </span>
              </div>
            </button>

            {/* Desktop Main Nav (8 items) */}
            <nav className="hidden xl:flex items-center gap-1" aria-label="Điều hướng chính">
              {MAIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRoute(item.id);
                      if (item.id === 'learning') {
                        setActiveUnit(null);
                        setActiveYLELesson(null);
                        setActiveSpeakingSet(null);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold transition ${
                      active
                        ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: 3 Roles (NO Guest) + Offline PWA + Theme + Mobile Menu */}
            <div className="flex items-center gap-2 shrink-0">
              {/* 3-Role Switcher */}
              <div
                className="hidden md:inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5"
                role="group"
                aria-label="Chọn vai trò"
              >
                {(['teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => void updateSettings({ role: r })}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      settings.role === r
                        ? 'bg-white dark:bg-slate-700 text-[#162C53] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {ROLE_LABELS[r]}
                  </button>
                ))}
              </div>

              {/* Offline / PWA button */}
              <button
                type="button"
                onClick={() => {
                  setPwaModalTab('install');
                  setPwaModalOpen(true);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100"
                title="Cài ứng dụng dùng Offline"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">Cài ứng dụng dùng Offline</span>
                <span className="2xl:hidden">Offline</span>
              </button>

              {/* Dark/Light toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
                aria-label="Đổi giao diện sáng tối"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Mobile drawer toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="xl:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                aria-label="Mở menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu Drawer */}
          {mobileMenuOpen && (
            <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 py-3 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MAIN_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setRoute(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold ${
                        active
                          ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500">Vai trò:</span>
                  {(['teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => void updateSettings({ role: r })}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                        settings.role === r
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {ROLE_LABELS[r]}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPwaModalTab('install');
                    setPwaModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> Cài ứng dụng dùng Offline
                </button>
              </div>
            </div>
          )}
        </div>

        {/* TIER 2: Direct 7-Level Cambridge Selector Bar (No dropdown on desktop, scroll on mobile) */}
        <div className="border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/80">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-2 flex items-center justify-between gap-3 overflow-x-auto">
            <div
              className="flex items-center gap-1.5 shrink-0"
              role="tablist"
              aria-label="Chọn 7 cấp độ Cambridge"
            >
              <span className="hidden md:inline text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                Cấp độ Cambridge:
              </span>
              {CAMBRIDGE_LEVELS_ORDER.map((lv) => {
                const meta = LEVEL_META[lv];
                const isActive = level === lv;
                return (
                  <button
                    key={lv}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setLevel(lv)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-extrabold transition whitespace-nowrap ${
                      isActive
                        ? 'bg-[#162C53] text-white dark:bg-indigo-600 shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    <span>{meta.shortName}</span>
                    <span
                      className={`text-[11px] font-bold ${
                        isActive ? 'text-indigo-200' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {meta.cefr}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {level !== 'pet' && (
                <button
                  type="button"
                  onClick={resetToDefaultPET}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Khôi phục mặc định PET – B1
                </button>
              )}
              {!pwa.isOnline && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 dark:bg-amber-950 px-2.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-300 whitespace-nowrap">
                  <WifiOff className="h-3.5 w-3.5" /> Đang chạy Offline
                </span>
              )}
            </div>
          </div>
        </div>

        {/* TIER 3: Dynamic Skills Bar adapted to selected Cambridge Level */}
        <div className="border-t border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-950/90">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-1.5 flex items-center gap-1.5 overflow-x-auto">
            {levelMeta.skillTabs.map((skillTab) => {
              const isSelected =
                (skillTab.id === 'practice' && route === 'virtual-world') ||
                (skillTab.id === 'mock-test' && route === 'exam-prep') ||
                (route === 'learning' && activeSkill === skillTab.id);
              return (
                <button
                  key={skillTab.id}
                  type="button"
                  onClick={() => handleSelectSkillTab(skillTab.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold whitespace-nowrap transition ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : skillTab.id === 'use-of-english'
                        ? 'bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-300 hover:bg-violet-100'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {skillTab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT WORKSPACE ==================== */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 sm:px-5 py-6">
        {/* ==================== ROUTE: HOME ==================== */}
        {route === 'home' && (
          <div className="space-y-8">
            {/* Editorial Cambridge Hero */}
            <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-[#162C53] text-white shadow-lg">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                  <div className="space-y-3">
                    <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-amber-300">
                      Cambridge English Learning &amp; Practice · Vai trò: {ROLE_LABELS[settings.role]}
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.15]">
                      {levelMeta.fullName}
                    </h1>
                    <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
                      {levelMeta.learningGoalVi}
                    </p>
                    <p className="text-sm text-indigo-200 font-medium">
                      {levelMeta.cefr} · {levelMeta.durationRange} · {levelMeta.examOverviewVi}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setLearningSubView('units');
                        setRoute('learning');
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-base font-extrabold text-slate-950 hover:bg-amber-300 transition shadow-sm"
                    >
                      <BookOpen className="h-5 w-5" /> Học Chủ đề {levelMeta.shortName} ({unitsForLevel.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLearningSubView('speaking');
                        setRoute('learning');
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-5 py-3 text-base font-bold text-white hover:bg-white/25 transition"
                    >
                      <Mic className="h-5 w-5" /> Luyện Speaking ({speakingTotalForLevel} bộ)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoute('virtual-world')}
                      className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
                    >
                      <Box className="h-4 w-4" /> Thực hành 2D/3D
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoute('exam-prep')}
                      className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-3 text-sm font-bold text-white hover:bg-white/20 transition"
                    >
                      <ClipboardCheck className="h-4 w-4" /> Thi thử {levelMeta.shortName}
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
                  <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-slate-950/75 px-4 py-3 text-xs text-slate-100 border border-white/15">
                    <span className="font-bold text-amber-300">Lưu ý thang điểm: </span>
                    {levelMeta.scoringNoteVi}
                  </div>
                </div>
              </div>
            </section>

            {/* Resume recent lesson */}
            {progress.recentLessonId && progress.recentLessonTitle && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/30 px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <Play className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      Tiếp tục bài học gần nhất · {LEVEL_META[progress.recentLevel].shortName}
                    </p>
                    <p className="text-base font-extrabold text-slate-900 dark:text-white">
                      {progress.recentLessonTitle}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleResumeRecent}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                >
                  Tiếp tục học <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* 4 Key System Metrics */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => {
                  setLearningSubView('units');
                  setRoute('learning');
                }}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-indigo-400 transition shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <BookOpen className="h-6 w-6 text-indigo-600" />
                  <span className="text-xs font-bold text-slate-500">
                    {CAMBRIDGE_THEMATIC_UNITS.length} đơn vị · 7 cấp độ
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  30 Chủ đề
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Đủ kỹ năng {levelMeta.hasUseOfEnglish ? '(gồm Use of English)' : '4 kỹ năng'} · Đã hoàn thành {progress.completedLessonIds.length}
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
                  <span className="text-xs font-bold text-slate-500">144 YLE + 168 KET–CAE</span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {allLessons.length + CAMBRIDGE_SPEAKING_SETS.length} Bộ Speaking
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Đúng số Part Cambridge ({levelMeta.shortName}: {levelMeta.speakingPartsCount} Parts)
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRoute('virtual-world')}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-indigo-400 transition shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <Box className="h-6 w-6 text-teal-600" />
                  <span className="text-xs font-bold text-slate-500">
                    {progress.completedWorldEnvIds.length}/{VIRTUAL_WORLD_ENVS.length} đã khám phá
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  30 Môi trường 2D/3D
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Nhân vật 3D có cử động, tương tác vật thể &amp; hội thoại thực tế
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRoute('games')}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left hover:border-indigo-400 transition shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <Gamepad2 className="h-6 w-6 text-rose-600" />
                  <span className="text-xs font-bold text-slate-500">
                    {progress.completedGameIds.length}/{GAMES_CATALOG.length} đã chơi
                  </span>
                </div>
                <p className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                  40 Trò chơi &amp; Thi thử
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Trò chơi lớp học, Ngân hàng đề, Trộn đề giữ nhóm &amp; Xuất Word/PDF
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
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Chọn nhanh bài học để luyện Từ vựng, Ngữ pháp, Nghe – Nói – Đọc – Viết{levelMeta.hasUseOfEnglish ? ' và Use of English' : ''}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLearningSubView('units');
                    setRoute('learning');
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-extrabold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Xem tất cả chủ đề ({unitsForLevel.length}) <ArrowRight className="h-4 w-4" />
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
                      gradeLabel={`${levelMeta.shortName} (${levelMeta.cefr})`}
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
                  Lộ trình 7 cấp độ Cambridge English (Pre A1 → C1)
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Bấm trực tiếp vào bất kỳ cấp độ nào để chuyển toàn bộ học liệu, trò chơi, 2D/3D và luyện thi sang cấp độ tương ứng.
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
                      <span className="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                        {m.cefr}
                      </span>
                      <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                        {m.shortName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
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
                    if (envId) setActiveWorldEnvId(envId);
                    setRoute('virtual-world');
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
                    <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {levelMeta.cefr} · {levelMeta.durationRange}
                    </p>
                    <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      Trung tâm Học tập – {levelMeta.fullName}
                    </h1>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setLearningSubView('units')}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
                        learningSubView === 'units'
                          ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      <Layers className="h-4 w-4" /> Chủ đề Cambridge ({unitsForLevel.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setLearningSubView('speaking')}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
                        learningSubView === 'speaking'
                          ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                      }`}
                    >
                      <Mic className="h-4 w-4" /> Thư viện Speaking ({speakingTotalForLevel})
                    </button>
                  </div>
                </div>

                {/* Search & Topic / Part Filters */}
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm theo mã bài, tên chủ đề, kỹ năng..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none"
                    />
                  </div>

                  {learningSubView === 'units' ? (
                    <select
                      value={topicFilter}
                      onChange={(e) => setTopicFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm font-semibold text-slate-800 dark:text-slate-100"
                    >
                      <option value="all">Tất cả 30 chủ đề</option>
                      {CAMBRIDGE_30_TOPICS.map((t) => (
                        <option key={t.index} value={t.topicEn}>
                          {t.index}. {t.topicEn} ({t.topicVi})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSpeakingPartFilter('all')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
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
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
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
                      className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                    >
                      <X className="h-3.5 w-3.5" /> Xóa lọc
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
                        gradeLabel={`${levelMeta.shortName} (${levelMeta.cefr})`}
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
                    {/* KET / PET / FCE / CAE Official Speaking Sets */}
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
                              gradeLabel={`${levelMeta.shortName} (${levelMeta.cefr})`}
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

                    {/* YLE 144 Interactive Lessons + Any Teacher-Created Lessons for Current Level */}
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
                              gradeLabel={`${levelMeta.shortName} (${levelMeta.cefr})`}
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

        {/* ==================== ROUTE: VIRTUAL WORLD 2D/3D ==================== */}
        {route === 'virtual-world' && (
          <Suspense fallback={<SuspenseFallback />}>
            <VirtualWorldStudio
              initialEnvId={activeWorldEnvId}
              ttsAccent={settings.ttsAccent}
              ttsRate={settings.ttsRate}
            />
          </Suspense>
        )}

        {/* ==================== ROUTE: 40 GAMES ==================== */}
        {route === 'games' && (
          <Suspense fallback={<SuspenseFallback />}>
            <GamesHub allLessons={allLessons} />
          </Suspense>
        )}

        {/* ==================== ROUTE: EXAM PREP / ASSESSMENT CENTER ==================== */}
        {route === 'exam-prep' && (
          <Suspense fallback={<SuspenseFallback />}>
            <AssessmentCenter
              allCambridgeLessons={allLessons}
              onOpenLessonEditor={(l) => openEditorForLesson(l)}
            />
          </Suspense>
        )}

        {/* ==================== ROUTE: TEACHER TOOLS ==================== */}
        {route === 'teacher-tools' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Công cụ Giáo viên Cambridge
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Soạn bài 7 cấp độ, quản lý kho ảnh học liệu 16:9, trình chiếu lớp học &amp; điều khiển từ xa.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['editor', 'Soạn bài (7 cấp độ)', Edit3],
                    ['assets', 'Kho ảnh học liệu 16:9', Images],
                    ['present', 'Trình chiếu 16:9', Presentation],
                    ['remote', 'Điều khiển từ xa', Smartphone],
                    ['guide', 'Hướng dẫn sử dụng', HelpCircle],
                  ] as Array<[TeacherToolTab, string, React.ComponentType<{ className?: string }>]>
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTeacherTab(id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                      teacherTab === id
                        ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" /> {label}
                  </button>
                ))}
              </div>
            </div>

            {teacherTab === 'editor' && (
              <Suspense fallback={<SuspenseFallback />}>
                <LessonEditor
                  allLessons={allLessons}
                  initialLesson={editorTargetLesson}
                  onLessonsChanged={loadLocalDatabase}
                  onPreviewLesson={(l) => openYLELesson(l)}
                  onPresentLesson={(l) => openPresentation(l, 'speaking')}
                />
              </Suspense>
            )}

            {teacherTab === 'assets' && (
              <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Kho Hình ảnh Học liệu Cambridge chuẩn 16:9 ({filteredAssets.length} ảnh cho {levelMeta.shortName})
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Tối ưu sắc nét cho màn chiếu lớp học, bảng tương tác và luyện thi Cambridge.
                    </p>
                  </div>
                  <div className="relative w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={assetSearch}
                      onChange={(e) => setAssetSearch(e.target.value)}
                      placeholder="Lọc theo chủ đề ảnh..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-9 pr-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60"
                    >
                      <div className="aspect-video overflow-hidden bg-slate-200 dark:bg-slate-800">
                        <img
                          src={asset.path}
                          alt={asset.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-3 space-y-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                          {asset.name}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                          {asset.nameVi}
                        </p>
                        <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                          {asset.topic}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {teacherTab === 'present' && (
              <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      Chế độ Trình chiếu Lớp học 16:9
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Chọn bài giảng để trình chiếu cỡ chữ lớn trên máy chiếu / TV, hỗ trợ bút vẽ, laser, đồng hồ, gọi học sinh và kết nối điện thoại từ xa.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openPresentation(allLessons[0], 'speaking')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#162C53] px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
                  >
                    <Presentation className="h-4 w-4" /> Mở nhanh Trình chiếu
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {allLessons.slice(0, 12).map((l) => (
                    <div
                      key={l.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {l.code} · {LEVEL_META[l.level].shortName}
                        </p>
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {l.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => openPresentation(l, 'speaking')}
                        className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
                      >
                        Trình chiếu
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {teacherTab === 'remote' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <Smartphone className="h-6 w-6 text-indigo-600" />
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Điều khiển bằng Điện thoại thật (2 thiết bị)
                    </h2>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Mở <strong>Chế độ Trình chiếu 16:9</strong> trên máy tính lớp học → bấm{' '}
                    <strong>Kết nối điện thoại</strong> để tạo mã QR &amp; mã phòng 6 số (dùng WebRTC + STUN mặc định hoặc SDP thủ công, không yêu cầu cấu hình biến môi trường bắt buộc).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRemoteLaptopTest(false);
                      setRemoteInitialRoom('');
                      setRemoteMode(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    <Smartphone className="h-4 w-4" /> Mở giao diện Điện thoại Điều khiển
                  </button>
                </div>

                <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/30 p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-6 w-6 text-amber-700 dark:text-amber-400" />
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Chế độ Kiểm thử trên cùng Máy tính (Same-Device Laptop Test)
                    </h2>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    Dùng <code>BroadcastChannel</code> giữa 2 tab trên cùng trình duyệt máy tính để giáo viên thử bấm chuyển slide, khoanh vẽ và gọi học sinh ngay khi chưa cầm điện thoại. Lưu ý: chế độ này chỉ chạy cục bộ trên cùng 1 máy và <strong>không thay thế</strong> kiểm thử 2 thiết bị thật.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRemoteLaptopTest(true);
                      setRemoteInitialRoom('LOCAL-TEST');
                      setRemoteMode(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-700"
                  >
                    Mở tab Kiểm thử Cùng máy tính
                  </button>
                </div>
              </div>
            )}

            {teacherTab === 'guide' && (
              <Suspense fallback={<SuspenseFallback />}>
                <UserGuide />
              </Suspense>
            )}
          </div>
        )}

        {/* ==================== ROUTE: CLASSROOM MANAGER ==================== */}
        {route === 'classroom' && (
          <Suspense fallback={<SuspenseFallback />}>
            <ClassroomManager
              role={settings.role}
              allLessons={allLessons}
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
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Tùy chỉnh giọng đọc Cambridge, chất lượng đồ họa 3D, chế độ Offline và sao lưu dữ liệu cục bộ.
              </p>
            </div>

            {settingsNotice && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900">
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
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    Giọng ưu tiên
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['en-GB', 'en-US'] as const).map((acc) => (
                      <button
                        key={acc}
                        type="button"
                        onClick={() => void updateSettings({ ttsAccent: acc })}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${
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
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Nghe thử giọng đọc
                  </button>
                </div>
              </div>

              {/* 3D Graphics Quality & Default Level */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <SlidersHorizontal className="h-5 w-5 text-teal-600" /> Đồ họa 3D &amp; Cấp độ mặc định
                </h2>
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase text-slate-500">
                    Chất lượng hình ảnh 3D (Virtual World)
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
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
                        className={`rounded-xl border px-2 py-2 text-xs font-bold ${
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

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Cấp độ đang chọn: <strong>{levelMeta.fullName}</strong>. Mặc định hệ thống khi mở mới là{' '}
                    <strong>B1 Preliminary for Schools (PET)</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      resetToDefaultPET();
                      setSettingsNotice('Đã khôi phục cấp độ mặc định về B1 Preliminary for Schools (PET).');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Khôi phục mặc định PET – B1
                  </button>
                </div>
              </div>

              {/* Offline PWA & Backup */}
              <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <Database className="h-5 w-5 text-emerald-600" /> Cài đặt Offline, Kết nối &amp; Sao lưu dữ liệu cục bộ
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Mọi bài giảng giáo viên tự tạo ({customLessons.length} bài), danh sách lớp, học sinh, bản ghi âm và kết quả đánh giá đều được bảo toàn an toàn trong IndexedDB ({storageReady ? `${lessonStats.total} bài đã nạp` : 'đang nạp...'}).
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPwaModalTab('install');
                      setPwaModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4" /> Cài ứng dụng dùng Offline
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPwaModalTab('connection');
                      setPwaModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100"
                  >
                    <Smartphone className="h-4 w-4" /> Cấu hình kết nối tùy chọn (WebRTC / Signaling)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPwaModalTab('backup');
                      setPwaModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100"
                  >
                    <Database className="h-4 w-4" /> Sao lưu &amp; Khôi phục JSON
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
            <p className="text-sm font-extrabold text-[#162C53] dark:text-white">
              Copyright © 2026 – Phát triển bởi Thầy Hồ Nguyễn Đa Thiện
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              ENGLISH SMART – Cambridge English Learning &amp; Practice (Pre A1 Starters · A1 Movers · A2 Flyers · A2 Key · B1 Preliminary · B2 First · C1 Advanced).
            </p>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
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
