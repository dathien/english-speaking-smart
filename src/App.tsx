import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Database,
  Download,
  Edit3,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Home,
  Menu,
  Play,
  Presentation,
  RefreshCw,
  Search,
  Smartphone,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import type { CambridgeLevel, CambridgePart, Lesson, LessonStage, MainRoute, TopicId, UserRole } from './types';
import { GENERATED_ILLUSTRATIONS, LEVEL_META } from './data/assets';
import { ALL_TOPICS, getLessonStats, mergeLessonsWithCustom } from './data/lessonIndex';
import { DEFAULT_SETTINGS, db, ensureInitialLocalData } from './engines/StorageEngine';
import { SceneIllustration } from './engines/IllustrationEngine';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LessonWorkspace } from './components/LessonWorkspace';
import { GamesHub } from './components/games/GamesHub';
import { PresentationStudio } from './components/PresentationStudio';
import { MobileRemoteView } from './components/MobileRemoteView';
import { LessonEditor } from './components/LessonEditor';
import { MockTestCenter } from './components/MockTestCenter';
import { ClassroomManager } from './components/ClassroomManager';
import { UserGuide } from './components/UserGuide';
import { PWAInstallModal, type SettingsModalTab } from './components/PWAInstallModal';

const ROLE_LABELS: Record<UserRole, string> = {
  teacher: 'Giáo viên',
  student: 'Học sinh',
  parent: 'Phụ huynh',
};

function getInitialRouteFromLocation(): { route: MainRoute; roomCode: string } {
  if (typeof window === 'undefined') return { route: 'home', roomCode: '' };
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const room = params.get('room') || '';
  if (path.startsWith('/remote') || room) {
    return { route: 'remote', roomCode: room };
  }
  return { route: 'home', roomCode: '' };
}

