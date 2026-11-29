import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Download,
  Edit3,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Home,
  Images,
  Laptop,
  Menu,
  Moon,
  Play,
  Presentation,
  RefreshCw,
  RotateCcw,
  Search,
  Smartphone,
  Sun,
  Users,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import type {
  CambridgeLevel,
  CambridgePart,
  CurriculumUnit,
  EducationStage,
  GradeId,
  K12GradeId,
  Lesson,
  LessonStage,
  MainRoute,
  SkillType,
  TopicId,
  UserRole,
} from './types';
import { LEVEL_META, STAGE_CONFIG, getGradeLabel } from './data/assets';
import { ASSET_REGISTRY, filterAssets } from './data/assetManager';
import { K12_CURRICULUM_UNITS, getUnitById, getUnitsByGrade } from './data/curriculumK12Data';
import { VIRTUAL_WORLD_ENVS } from './data/virtualWorldData';
import { GAMES_CATALOG } from './components/games/GameDatasets';
import { ALL_TOPICS, getLessonStats, mergeLessonsWithCustom } from './data/lessonIndex';
import { DEFAULT_SETTINGS, db, ensureInitialLocalData } from './engines/StorageEngine';
import { GradeProvider, useGrade } from './context/GradeContext';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LessonCard } from './components/LessonCard';
import { LessonWorkspace } from './components/LessonWorkspace';
import { MobileRemoteView } from './components/MobileRemoteView';
import { PWAInstallModal, type SettingsModalTab } from './components/PWAInstallModal';

// Lazy-loaded heavy modules for fast initial load and code splitting
const CurriculumWorkspace = lazy(() =>
  import('./components/CurriculumWorkspace').then((m) => ({ default: m.CurriculumWorkspace })),
);
const VirtualWorldStudio = lazy(() =>
  import('./components/VirtualWorldStudio').then((m) => ({ default: m.VirtualWorldStudio })),
);
const GamesHub = lazy(() =>
  import('./components/games/GamesHub').then((m) => ({ default: m.GamesHub })),
);
const AssessmentCenter = lazy(() =>
  import('./components/AssessmentCenter').then((m) => ({ default: m.AssessmentCenter })),
);
const PresentationStudio = lazy(() =>
  import('./components/PresentationStudio').then((m) => ({ default: m.PresentationStudio })),
);
const LessonEditor = lazy(() =>
  import('./components/LessonEditor').then((m) => ({ default: m.LessonEditor })),
);
const ClassroomManager = lazy(() =>
  import('./components/ClassroomManager').then((m) => ({ default: m.ClassroomManager })),
);
const UserGuide = lazy(() =>
  import('./components/UserGuide').then((m) => ({ default: m.UserGuide })),
);

const ROLE_LABELS: Record<UserRole, string> = {
  teacher: 'Giáo viên',
  student: 'Học sinh',
  parent: 'Phụ huynh',
};

const STAGE_ORDER: EducationStage[] = ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'];

const SKILL_FILTERS: Array<{ id: SkillType | 'all'; label: string }> = [
  { id: 'all', label: 'Tất cả 4 kỹ năng' },
  { id: 'listening', label: 'Listening' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'reading', label: 'Reading' },
  { id: 'writing', label: 'Writing' },
  { id: 'grammar', label: 'Ngữ pháp' },
];

function getInitialRouteFromLocation(): { route: MainRoute; roomCode: string } {
  if (typeof window === 'undefined') return { route: 'home', roomCode: '' };
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  const room = params.get('room') || '';
  if (path.startsWith('/remote') || mode === 'remote' || room) {
    return { route: 'remote', roomCode: room };
  }
  return { route: 'home', roomCode: '' };
}

const ModuleLoaderFallback: React.FC<{ label?: string }> = ({ label = 'Đang tải phân hệ...' }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-600 dark:text-slate-300">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
    <p className="text-base font-semibold">{label}</p>
  </div>
);