function EnglishSpeakingSmartApp() {
  const initialLoc = useMemo(() => getInitialRouteFromLocation(), []);
  const [route, setRoute] = useState<MainRoute>(initialLoc.route);
  const [initialRoomCode, setInitialRoomCode] = useState(initialLoc.roomCode);

  const [role, setRole] = useState<UserRole>('teacher');
  const [customSignalingUrl, setCustomSignalingUrl] = useState('');
  const [customLessons, setCustomLessons] = useState<Lesson[]>([]);
  const [ready, setReady] = useState(false);

  // Level Library State
  const [partFilter, setPartFilter] = useState<CambridgePart | 'all'>('all');
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active Lesson / Editor / Presentation Overlays
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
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
        setCustomSignalingUrl(settings.customSignalingUrl || '');
      }
      setCustomLessons(customs);
      setReady(true);
    })();
  }, []);

  const allLessons = useMemo(() => mergeLessonsWithCustom(customLessons), [customLessons]);
  const stats = useMemo(() => getLessonStats(allLessons), [allLessons]);

  const handleRoleChange = async (nextRole: UserRole) => {
    setRole(nextRole);
    const existing = (await db.appSettings.get('default')) || DEFAULT_SETTINGS;
    await db.appSettings.put({ ...existing, role: nextRole });
  };

  const navigate = (nextRoute: MainRoute) => {
    setRoute(nextRoute);
    setActiveLesson(null);
    setMobileNavOpen(false);
    if (nextRoute === 'starters' || nextRoute === 'movers' || nextRoute === 'flyers') {
      setPartFilter('all');
      setTopicFilter('all');
      setSearchQuery('');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPresentation = (lesson?: Lesson, stage: LessonStage = 'speaking') => {
    const target = lesson || activeLesson || allLessons[0];
    if (target) {
      setPresentationConfig({ lesson: target, stage });
    }
  };

  const openLessonInEditor = (lesson: Lesson) => {
    setEditorSeedLesson(lesson);
    setActiveLesson(null);
    setRoute('editor');
  };

  // Dedicated standalone mobile remote route (opened by QR scan or "Kết nối điện thoại")
  if (route === 'remote') {
    return (
      <MobileRemoteView
        initialRoomCode={initialRoomCode}
        customSignalingUrl={customSignalingUrl}
        onExit={() => {
          setInitialRoomCode('');
          if (window.location.pathname.startsWith('/remote')) {
            window.history.replaceState({}, '', '/');
          }
          setRoute('home');
        }}
      />
    );
  }

  // Dedicated fullscreen-ready Presentation Studio
  if (presentationConfig) {
    return (
      <PresentationStudio
        lessons={allLessons}
        initialLesson={presentationConfig.lesson}
        initialStage={presentationConfig.stage}
        customSignalingUrl={customSignalingUrl}
        onExit={() => setPresentationConfig(null)}
      />
    );
  }

  const activeLevel: CambridgeLevel | null =
    route === 'starters' || route === 'movers' || route === 'flyers' ? route : null;

  const filteredLevelLessons = useMemo(() => {
    if (!activeLevel) return [];
    const q = searchQuery.trim().toLowerCase();
    return allLessons
      .filter((l) => l.level === activeLevel)
      .filter((l) => (partFilter === 'all' ? true : l.part === partFilter))
      .filter((l) => (topicFilter === 'all' ? true : l.topic === topicFilter))
      .filter(
        (l) =>
          !q ||
          l.title.toLowerCase().includes(q) ||
          l.titleVi.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q) ||
          l.topic.toLowerCase().includes(q)
      );
  }, [activeLevel, allLessons, partFilter, searchQuery, topicFilter]);

  const tier1Items: Array<{ id: MainRoute; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'home', label: 'Trang chủ', icon: Home },
    { id: 'starters', label: 'Starters', icon: BookOpen },
    { id: 'movers', label: 'Movers', icon: BookOpen },
    { id: 'flyers', label: 'Flyers', icon: BookOpen },
    { id: 'games', label: 'Trò chơi', icon: Gamepad2 },
    { id: 'mock-test', label: 'Thi thử', icon: ClipboardCheck },
    { id: 'editor', label: 'Soạn bài', icon: Edit3 },
    { id: 'classroom', label: 'Lớp học', icon: Users },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-slate-900">
      {/* Offline & Safe Update Banners */}
      {!pwa.isOnline && (
        <div className="flex items-center justify-center gap-2 bg-amber-100 border-b border-amber-200 px-4 py-2 text-sm font-semibold text-amber-950">
          <WifiOff className="h-4 w-4" />
          Đang hoạt động ngoại tuyến (Offline Mode) — Toàn bộ 144 bài học, 20 trò chơi và dữ liệu lớp học vẫn dùng bình thường.
        </div>
      )}

      {pwa.updateAvailable && (
        <div className="flex flex-wrap items-center justify-center gap-3 bg-[#162C53] px-4 py-2 text-sm font-semibold text-white">
          <span>Đã có phiên bản mới của ENGLISH SPEAKING SMART (không làm mất dữ liệu cục bộ).</span>
          <button
            type="button"
            onClick={pwa.applyUpdate}
            className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1 text-sm font-bold text-white hover:bg-orange-500"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Cập nhật ngay
          </button>
        </div>
      )}

      {/* TIER 1 HEADER */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-[#162C53] text-white shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          {/* Brand Identity */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 font-extrabold text-white shadow-xs">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-base sm:text-lg font-extrabold leading-tight tracking-tight text-white whitespace-nowrap">
                ENGLISH SPEAKING SMART
              </p>
              <p className="text-xs font-medium text-teal-200 whitespace-nowrap">
                Starters · Movers · Flyers
              </p>
            </div>
          </button>

          {/* Desktop 8-Item Single-Line Primary Nav */}
          <nav className="hidden xl:flex items-center gap-1" aria-label="Menu chính">
            {tier1Items.map((item) => {
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`rounded-lg px-3 py-2 text-base font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active ? 'bg-orange-600 text-white' : 'text-slate-100 hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Role Switcher (3 Roles Only — No Guest Mode) + Mobile Menu Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center rounded-lg bg-white/10 p-0.5">
              {(['teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => void handleRoleChange(r)}
                  className={`rounded-md px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                    role === r ? 'bg-teal-500 text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {ROLE_LABELS[r]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="xl:hidden rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
              aria-label="Mở menu điều hướng"
            >
              {mobileNavOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        {mobileNavOpen && (
          <div className="border-t border-white/15 bg-[#0F1B33] px-4 py-4 space-y-4 xl:hidden">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {tier1Items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`rounded-xl px-3 py-2.5 text-left text-base font-bold ${
                    route === item.id ? 'bg-orange-600 text-white' : 'bg-white/10 text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 sm:hidden">
              <span className="text-sm text-slate-300">Vai trò:</span>
              {(['teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => void handleRoleChange(r)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-bold ${
                    role === r ? 'bg-teal-500 text-slate-950' : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {ROLE_LABELS[r]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TIER 2 CONTEXTUAL BAR + 5 SECONDARY CLASSROOM TOOLS */}
        <div className="border-t border-slate-200 bg-white text-slate-800">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
            {/* Contextual Left Side */}
            <div className="flex flex-wrap items-center gap-1.5">
              {activeLevel && !activeLesson ? (
                <>
                  <button
                    type="button"
                    onClick={() => setPartFilter('all')}
                    className={`rounded-lg px-3 py-1.5 text-sm font-bold whitespace-nowrap ${
                      partFilter === 'all' ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Tất cả 4 Parts
                  </button>
                  {([1, 2, 3, 4] as CambridgePart[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPartFilter(p)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-bold whitespace-nowrap ${
                        partFilter === p ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      Part {p}: {LEVEL_META[activeLevel].parts[p].titleVi}
                    </button>
                  ))}
                </>
              ) : (
                <p className="text-sm font-semibold text-slate-600">
                  Vai trò đang dùng: <strong className="text-[#162C53]">{ROLE_LABELS[role]}</strong> · Hồ sơ cục bộ trên thiết bị · {stats.total} bài học sẵn sàng
                </p>
              )}
            </div>

            {/* Secondary Classroom Utility Actions */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => openPresentation()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#162C53] px-3 py-1.5 text-sm font-bold text-white hover:bg-slate-800 whitespace-nowrap"
              >
                <Presentation className="h-4 w-4 text-amber-300" /> Trình chiếu
              </button>
              <button
                type="button"
                onClick={() => setRoute('remote')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <Smartphone className="h-4 w-4 text-orange-600" /> Kết nối điện thoại
              </button>
              <button
                type="button"
                onClick={() => navigate('guide')}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold whitespace-nowrap ${
                  route === 'guide'
                    ? 'border-teal-600 bg-teal-50 text-teal-900'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <HelpCircle className="h-4 w-4 text-teal-700" /> Hướng dẫn
              </button>
              <button
                type="button"
                onClick={() => setPwaModalTab('install')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-orange-300 bg-orange-50 px-3 py-1.5 text-sm font-bold text-orange-900 hover:bg-orange-100 whitespace-nowrap"
              >
                <Download className="h-4 w-4" /> Cài đặt ứng dụng
              </button>
              <button
                type="button"
                onClick={() => setPwaModalTab('backup')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
              >
                <Database className="h-4 w-4 text-slate-600" /> Sao lưu dữ liệu
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
        {!ready ? (
          <div className="py-20 text-center text-lg font-semibold text-slate-600">
            Đang khởi tạo dữ liệu học liệu ENGLISH SPEAKING SMART...
          </div>
        ) : activeLesson ? (
          <LessonWorkspace
            lesson={activeLesson}
            role={role}
            onBack={() => setActiveLesson(null)}
            onOpenPresentation={(les, stg) => openPresentation(les, stg)}
            onDuplicateToEditor={role === 'teacher' ? openLessonInEditor : undefined}
          />
        ) : route === 'home' ? (
          /* HOME DASHBOARD */
          <div className="space-y-10">
            {/* Hero Section */}
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
              <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-6">
                  <p className="text-sm font-bold uppercase tracking-wider text-teal-700">
                    Cambridge Young Learners · Interactive Speaking & Smart Classroom
                  </p>
                  <h1 className="text-3xl sm:text-5xl font-extrabold leading-[1.12] tracking-tight text-[#162C53]">
                    Hệ thống luyện nói tiếng Anh thông minh cho lớp học hiện đại
                  </h1>
                  <p className="text-lg leading-relaxed text-slate-600">
                    Trọn bộ <strong>{stats.total} bài giảng tương tác</strong> chuẩn định dạng nói Pre A1 Starters, A1 Movers và A2 Flyers, tích hợp 20 trò chơi lớp học, trình chiếu 16:9, điều khiển bằng điện thoại và dùng hoàn toàn offline.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate('starters')}
                      className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3.5 text-base font-bold text-white hover:bg-orange-700"
                    >
                      <Play className="h-5 w-5" /> Bắt đầu khám phá bài học
                    </button>
                    <button
                      type="button"
                      onClick={() => openPresentation(allLessons[0], 'home')}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#162C53] px-5 py-3.5 text-base font-bold text-white hover:bg-slate-800"
                    >
                      <Presentation className="h-5 w-5 text-amber-300" /> Mở Trình chiếu lớp học
                    </button>
                    <button
                      type="button"
                      onClick={() => setPwaModalTab('install')}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-[#FAF9F6] px-5 py-3.5 text-base font-bold text-[#162C53] hover:bg-slate-100"
                    >
                      <Download className="h-5 w-5 text-teal-700" /> Cài ứng dụng – Sử dụng offline
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <img
                      src={GENERATED_ILLUSTRATIONS.heroClassroom}
                      alt="Lớp học luyện nói tiếng Anh tương tác ENGLISH SPEAKING SMART"
                      className="aspect-[16/10] w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 3 Cambridge Level Hubs */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#162C53]">
                    3 Cấp Độ Cambridge Young Learners Speaking
                  </h2>
                  <p className="text-base text-slate-600">
                    Mỗi cấp độ có đủ 4 Parts × 12 bài (48 bài chuẩn) phủ đủ 20 chủ đề giao tiếp tiểu học.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {(['starters', 'movers', 'flyers'] as CambridgeLevel[]).map((lv) => {
                  const meta = LEVEL_META[lv];
                  const count = stats.byLevel[lv];
                  return (
                    <article
                      key={lv}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
                    >
                      <div className="h-44 w-full overflow-hidden bg-slate-100">
                        <img src={meta.heroImage} alt={meta.fullName} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                        <div className="space-y-2">
                          <p className={`text-sm font-bold uppercase tracking-wide ${meta.textAccent}`}>
                            {meta.cefr} · {count} bài học · {meta.durationRange}
                          </p>
                          <h3 className="text-2xl font-extrabold text-[#162C53]">{meta.fullName}</h3>
                          <ul className="space-y-1 text-sm text-slate-600">
                            <li>1. {meta.parts[1].titleVi}</li>
                            <li>2. {meta.parts[2].titleVi}</li>
                            <li>3. {meta.parts[3].titleVi}</li>
                            <li>4. {meta.parts[4].titleVi}</li>
                          </ul>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(lv)}
                          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-bold text-white ${meta.buttonBg}`}
                        >
                          Vào kho bài {meta.name} <ArrowRight className="h-5 w-5" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Smart Classroom Modules Grid */}
            <section className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#162C53]">
                Hệ Sinh Thái Giảng Dạy & Luyện Tập Trực Tiếp
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    title: '20 Trò Chơi & Exit Ticket',
                    desc: '20 trò chơi luyện nói đúng chuẩn tiếng Anh, chia đội, đếm giờ và lật thẻ cuối tiết.',
                    action: 'Mở kho trò chơi',
                    onClick: () => navigate('games'),
                    accent: 'text-orange-700',
                  },
                  {
                    title: 'Phòng Thi Thử Cambridge',
                    desc: 'Mô phỏng trọn bộ 4 phần thi nói có Kịch bản Giám khảo, ghi âm và chấm Rubric.',
                    action: 'Vào phòng thi thử',
                    onClick: () => navigate('mock-test'),
                    accent: 'text-teal-700',
                  },
                  {
                    title: 'Soạn Bài & Nhập PDF/DOCX',
                    desc: 'Make My Own Copy từ 144 bài gốc, nhập PDF scan/Word/ảnh và xuất DOCX/PDF/Excel.',
                    action: 'Mở trình soạn bài',
                    onClick: () => navigate('editor'),
                    accent: 'text-blue-800',
                  },
                  {
                    title: 'Lớp Học, Smart Camera & Báo Cáo',
                    desc: 'Quản lý danh sách lớp, chụp vở học sinh chấm chữa trực tiếp và xuất báo cáo phụ huynh.',
                    action: 'Mở quản lý lớp',
                    onClick: () => navigate('classroom'),
                    accent: 'text-emerald-800',
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
                  >
                    <div className="space-y-2">
                      <h3 className={`text-xl font-extrabold ${card.accent}`}>{card.title}</h3>
                      <p className="text-base text-slate-600">{card.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={card.onClick}
                      className="inline-flex items-center gap-1.5 text-base font-bold text-[#162C53] hover:text-orange-600"
                    >
                      {card.action} <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : activeLevel ? (
          /* LEVEL LESSON LIBRARY (STARTERS / MOVERS / FLYERS) */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className={`text-sm font-bold uppercase tracking-wider ${LEVEL_META[activeLevel].textAccent}`}>
                  {LEVEL_META[activeLevel].cefr} · Thời lượng thi chuẩn {LEVEL_META[activeLevel].durationRange}
                </p>
                <h1 className="text-3xl font-extrabold text-[#162C53]">
                  Thư viện bài giảng {LEVEL_META[activeLevel].fullName}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tên bài, mã bài..."
                    className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-base w-56"
                  />
                </div>
                <select
                  value={topicFilter}
                  onChange={(e) => setTopicFilter(e.target.value as TopicId | 'all')}
                  className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base font-medium text-slate-800"
                >
                  <option value="all">Tất cả 20 chủ đề</option>
                  {ALL_TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p className="text-base font-medium text-slate-600">
              Hiển thị <strong className="text-[#162C53]">{filteredLevelLessons.length}</strong> bài học tương tác.
            </p>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredLevelLessons.map((lesson) => (
                <article
                  key={lesson.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <SceneIllustration spec={lesson.illustration} className="h-full w-full" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                    <div className="space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        {lesson.code} · Part {lesson.part} · {lesson.topic} · {lesson.durationMinutes} phút
                        {lesson.isCustom ? ' · Tự soạn' : ''}
                      </p>
                      <h2 className="text-lg font-extrabold text-[#162C53] leading-snug">{lesson.title}</h2>
                      <p className="text-sm text-slate-600">{lesson.titleVi}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveLesson(lesson)}
                        className={`flex-1 rounded-xl px-3.5 py-2 text-base font-bold text-white ${LEVEL_META[activeLevel].buttonBg}`}
                      >
                        Mở bài học
                      </button>
                      <button
                        type="button"
                        onClick={() => openPresentation(lesson, 'speaking')}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#162C53] hover:bg-slate-50"
                        title="Trình chiếu bài này"
                      >
                        <Presentation className="h-4 w-4 text-orange-600" /> Chiếu
                      </button>
                      {role === 'teacher' && (
                        <button
                          type="button"
                          onClick={() => openLessonInEditor(lesson)}
                          className="rounded-xl border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50"
                          title="Nhân bản / Soạn bài"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : route === 'games' ? (
          <GamesHub allLessons={allLessons} />
        ) : route === 'mock-test' ? (
          <MockTestCenter allLessons={allLessons} />
        ) : route === 'editor' ? (
          <LessonEditor
            allLessons={allLessons}
            initialLesson={editorSeedLesson}
            onLessonsChanged={reloadCustomLessons}
            onPreviewLesson={(les) => setActiveLesson(les)}
            onPresentLesson={(les) => openPresentation(les, 'speaking')}
          />
        ) : route === 'classroom' ? (
          <ClassroomManager
            role={role}
            allLessons={allLessons}
            onOpenLesson={(les) => setActiveLesson(les)}
          />
        ) : (
          <UserGuide />
        )}
      </main>

      {/* MANDATORY OFFICIAL FOOTER */}
      <footer className="mt-12 border-t border-slate-200 bg-[#162C53] text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-base font-bold text-white">
              Copyright © 2026 – Phát triển bởi Thầy Hồ Nguyễn Đa Thiện
            </p>
            <p className="mt-1 text-sm text-slate-300">
              ENGLISH SPEAKING SMART · Hệ thống luyện nói tiếng Anh thông minh (Cambridge Starters · Movers · Flyers). Ứng dụng giáo dục độc lập hỗ trợ giảng dạy và luyện tập, không phải sản phẩm chính thức của Cambridge Assessment English.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold shrink-0">
            <button type="button" onClick={() => navigate('guide')} className="hover:text-white underline-offset-4 hover:underline">
              Hướng dẫn (16 mục)
            </button>
            <button type="button" onClick={() => setPwaModalTab('install')} className="hover:text-white underline-offset-4 hover:underline">
              Cài đặt Offline
            </button>
            <button type="button" onClick={() => setPwaModalTab('backup')} className="hover:text-white underline-offset-4 hover:underline">
              Sao lưu JSON
            </button>
          </div>
        </div>
      </footer>

      {/* PWA Install & Backup Modal */}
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
      <EnglishSpeakingSmartApp />
    </ErrorBoundary>
  );
}