function EnglishSmartAppContent() {
  const {
    stage,
    grade,
    theme,
    searchQuery,
    skillFilter,
    progress,
    setStage,
    setGrade,
    resetToDefaultTHPT10,
    toggleTheme,
    setSearchQuery,
    setSkillFilter,
    clearAllFilters,
    hasActiveFilters,
    markLessonVisited,
    toggleLessonFavorite,
  } = useGrade();

  const initialLoc = useMemo(() => getInitialRouteFromLocation(), []);
  const [route, setRoute] = useState<MainRoute>(initialLoc.route);
  const [initialRoomCode, setInitialRoomCode] = useState(initialLoc.roomCode);

  const [role, setRole] = useState<UserRole>('teacher');
  const [ttsAccent, setTtsAccent] = useState<'en-GB' | 'en-US'>('en-GB');
  const [ttsRate, setTtsRate] = useState<number>(0.95);
  const [customSignalingUrl, setCustomSignalingUrl] = useState('');
  const [customLessons, setCustomLessons] = useState<Lesson[]>([]);
  const [ready, setReady] = useState(false);

  // Cambridge Library Filters
  const [partFilter, setPartFilter] = useState<CambridgePart | 'all'>('all');
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [showAllStageGrades, setShowAllStageGrades] = useState(false);

  // Active Learning Views
  const [activeUnit, setActiveUnit] = useState<CurriculumUnit | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [selectedWorldEnvId, setSelectedWorldEnvId] = useState<string | null>(null);

  // Teacher Tools sub-tab & Asset Manager filter
  const [teacherTab, setTeacherTab] = useState<'editor' | 'classroom' | 'assets' | 'present'>('editor');
  const [assetSearch, setAssetSearch] = useState('');
  const [assetStageFilter, setAssetStageFilter] = useState<EducationStage | 'all'>('all');

  // Editor & Presentation Overlays
  const [editorSeedLesson, setEditorSeedLesson] = useState<Lesson | null>(null);
  const [presentationConfig, setPresentationConfig] = useState<{
    lesson: Lesson;
    stage: LessonStage;
  } | null>(null);

  // Modals & Mobile Menu
  const [pwaModalTab, setPwaModalTab] = useState<SettingsModalTab | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const pwa = usePWAInstall();

  const reloadCustomLessons = useCallback(async () => {
    const customs = await db.customLessons.orderBy('updatedAt').reverse().toArray();
    setCustomLessons(customs);
  }, []);

  useEffect(() => {
    void (async () => {
      await ensureInitialLocalData();
      const [settings, customs] = await Promise.all([
        db.appSettings.get('default'),
        db.customLessons.orderBy('updatedAt').reverse().toArray(),
      ]);
      if (settings) {
        setRole(settings.role);
        setTtsAccent(settings.ttsAccent || 'en-GB');
        setTtsRate(settings.ttsRate || 0.95);
        setCustomSignalingUrl(settings.customSignalingUrl || '');
      }
      setCustomLessons(customs);
      setReady(true);
    })();
  }, []);

  // Reset active unit/lesson when user intentionally switches grade in header
  const handleSelectStage = useCallback(
    (nextStage: EducationStage) => {
      if (!setStage(nextStage)) return;
      setActiveUnit(null);
      setActiveLesson(null);
      setShowAllStageGrades(false);
      setPartFilter('all');
      setTopicFilter('all');
    },
    [setStage],
  );

  const handleSelectGrade = useCallback(
    (nextGrade: GradeId) => {
      if (!setGrade(nextGrade)) return;
      setActiveUnit(null);
      setActiveLesson(null);
      setShowAllStageGrades(false);
      setPartFilter('all');
      setTopicFilter('all');
    },
    [setGrade],
  );

  const allLessons = useMemo(() => mergeLessonsWithCustom(customLessons), [customLessons]);
  const cambridgeStats = useMemo(() => getLessonStats(allLessons), [allLessons]);

  const stageMeta = STAGE_CONFIG[stage];
  const isDefaultTHPT10 = stage === 'upper-secondary' && grade === 'grade-10';
  const activeCambridgeLevel: CambridgeLevel | null =
    grade === 'starters' || grade === 'movers' || grade === 'flyers' ? grade : null;

  // Filtered K-12 Units for current grade/stage
  const filteredK12Units = useMemo(() => {
    if (stage === 'cambridge') return [];
    const base = showAllStageGrades
      ? K12_CURRICULUM_UNITS.filter((u) => u.stage === stage)
      : getUnitsByGrade(grade as K12GradeId);
    const q = searchQuery.trim().toLowerCase();
    return base.filter((u) => {
      if (q) {
        const hit =
          u.title.toLowerCase().includes(q) ||
          u.titleVi.toLowerCase().includes(q) ||
          u.topic.toLowerCase().includes(q) ||
          u.code.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (skillFilter === 'grammar') return u.grammar.length > 0;
      return true;
    });
  }, [stage, grade, showAllStageGrades, searchQuery, skillFilter]);

  // Filtered Cambridge Lessons for current Cambridge level
  const filteredCambridgeLessons = useMemo(() => {
    if (!activeCambridgeLevel) return [];
    const q = searchQuery.trim().toLowerCase();
    return allLessons
      .filter((l) => l.level === activeCambridgeLevel)
      .filter((l) => (partFilter === 'all' ? true : l.part === partFilter))
      .filter((l) => (topicFilter === 'all' ? true : l.topic === topicFilter))
      .filter(
        (l) =>
          !q ||
          l.title.toLowerCase().includes(q) ||
          l.titleVi.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q) ||
          l.topic.toLowerCase().includes(q),
      );
  }, [activeCambridgeLevel, allLessons, partFilter, searchQuery, topicFilter]);

  // Featured Virtual World environments matching current stage/grade
  const featuredWorldEnvs = useMemo(() => {
    const byGrade = VIRTUAL_WORLD_ENVS.filter((e) => e.grades.includes(grade as never));
    if (byGrade.length >= 3) return byGrade.slice(0, 3);
    const byStage = VIRTUAL_WORLD_ENVS.filter((e) => e.stage === stage);
    if (byStage.length >= 3) return byStage.slice(0, 3);
    return VIRTUAL_WORLD_ENVS.slice(0, 3);
  }, [grade, stage]);

  // Filtered Assets for Teacher Asset Manager
  const filteredAssets = useMemo(
    () => filterAssets({ stage: assetStageFilter, search: assetSearch }),
    [assetStageFilter, assetSearch],
  );

  // Recent visited item for real "Tiếp tục học" card
  const recentItem = useMemo(() => {
    if (!progress.recentLessonId) return null;
    const unit = getUnitById(progress.recentLessonId);
    if (unit) return { type: 'k12' as const, unit };
    const cambridge = allLessons.find((l) => l.id === progress.recentLessonId);
    if (cambridge) return { type: 'cambridge' as const, lesson: cambridge };
    return null;
  }, [progress.recentLessonId, allLessons]);

  const handleRoleChange = async (nextRole: UserRole) => {
    setRole(nextRole);
    const existing = (await db.appSettings.get('default')) || DEFAULT_SETTINGS;
    await db.appSettings.put({ ...existing, role: nextRole });
  };

  const navigate = useCallback(
    (nextRoute: MainRoute) => {
      if (nextRoute === 'starters' || nextRoute === 'movers' || nextRoute === 'flyers') {
        setGrade(nextRoute);
        setRoute('learning');
      } else if (nextRoute === 'mock-test') {
        setRoute('assessment');
      } else if (nextRoute === 'editor') {
        setTeacherTab('editor');
        setRoute('teacher-tools');
      } else if (nextRoute === 'classroom') {
        setTeacherTab('classroom');
        setRoute('teacher-tools');
      } else {
        setRoute(nextRoute);
      }
      setActiveLesson(null);
      setActiveUnit(null);
      setMobileNavOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setGrade],
  );

  const openPresentation = useCallback(
    (lesson?: Lesson, stg: LessonStage = 'speaking') => {
      const target =
        lesson ||
        activeLesson ||
        (activeCambridgeLevel ? allLessons.find((l) => l.level === activeCambridgeLevel) : allLessons[0]) ||
        allLessons[0];
      if (target) {
        setPresentationConfig({ lesson: target, stage: stg });
      }
    },
    [activeLesson, activeCambridgeLevel, allLessons],
  );

  const openCambridgeLesson = useCallback(
    (lesson: Lesson) => {
      markLessonVisited(lesson.id, `${lesson.title} – ${lesson.titleVi}`);
      setActiveLesson(lesson);
      setActiveUnit(null);
    },
    [markLessonVisited],
  );

  const openK12Unit = useCallback(
    (unit: CurriculumUnit) => {
      markLessonVisited(unit.id, `${unit.title} – ${unit.titleVi}`, unit.id);
      setActiveUnit(unit);
      setActiveLesson(null);
    },
    [markLessonVisited],
  );

  const openLessonInEditor = useCallback((lesson: Lesson) => {
    setEditorSeedLesson(lesson);
    setActiveLesson(null);
    setActiveUnit(null);
    setTeacherTab('editor');
    setRoute('teacher-tools');
  }, []);

  const openVirtualWorldEnv = useCallback((envId?: string) => {
    if (envId) setSelectedWorldEnvId(envId);
    setActiveUnit(null);
    setActiveLesson(null);
    setRoute('virtual-world');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const resetCambridgeFilters = useCallback(() => {
    clearAllFilters();
    setPartFilter('all');
    setTopicFilter('all');
    setShowAllStageGrades(false);
  }, [clearAllFilters]);

  const anyLearningFilterActive =
    hasActiveFilters || partFilter !== 'all' || topicFilter !== 'all' || showAllStageGrades;

  // ALL HOOKS ABOVE THIS LINE — safe conditional views below

  // 1. Standalone Mobile Remote view (opened via QR scan, URL /?mode=remote&room=..., or "Kết nối điện thoại")
  if (route === 'remote') {
    return (
      <MobileRemoteView
        initialRoomCode={initialRoomCode}
        customSignalingUrl={customSignalingUrl}
        onExit={() => {
          setInitialRoomCode('');
          if (window.location.pathname.startsWith('/remote') || window.location.search.includes('room=')) {
            window.history.replaceState({}, '', '/');
          }
          setRoute('home');
        }}
      />
    );
  }

  // 2. Fullscreen-ready 16:9 Presentation Studio
  if (presentationConfig) {
    return (
      <Suspense fallback={<ModuleLoaderFallback label="Đang khởi tạo Phòng trình chiếu 16:9..." />}>
        <PresentationStudio
          lessons={allLessons}
          initialLesson={presentationConfig.lesson}
          initialStage={presentationConfig.stage}
          customSignalingUrl={customSignalingUrl}
          onExit={() => setPresentationConfig(null)}
        />
      </Suspense>
    );
  }

  const row1NavItems: Array<{
    id: MainRoute | 'install';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', label: 'Trang chủ', icon: Home },
    { id: 'learning', label: 'Học tập', icon: BookOpen },
    { id: 'virtual-world', label: 'Thực hành 2D/3D', icon: Box },
    { id: 'games', label: 'Trò chơi', icon: Gamepad2 },
    { id: 'assessment', label: 'Kiểm tra – đánh giá', icon: ClipboardCheck },
    { id: 'teacher-tools', label: 'Công cụ giáo viên', icon: Wrench },
    { id: 'guide', label: 'Hướng dẫn', icon: HelpCircle },
    { id: 'install', label: 'Cài app', icon: Download },
  ];

  // Stage-tailored hero accent classes for age differentiation
  const headerTone =
    stage === 'upper-secondary'
      ? 'bg-slate-900 border-slate-800'
      : stage === 'lower-secondary'
        ? 'bg-[#12294D] border-blue-900'
        : stage === 'primary'
          ? 'bg-[#0F3D3E] border-emerald-900'
          : 'bg-[#162C53] border-slate-800';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-hidden">
      {/* Offline & Safe Update Banners */}
      {!pwa.isOnline && (
        <div className="flex items-center justify-center gap-2 bg-amber-100 dark:bg-amber-950 border-b border-amber-200 dark:border-amber-800 px-4 py-2 text-sm font-semibold text-amber-950 dark:text-amber-100">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            Đang hoạt động ngoại tuyến (Offline Mode) — Toàn bộ chương trình Lớp 1–12, 144 bài Cambridge, 40 trò chơi và 30 không gian 2D/3D vẫn hoạt động bình thường.
          </span>
        </div>
      )}

      {pwa.updateAvailable && (
        <div className="flex flex-wrap items-center justify-center gap-3 bg-indigo-950 px-4 py-2 text-sm font-semibold text-white">
          <span>Đã có phiên bản mới của ENGLISH SMART (dữ liệu cục bộ được giữ nguyên vẹn).</span>
          <button
            type="button"
            onClick={pwa.applyUpdate}
            className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1 text-sm font-bold text-white hover:bg-orange-500"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Cập nhật ngay
          </button>
        </div>
      )}

      {/* =================================================================== */}
      {/* MANDATORY 3-ROW MODERN RESPONSIVE HEADER                            */}
      {/* =================================================================== */}
      <header className="sticky top-0 z-30 shadow-xs">
        {/* ROW 1: Brand + 8 Primary Navigation Items + 3-Role Switcher + Theme */}
        <div className={`${headerTone} text-white border-b`}>
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-2.5 text-left shrink-0"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 font-extrabold text-white shadow-xs">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <p className="text-base sm:text-lg font-extrabold leading-tight tracking-tight text-white whitespace-nowrap">
                  ENGLISH SMART
                </p>
                <p className="text-[11px] font-medium text-slate-300 whitespace-nowrap">
                  Lớp 1–12 · Cambridge · 2D/3D
                </p>
              </div>
            </button>

            {/* Desktop Primary Nav (8 Items) */}
            <nav className="hidden xl:flex items-center gap-0.5" aria-label="Điều hướng chính">
              {row1NavItems.map((item) => {
                const isActive = item.id !== 'install' && route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      item.id === 'install' ? setPwaModalTab('install') : navigate(item.id)
                    }
                    className={`rounded-lg px-2.5 py-2 text-[15px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : item.id === 'install'
                          ? 'text-amber-300 hover:bg-white/10'
                          : 'text-slate-100 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: 3-Role Switcher (NO Guest) + Theme Toggle + Mobile Menu */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="hidden md:flex items-center rounded-lg bg-white/10 p-0.5">
                {(['teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => void handleRoleChange(r)}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                      role === r ? 'bg-teal-400 text-slate-950' : 'text-slate-200 hover:text-white'
                    }`}
                  >
                    {ROLE_LABELS[r]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-lg bg-white/10 p-2 text-slate-100 hover:bg-white/20 transition-colors"
                title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
                aria-label="Chuyển đổi giao diện Sáng/Tối"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setMobileNavOpen((v) => !v)}
                className="xl:hidden rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Mở menu điều hướng"
              >
                {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer */}
          {mobileNavOpen && (
            <div className="border-t border-white/15 bg-slate-950 px-4 py-4 space-y-4 xl:hidden">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {row1NavItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      if (item.id === 'install') setPwaModalTab('install');
                      else navigate(item.id);
                    }}
                    className={`rounded-xl px-3 py-2.5 text-left text-[15px] font-bold whitespace-nowrap ${
                      item.id !== 'install' && route === item.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white/10 text-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 md:hidden">
                <span className="text-sm text-slate-300">Vai trò:</span>
                {(['teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => void handleRoleChange(r)}
                    className={`rounded-lg px-3 py-1.5 text-sm font-bold ${
                      role === r ? 'bg-teal-400 text-slate-950' : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {ROLE_LABELS[r]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ROW 2: Education Stage Selector (TIỂU HỌC | THCS | THPT | CAMBRIDGE) */}
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2">
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label="Chọn cấp học"
            >
              {STAGE_ORDER.map((st) => {
                const cfg = STAGE_CONFIG[st];
                const active = stage === st;
                return (
                  <button
                    key={st}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectStage(st)}
                    className={`rounded-xl px-4 py-2 text-[15px] font-extrabold tracking-wide whitespace-nowrap shrink-0 transition-all ${
                      active
                        ? `${cfg.accentBg} text-white shadow-xs`
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cfg.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Secondary Classroom Utility Actions */}
            <div className="hidden lg:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openPresentation()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-indigo-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-slate-800 dark:hover:bg-indigo-500 whitespace-nowrap"
              >
                <Presentation className="h-4 w-4 text-amber-300" /> Trình chiếu 16:9
              </button>
              <button
                type="button"
                onClick={() => setRoute('remote')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <Smartphone className="h-4 w-4 text-orange-600" /> Kết nối điện thoại
              </button>
              <button
                type="button"
                onClick={() => setPwaModalTab('backup')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <Database className="h-4 w-4 text-slate-500 dark:text-slate-400" /> Sao lưu
              </button>
            </div>
          </div>
        </div>

        {/* ROW 3: Dynamic Grade / Level Selector Bar */}
        <div className="bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1 whitespace-nowrap">
                Khối lớp:
              </span>
              {stageMeta.grades.map((g) => {
                const active = grade === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSelectGrade(g.id)}
                    className={`rounded-lg px-3.5 py-1.5 text-[15px] font-bold whitespace-nowrap shrink-0 transition-all ${
                      active
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-xs'
                        : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                    }`}
                  >
                    {g.shortLabel}
                    <span className={`ml-1.5 text-xs font-semibold ${active ? 'opacity-80' : 'text-slate-500 dark:text-slate-400'}`}>
                      {g.cefr}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!isDefaultTHPT10 && (
                <button
                  type="button"
                  onClick={() => {
                    resetToDefaultTHPT10();
                    setActiveUnit(null);
                    setActiveLesson(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-200 hover:bg-indigo-100 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Khôi phục mặc định THPT – Lớp 10
                </button>
              )}
              <span className="hidden sm:inline text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Đang chọn: <strong className="text-slate-800 dark:text-slate-100">{stageMeta.label} – {getGradeLabel(grade)}</strong>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* MAIN CONTENT                                                        */}
      {/* =================================================================== */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
        {!ready ? (
          <ModuleLoaderFallback label="Đang khởi tạo học liệu ENGLISH SMART..." />
        ) : activeUnit ? (
          <Suspense fallback={<ModuleLoaderFallback label="Đang mở bài học 4 kỹ năng..." />}>
            <CurriculumWorkspace
              unit={activeUnit}
              onBack={() => setActiveUnit(null)}
              onOpenVirtualWorld={openVirtualWorldEnv}
              ttsAccent={ttsAccent}
              ttsRate={ttsRate}
            />
          </Suspense>
        ) : activeLesson ? (
          <LessonWorkspace
            lesson={activeLesson}
            role={role}
            onBack={() => setActiveLesson(null)}
            onOpenPresentation={(les, stg) => openPresentation(les, stg)}
            onDuplicateToEditor={role === 'teacher' ? openLessonInEditor : undefined}
          />
        ) : route === 'home' ? (
          /* ================================================================= */
          /* HOME VIEW — MATURE THPT LỚP 10 DEFAULT + DYNAMIC STAGE ADAPTATION */
          /* ================================================================= */
          <div className="space-y-10">
            {/* 1. HERO SECTION */}
            <section className="overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
              <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-6">
                  <p className={`text-sm font-extrabold uppercase tracking-wider ${stageMeta.accentText}`}>
                    ENGLISH SMART · {stageMeta.label} · {getGradeLabel(grade)} · GDPT 2018 & Cambridge
                  </p>
                  <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.14] tracking-tight text-slate-900 dark:text-white">
                    {stage === 'upper-secondary'
                      ? `Học Tiếng Anh ${getGradeLabel(grade)} chuẩn học thuật & luyện thi toàn diện`
                      : stage === 'lower-secondary'
                        ? `Tiếng Anh THCS ${getGradeLabel(grade)} – 4 kỹ năng & thực hành 2D/3D`
                        : stage === 'primary'
                          ? `Tiếng Anh Tiểu học ${getGradeLabel(grade)} sinh động & tương tác`
                          : `Luyện nói ${getGradeLabel(grade)} chuẩn định dạng Cambridge`}
                  </h1>
                  <p className="text-[16px] leading-relaxed text-slate-600 dark:text-slate-300">
                    {stage === 'upper-secondary'
                      ? 'Ưu tiên chương trình Tiếng Anh THPT Global Success (Lớp 10–12), tích hợp đầy đủ Listening · Speaking · Reading · Writing, 30 môi trường thực hành 2D/3D, 40 trò chơi tương tác và trung tâm sinh đề – ôn thi Tốt nghiệp THPT.'
                      : stage === 'lower-secondary'
                        ? 'Hệ thống học liệu Tiếng Anh THCS Lớp 6–9 bám sát GDPT 2018, tích hợp 4 kỹ năng, hỏi đường & giao tiếp 2D/3D, luyện đề thi tuyển sinh vào lớp 10.'
                        : stage === 'primary'
                          ? 'Học liệu Tiếng Anh Tiểu học Lớp 1–5 phong cách 3D Cartoon gần gũi, phát âm chuẩn Anh-Anh / Anh-Mỹ, kể chuyện và thực hành tương tác trong không gian 2D/3D.'
                          : 'Trọn bộ 144 bài luyện nói Pre A1 Starters, A1 Movers và A2 Flyers chuẩn cấu trúc 4 Parts, tích hợp phòng thi thử có Rubric và trình chiếu lớp học thông minh.'}
                  </p>

                  {/* Fast Grade Switcher inside Hero for immediate visibility */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {stageMeta.grades.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSelectGrade(g.id)}
                        className={`rounded-xl px-4 py-2 text-[15px] font-bold transition-all ${
                          grade === g.id
                            ? `${stageMeta.accentBg} text-white shadow-xs`
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {g.label}
                        {g.examBadge ? ` · ${g.examBadge}` : ''}
                      </button>
                    ))}
                  </div>

                  {/* Primary Action Buttons including THỬ NGAY TRÊN MÁY TÍNH & KẾT NỐI ĐIỆN THOẠI */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => navigate('learning')}
                      className={`inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-base font-bold text-white shadow-xs transition-opacity hover:opacity-95 ${stageMeta.accentBg}`}
                    >
                      <Play className="h-5 w-5" /> Bắt đầu học {getGradeLabel(grade)}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('virtual-world')}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-100 px-5 py-3.5 text-base font-bold text-white dark:text-slate-950 hover:opacity-90"
                    >
                      <Box className="h-5 w-5 text-teal-400 dark:text-indigo-700" /> Thực hành 2D/3D
                    </button>
                  </div>

                  {/* Dual-Device Smart Classroom Direct Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => openPresentation(allLessons[0], 'home')}
                      className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-4 py-2.5 text-sm font-bold text-indigo-900 dark:text-indigo-200 hover:bg-indigo-100"
                    >
                      <Laptop className="h-4 w-4 text-indigo-600 dark:text-indigo-400" /> THỬ NGAY TRÊN MÁY TÍNH
                    </button>
                    <button
                      type="button"
                      onClick={() => setRoute('remote')}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
                    >
                      <Smartphone className="h-4 w-4 text-orange-600" /> KẾT NỐI ĐIỆN THOẠI
                    </button>
                  </div>
                </div>

                {/* 16:9 Bespoke Visual Artwork */}
                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 shadow-sm">
                    <img
                      src={stageMeta.heroImage}
                      alt={`Không gian học tập ${stageMeta.label} – ENGLISH SMART`}
                      className="aspect-video w-full object-cover"
                    />
                  </div>
                  <p className="mt-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
                    {stageMeta.subtitle} · Không yêu cầu tài khoản hay API key trả phí.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. REAL "TIẾP TỤC HỌC" PROGRESS CARD (ZERO FAKE NUMBERS) */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    Tiếp tục học · Tiến độ thực lưu trên thiết bị
                  </p>
                  {recentItem ? (
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {recentItem.type === 'k12'
                        ? `${recentItem.unit.title} — ${recentItem.unit.titleVi}`
                        : `${recentItem.lesson.title} — ${recentItem.lesson.titleVi}`}
                    </h2>
                  ) : (
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      Sẵn sàng bắt đầu bài đầu tiên của {getGradeLabel(grade)}
                    </h2>
                  )}
                  <p className="text-[15px] text-slate-600 dark:text-slate-300">
                    Đã hoàn thành <strong>{progress.completedLessonIds.length}</strong> bài học ·{' '}
                    <strong>{progress.completedWorldEnvIds.length}/30</strong> không gian 2D/3D ·{' '}
                    <strong>{progress.completedGameIds.length}/40</strong> trò chơi ·{' '}
                    <strong>{progress.favoriteLessonIds.length}</strong> mục yêu thích.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {recentItem ? (
                    <button
                      type="button"
                      onClick={() =>
                        recentItem.type === 'k12'
                          ? openK12Unit(recentItem.unit)
                          : openCambridgeLesson(recentItem.lesson)
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-bold text-white hover:bg-indigo-700"
                    >
                      <Play className="h-4 w-4" /> Mở tiếp bài gần nhất
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (stage === 'cambridge' && filteredCambridgeLessons[0]) {
                          openCambridgeLesson(filteredCambridgeLessons[0]);
                        } else if (filteredK12Units[0]) {
                          openK12Unit(filteredK12Units[0]);
                        } else {
                          navigate('learning');
                        }
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-[15px] font-bold text-white hover:bg-indigo-700"
                    >
                      <Play className="h-4 w-4" /> Học bài đầu tiên
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate('assessment')}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-[15px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700"
                  >
                    <ClipboardCheck className="h-4 w-4 text-teal-600" /> Kiểm tra – đánh giá
                  </button>
                </div>
              </div>
            </section>

            {/* 3. FEATURED UNITS / LESSONS FOR CURRENT GRADE (UNIFIED 16:9 LESSONCARD) */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    Bài học nổi bật — {getGradeLabel(grade)}
                  </h2>
                  <p className="text-[15px] text-slate-600 dark:text-slate-300">
                    {stage === 'cambridge'
                      ? `Hiển thị bài luyện nói chuẩn ${getGradeLabel(grade)} (tổng ${cambridgeStats.total} bài Cambridge).`
                      : `Các đơn vị bài học (Units) 4 kỹ năng đồng bộ theo ${getGradeLabel(grade)} (GDPT 2018 – Global Success & học liệu bổ trợ).`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('learning')}
                  className="inline-flex items-center gap-1.5 text-[15px] font-bold text-indigo-700 dark:text-indigo-400 hover:underline"
                >
                  Xem toàn bộ bài học <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {stage === 'cambridge'
                  ? filteredCambridgeLessons.slice(0, 6).map((lesson) => (
                      <LessonCard
                        key={lesson.id}
                        id={lesson.id}
                        code={lesson.code}
                        title={lesson.title}
                        subtitle={lesson.titleVi}
                        gradeLabel={LEVEL_META[lesson.level].fullName}
                        unitLabel={`Part ${lesson.part}`}
                        skillLabel={lesson.topic}
                        durationMinutes={lesson.durationMinutes}
                        illustrationSpec={lesson.illustration}
                        isCompleted={progress.completedLessonIds.includes(lesson.id)}
                        isFavorite={progress.favoriteLessonIds.includes(lesson.id)}
                        canEdit={role === 'teacher'}
                        onOpen={() => openCambridgeLesson(lesson)}
                        onPresent={() => openPresentation(lesson, 'speaking')}
                        onEdit={() => openLessonInEditor(lesson)}
                        onToggleFavorite={() => toggleLessonFavorite(lesson.id)}
                      />
                    ))
                  : filteredK12Units.slice(0, 6).map((unit) => (
                      <LessonCard
                        key={unit.id}
                        id={unit.id}
                        code={unit.code}
                        title={unit.title}
                        subtitle={unit.titleVi}
                        gradeLabel={getGradeLabel(unit.grade)}
                        unitLabel={unit.cefrTarget}
                        skillLabel="4 kỹ năng"
                        durationMinutes={unit.durationMinutes}
                        imageUrl={unit.heroImage}
                        isCompleted={progress.completedLessonIds.includes(unit.id)}
                        isFavorite={progress.favoriteLessonIds.includes(unit.id)}
                        onOpen={() => openK12Unit(unit)}
                        onToggleFavorite={() => toggleLessonFavorite(unit.id)}
                      />
                    ))}
              </div>
            </section>

            {/* 4. ENGLISH VIRTUAL WORLD 2D/3D PREVIEW (30 ENVIRONMENTS) */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                    English Virtual World 2D/3D — 30 không gian thực hành
                  </h2>
                  <p className="text-[15px] text-slate-600 dark:text-slate-300">
                    Đặt đồ vật theo giới từ, chỉ đường, đối thoại tình huống và ghi âm trong không gian WebGL 3D thật kết hợp 2D tương tác.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('virtual-world')}
                  className="inline-flex items-center gap-1.5 text-[15px] font-bold text-indigo-700 dark:text-indigo-400 hover:underline"
                >
                  Mở đủ 30 không gian 2D/3D <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {featuredWorldEnvs.map((env) => {
                  const done = progress.completedWorldEnvIds.includes(env.id);
                  return (
                    <article
                      key={env.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md transition-shadow"
                    >
                      <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img src={env.heroImage} alt={env.nameVi} className="h-full w-full object-cover" loading="lazy" />
                        {done && (
                          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Đã hoàn thành
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5 space-y-3">
                        <div className="space-y-1">
                          <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            #{env.index} · {env.unitReference} · {env.tasks.length} nhiệm vụ 2D/3D
                          </p>
                          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{env.nameEn}</h3>
                          <p className="text-[15px] text-slate-600 dark:text-slate-300 line-clamp-2">{env.objectiveVi}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openVirtualWorldEnv(env.id)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-indigo-600 px-4 py-2.5 text-[15px] font-bold text-white hover:opacity-90"
                        >
                          <Box className="h-4 w-4 text-teal-300" /> Vào không gian 2D/3D
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* 5. GAMES (40) + ASSESSMENT & EXAM PREP + TEACHER SUITE */}
            <section className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Hệ sinh thái Luyện tập, Thi cử & Công cụ Giáo viên
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    title: `${GAMES_CATALOG.length} Trò Chơi Tương Tác`,
                    desc: '40 trò chơi ngôn ngữ khác biệt cho Tiểu học, THCS, THPT & Cambridge, chia đội, đếm giờ, sửa câu hỏi trực tiếp.',
                    action: 'Mở kho 40 trò chơi',
                    onClick: () => navigate('games'),
                    accent: 'text-orange-700 dark:text-orange-400',
                  },
                  {
                    title: 'Kiểm Tra – Đánh Giá & Ôn Thi',
                    desc: 'Ngân hàng câu hỏi, sinh & trộn Mã đề 101–106, Ma trận & Đặc tả GDPT 2018, xuất Word/PDF/Excel, Ôn thi vào 10 & THPT.',
                    action: 'Mở Trung tâm Đánh giá',
                    onClick: () => navigate('assessment'),
                    accent: 'text-indigo-700 dark:text-indigo-400',
                  },
                  {
                    title: 'Soạn Bài & Kho Học Liệu',
                    desc: 'Tự soạn bài, nhập PDF scan/DOCX, chọn tranh chuẩn từ Asset Manager (12 bộ tranh 16:9) và quản lý lớp học.',
                    action: 'Mở Công cụ giáo viên',
                    onClick: () => navigate('teacher-tools'),
                    accent: 'text-teal-700 dark:text-teal-400',
                  },
                  {
                    title: 'Trình Chiếu & Điều Khiển 2 Thiết Bị',
                    desc: 'Trình chiếu 16:9 toàn màn hình, kết nối điện thoại hoặc thử trực tiếp 2 cửa sổ thật trên máy tính qua WebRTC/Signaling.',
                    action: 'Mở Phòng trình chiếu',
                    onClick: () => openPresentation(allLessons[0], 'home'),
                    accent: 'text-emerald-700 dark:text-emerald-400',
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                  >
                    <div className="space-y-2">
                      <h3 className={`text-lg font-extrabold ${card.accent}`}>{card.title}</h3>
                      <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">{card.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={card.onClick}
                      className="inline-flex items-center gap-1.5 text-[15px] font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
                    >
                      {card.action} <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : route === 'learning' ? (
          /* ================================================================= */
          /* LEARNING HUB (K-12 UNITS FOR GRADES 1-12 OR CAMBRIDGE 144 LESSONS) */
          /* ================================================================= */
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div>
                <p className={`text-sm font-extrabold uppercase tracking-wider ${stageMeta.accentText}`}>
                  {stageMeta.label} · {getGradeLabel(grade)}
                </p>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {stage === 'cambridge'
                    ? `Thư viện Luyện nói ${getGradeLabel(grade)}`
                    : `Chương trình học ${getGradeLabel(grade)} (4 kỹ năng)`}
                </h1>
                <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-300">
                  {stage === 'cambridge'
                    ? `48 bài luyện nói chuẩn định dạng ${getGradeLabel(grade)} chia theo 4 Parts và 20 chủ đề.`
                    : `Học liệu bám sát khung GDPT 2018 (ưu tiên Global Success), gồm Từ vựng, Phát âm, Ngữ pháp, Listening, Speaking, Reading & Writing.`}
                </p>
              </div>

              {/* Search & Filters */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm Unit, chủ đề, mã bài..."
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-[15px] w-60 text-slate-900 dark:text-white"
                  />
                </div>

                {stage === 'cambridge' ? (
                  <select
                    value={topicFilter}
                    onChange={(e) => setTopicFilter(e.target.value as TopicId | 'all')}
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-[15px] font-medium text-slate-800 dark:text-slate-100"
                  >
                    <option value="all">Tất cả 20 chủ đề</option>
                    {ALL_TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAllStageGrades((v) => !v)}
                    className={`rounded-xl border px-3.5 py-2 text-[15px] font-bold transition-colors ${
                      showAllStageGrades
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {showAllStageGrades ? `Đang xem toàn cấp ${stageMeta.label}` : `Xem toàn cấp ${stageMeta.label}`}
                  </button>
                )}

                {anyLearningFilterActive && (
                  <button
                    type="button"
                    onClick={resetCambridgeFilters}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-3.5 py-2 text-sm font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100"
                  >
                    <RotateCcw className="h-4 w-4" /> Xóa các bộ lọc đang áp dụng
                  </button>
                )}
              </div>
            </div>

            {/* Sub-filter bar (Cambridge 4 Parts OR K-12 Skills) */}
            {stage === 'cambridge' && activeCambridgeLevel ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPartFilter('all')}
                  className={`rounded-lg px-3.5 py-2 text-sm font-bold ${
                    partFilter === 'all'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  Tất cả 4 Parts
                </button>
                {([1, 2, 3, 4] as CambridgePart[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPartFilter(p)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-bold ${
                      partFilter === p
                        ? 'bg-amber-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    Part {p}: {LEVEL_META[activeCambridgeLevel].parts[p].titleVi}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                {SKILL_FILTERS.map((sf) => (
                  <button
                    key={sf.id}
                    type="button"
                    onClick={() => setSkillFilter(sf.id)}
                    className={`rounded-lg px-3.5 py-2 text-sm font-bold ${
                      skillFilter === sf.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {sf.label}
                  </button>
                ))}
              </div>
            )}

            {/* Results Grid */}
            {stage === 'cambridge' ? (
              <>
                <p className="text-[15px] font-medium text-slate-600 dark:text-slate-300">
                  Hiển thị <strong className="text-slate-900 dark:text-white">{filteredCambridgeLessons.length}</strong> bài luyện nói tương tác.
                </p>
                {filteredCambridgeLessons.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
                    <p className="text-lg font-bold text-slate-800 dark:text-white">
                      Không tìm thấy bài học phù hợp với bộ lọc hiện tại.
                    </p>
                    <button
                      type="button"
                      onClick={resetCambridgeFilters}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
                    >
                      Xóa các bộ lọc đang áp dụng
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredCambridgeLessons.map((lesson) => (
                      <LessonCard
                        key={lesson.id}
                        id={lesson.id}
                        code={lesson.code}
                        title={lesson.title}
                        subtitle={lesson.titleVi}
                        gradeLabel={LEVEL_META[lesson.level].fullName}
                        unitLabel={`Part ${lesson.part}`}
                        skillLabel={lesson.topic}
                        durationMinutes={lesson.durationMinutes}
                        illustrationSpec={lesson.illustration}
                        isCompleted={progress.completedLessonIds.includes(lesson.id)}
                        isFavorite={progress.favoriteLessonIds.includes(lesson.id)}
                        canEdit={role === 'teacher'}
                        onOpen={() => openCambridgeLesson(lesson)}
                        onPresent={() => openPresentation(lesson, 'speaking')}
                        onEdit={() => openLessonInEditor(lesson)}
                        onToggleFavorite={() => toggleLessonFavorite(lesson.id)}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="text-[15px] font-medium text-slate-600 dark:text-slate-300">
                  Hiển thị <strong className="text-slate-900 dark:text-white">{filteredK12Units.length}</strong> bài học (Units) 4 kỹ năng cho{' '}
                  <strong>{showAllStageGrades ? `toàn cấp ${stageMeta.label}` : getGradeLabel(grade)}</strong>.
                </p>
                {filteredK12Units.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
                    <p className="text-lg font-bold text-slate-800 dark:text-white">
                      Không tìm thấy Unit nào khớp từ khóa "{searchQuery}".
                    </p>
                    <button
                      type="button"
                      onClick={resetCambridgeFilters}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
                    >
                      Xóa các bộ lọc đang áp dụng
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredK12Units.map((unit) => (
                      <LessonCard
                        key={unit.id}
                        id={unit.id}
                        code={unit.code}
                        title={unit.title}
                        subtitle={unit.titleVi}
                        gradeLabel={getGradeLabel(unit.grade)}
                        unitLabel={unit.cefrTarget}
                        skillLabel={unit.topic}
                        durationMinutes={unit.durationMinutes}
                        imageUrl={unit.heroImage}
                        isCompleted={progress.completedLessonIds.includes(unit.id)}
                        isFavorite={progress.favoriteLessonIds.includes(unit.id)}
                        onOpen={() => openK12Unit(unit)}
                        onToggleFavorite={() => toggleLessonFavorite(unit.id)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ) : route === 'virtual-world' ? (
          /* ================================================================= */
          /* ENGLISH VIRTUAL WORLD 2D/3D (30 ENVIRONMENTS)                     */
          /* ================================================================= */
          <Suspense fallback={<ModuleLoaderFallback label="Đang khởi tạo Không gian Thực hành 2D/3D..." />}>
            <VirtualWorldStudio
              initialEnvId={selectedWorldEnvId}
              ttsAccent={ttsAccent}
              ttsRate={ttsRate}
            />
          </Suspense>
        ) : route === 'games' ? (
          /* ================================================================= */
          /* 40 INTERACTIVE CLASSROOM GAMES                                    */
          /* ================================================================= */
          <Suspense fallback={<ModuleLoaderFallback label="Đang tải Kho 40 Trò chơi tương tác..." />}>
            <GamesHub allLessons={allLessons} />
          </Suspense>
        ) : route === 'assessment' ? (
          /* ================================================================= */
          /* ASSESSMENT CENTER (BANK, GENERATOR, MATRIX, EXAMS, CAMBRIDGE)     */
          /* ================================================================= */
          <Suspense fallback={<ModuleLoaderFallback label="Đang tải Trung tâm Kiểm tra – Đánh giá..." />}>
            <AssessmentCenter allCambridgeLessons={allLessons} />
          </Suspense>
        ) : route === 'teacher-tools' ? (
          /* ================================================================= */
          /* TEACHER TOOLS SUITE (EDITOR, CLASSROOM, ASSET MANAGER, PRESENT)   */
          /* ================================================================= */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-sm font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Công cụ giáo viên · Smart Classroom Suite
                </p>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  Soạn bài, Quản lý lớp học, Thư viện Học liệu & Trình chiếu
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'editor' as const, label: 'Soạn bài giảng', icon: Edit3 },
                  { id: 'classroom' as const, label: 'Quản lý lớp học', icon: Users },
                  { id: 'assets' as const, label: `Kho Học liệu (${ASSET_REGISTRY.length})`, icon: Images },
                  { id: 'present' as const, label: 'Trình chiếu & 2 thiết bị', icon: Presentation },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTeacherTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-[15px] font-bold transition-colors ${
                        teacherTab === tab.id
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4" /> {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {teacherTab === 'editor' ? (
              <Suspense fallback={<ModuleLoaderFallback label="Đang tải Trình soạn bài..." />}>
                <LessonEditor
                  allLessons={allLessons}
                  initialLesson={editorSeedLesson}
                  onLessonsChanged={reloadCustomLessons}
                  onPreviewLesson={(les) => openCambridgeLesson(les)}
                  onPresentLesson={(les) => openPresentation(les, 'speaking')}
                />
              </Suspense>
            ) : teacherTab === 'classroom' ? (
              <Suspense fallback={<ModuleLoaderFallback label="Đang tải Quản lý lớp học..." />}>
                <ClassroomManager
                  role={role}
                  allLessons={allLessons}
                  onOpenLesson={(les) => openCambridgeLesson(les)}
                />
              </Suspense>
            ) : teacherTab === 'assets' ? (
              /* ASSET MANAGER GALLERY */
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={assetSearch}
                        onChange={(e) => setAssetSearch(e.target.value)}
                        placeholder="Tìm tranh theo chủ đề..."
                        className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 py-2 pl-9 pr-3 text-[15px] w-64"
                      />
                    </div>
                    <select
                      value={assetStageFilter}
                      onChange={(e) => setAssetStageFilter(e.target.value as EducationStage | 'all')}
                      className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-[15px] font-medium"
                    >
                      <option value="all">Tất cả cấp học</option>
                      <option value="upper-secondary">THPT (Semi-realistic 3D)</option>
                      <option value="lower-secondary">THCS (Stylized 3D)</option>
                      <option value="primary">Tiểu học (3D Cartoon)</option>
                      <option value="cambridge">Cambridge</option>
                    </select>
                  </div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                    Tổng <strong>{filteredAssets.length}</strong> học liệu hình ảnh chuẩn 16:9 (Asset Manager cục bộ)
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredAssets.map((asset) => (
                    <article
                      key={asset.id}
                      className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col"
                    >
                      <div className="aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img src={asset.path} alt={asset.nameVi} className="h-full w-full object-cover" loading="lazy" />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1">
                          <p className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                            {asset.styleTier} · {asset.topic}
                          </p>
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">{asset.nameVi}</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Mã bài gắn kết: {asset.lessonIds.join(', ')} · {asset.license}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setTeacherTab('editor');
                          }}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 py-2 text-sm font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          Dùng tranh này trong Trình soạn bài
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ) : (
              /* PRESENTATION & DUAL-DEVICE LAUNCHPAD */
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Phòng trình chiếu 16:9 & Thử ngay trên máy tính (2 cửa sổ thật)
                  </h2>
                  <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    Mở màn hình trình chiếu 16:9 trên máy tính/máy chiếu, tự động tạo mã phòng 6 số và kết nối thật qua WebSocket Signaling / WebRTC. Bên trong có nút <strong>THỬ NGAY TRÊN MÁY TÍNH</strong> mở cửa sổ điều khiển thứ 2 ngay lập tức.
                  </p>
                  <button
                    type="button"
                    onClick={() => openPresentation(allLessons[0], 'home')}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-base font-bold text-white hover:bg-indigo-700"
                  >
                    <Laptop className="h-5 w-5" /> THỬ NGAY TRÊN MÁY TÍNH
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Mở bộ điều khiển trên điện thoại (Mobile Remote & Smart Camera)
                  </h2>
                  <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    Quét mã QR hoặc nhập mã phòng 6 số để điều khiển slide, chụp ảnh vở học sinh truyền trực tiếp lên máy chiếu, bật camera trực tiếp và thưởng sao Exit Ticket mà không cần cấu hình biến môi trường.
                  </p>
                  <button
                    type="button"
                    onClick={() => setRoute('remote')}
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-base font-bold text-white hover:bg-orange-700"
                  >
                    <Smartphone className="h-5 w-5" /> KẾT NỐI ĐIỆN THOẠI
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ================================================================= */
          /* USER GUIDE                                                        */
          /* ================================================================= */
          <Suspense fallback={<ModuleLoaderFallback label="Đang tải Hướng dẫn sử dụng..." />}>
            <UserGuide />
          </Suspense>
        )}
      </main>

      {/* =================================================================== */}
      {/* MANDATORY OFFICIAL COPYRIGHT FOOTER                                 */}
      {/* =================================================================== */}
      <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="text-base font-bold text-white">
              Copyright © 2026 – Phát triển bởi Thầy Hồ Nguyễn Đa Thiện.
            </p>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              ENGLISH SMART – Hệ thống học tiếng Anh thông minh (Tiểu học Lớp 1–5 · THCS Lớp 6–9 · THPT Lớp 10–12 · Cambridge Starters, Movers, Flyers). Các học liệu bổ trợ, ma trận đề và đề thi thử là tài nguyên giáo dục độc lập phục vụ giảng dạy và tự học, không thay thế sách giáo khoa chính thức hay chứng chỉ Cambridge Assessment English.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold shrink-0">
            <button
              type="button"
              onClick={() => navigate('guide')}
              className="hover:text-white underline-offset-4 hover:underline"
            >
              Hướng dẫn
            </button>
            <button
              type="button"
              onClick={() => setPwaModalTab('install')}
              className="hover:text-white underline-offset-4 hover:underline"
            >
              Cài app & Gói Offline
            </button>
            <button
              type="button"
              onClick={() => setPwaModalTab('backup')}
              className="hover:text-white underline-offset-4 hover:underline"
            >
              Sao lưu JSON
            </button>
          </div>
        </div>
      </footer>

      {/* PWA Install, Offline Packs & JSON Backup Modal */}
      {pwaModalTab && (
        <PWAInstallModal
          initialTab={pwaModalTab}
          isInstallable={pwa.isInstallable}
          isInstalled={pwa.isInstalled}
          isOnline={pwa.isOnline}
          platform={pwa.platform}
          updateAvailable={pwa.updateAvailable}
          onInstall={pwa.install}
          onApplyUpdate={pwa.applyUpdate}
          onDataRestored={reloadCustomLessons}
          onSignalingUrlSaved={setCustomSignalingUrl}
          onClose={() => setPwaModalTab(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GradeProvider>
        <EnglishSmartAppContent />
      </GradeProvider>
    </ErrorBoundary>
  );
}
