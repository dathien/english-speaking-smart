import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Box,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  ClipboardCheck,
  Download,
  Gamepad2,
  GraduationCap,
  Home,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Users,
  WifiOff,
  Wrench,
  X,
} from 'lucide-react';
import type { CambridgeLevel, MainRoute, UserRole } from '../types';
import { CAMBRIDGE_LEVELS_ORDER, LEVEL_META } from '../data/assets';

export interface ContextualNavItem {
  id: string;
  label: string;
  tooltip?: string;
  active: boolean;
  highlight?: boolean;
  onClick: () => void;
}

export interface BreadcrumbSegment {
  label: string;
  onClick?: () => void;
}

interface AppHeaderProps {
  route: MainRoute;
  level: CambridgeLevel;
  role: UserRole;
  theme: 'light' | 'dark';
  isOnline: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigateRoute: (nextRoute: MainRoute) => void;
  onSelectLevel: (nextLevel: CambridgeLevel) => void;
  onResetDefaultPET: () => void;
  onSelectRole: (role: UserRole) => void;
  onToggleTheme: () => void;
  onOpenOfflineModal: () => void;
  contextualLabel?: string;
  contextualItems: ContextualNavItem[];
  breadcrumbs: BreadcrumbSegment[];
}

const ROLE_LABELS: Record<UserRole, string> = {
  teacher: 'Giáo viên',
  student: 'Học sinh',
  parent: 'Phụ huynh',
};

const PRIMARY_NAV_ITEMS: Array<{
  id: MainRoute;
  label: string;
  tooltip: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'home',
    label: 'Trang chủ',
    tooltip: 'Trang chủ ENGLISH SMART – Tổng quan lộ trình Cambridge English',
    icon: Home,
  },
  {
    id: 'learning',
    label: 'Học tập',
    tooltip: 'Trung tâm Học tập – 30 Chủ đề & 312 Bộ luyện Speaking Cambridge',
    icon: BookOpen,
  },
  {
    id: 'virtual-world',
    label: 'Lab 2D/3D',
    tooltip: 'Phòng thực hành tương tác 30 Môi trường 2D/3D tiếng Anh',
    icon: Box,
  },
  {
    id: 'games',
    label: 'Trò chơi',
    tooltip: '40 Trò chơi tiếng Anh Cambridge tương tác trên lớp',
    icon: Gamepad2,
  },
  {
    id: 'exam-prep',
    label: 'Luyện thi',
    tooltip: 'Luyện thi Cambridge Mock Test, Ngân hàng câu hỏi & Trộn đề',
    icon: ClipboardCheck,
  },
  {
    id: 'teacher-tools',
    label: 'Công cụ GV',
    tooltip: 'Công cụ Giáo viên – Soạn bài, Trình chiếu, Smart Camera, SCORM & Dữ liệu',
    icon: Wrench,
  },
  {
    id: 'classroom',
    label: 'Lớp học',
    tooltip: 'Quản lý lớp học, học sinh, giao bài, Rubric Speaking & Báo cáo',
    icon: Users,
  },
];

export const AppHeader: React.FC<AppHeaderProps> = ({
  route,
  level,
  role,
  theme,
  isOnline,
  collapsed,
  onToggleCollapse,
  onNavigateRoute,
  onSelectLevel,
  onResetDefaultPET,
  onSelectRole,
  onToggleTheme,
  onOpenOfflineModal,
  contextualLabel,
  contextualItems,
  breadcrumbs,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Browser iframe may restrict fullscreen API; fail silently
    }
  };

  const activeMeta = LEVEL_META[level];

  // Smart collapsed mode for focused practice or presentation
  if (collapsed) {
    return (
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-4 py-2 flex items-center justify-between gap-3 min-h-[48px]">
          <div className="flex items-center gap-2.5 min-w-0 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => onNavigateRoute('home')}
              className="inline-flex items-center gap-2 text-[16px] font-extrabold text-[#162C53] dark:text-white whitespace-nowrap shrink-0"
            >
              <GraduationCap className="h-5 w-5 text-indigo-600 shrink-0" />
              <span>ENGLISH SMART</span>
            </button>
            <span aria-hidden="true" className="text-slate-400 shrink-0">·</span>
            <span className="text-[15px] font-bold text-indigo-700 dark:text-indigo-400 whitespace-nowrap shrink-0">
              {activeMeta.shortName} – {activeMeta.cefr}
            </span>
            {breadcrumbs.length > 1 && (
              <>
                <span aria-hidden="true" className="text-slate-400 shrink-0">·</span>
                <span className="text-[15px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                  {breadcrumbs[breadcrumbs.length - 1]?.label}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 shrink-0"
            >
              {isFullscreen ? <Minimize2 className="h-[18px] w-[18px]" /> : <Maximize2 className="h-[18px] w-[18px]" />}
            </button>
            <button
              type="button"
              onClick={onToggleCollapse}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-[10px] bg-[#162C53] dark:bg-indigo-600 text-[15px] font-bold text-white hover:bg-slate-800 dark:hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              <ChevronDown className="h-[18px] w-[18px] shrink-0" />
              <span>Hiện Header</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xs">
      {/* ==================== TIER 1: BRANDING & UTILITIES (min-h 60-64px, NO main menu here) ==================== */}
      <div className="mx-auto max-w-[1440px] px-3 sm:px-5">
        <div className="flex min-h-[62px] py-2 items-center justify-between gap-3">
          {/* Left: Brand Logo + Title (20-22px) + Cambridge subtitle */}
          <button
            type="button"
            onClick={() => {
              onNavigateRoute('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 text-left min-w-0 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-[10px]"
          >
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-[10px] bg-[#162C53] text-white shrink-0 shadow-xs">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div className="leading-tight min-w-0">
              <span className="block text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#162C53] dark:text-white whitespace-nowrap">
                ENGLISH SMART
              </span>
              <span className="hidden xs:block sm:block text-[13px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                Cambridge English · Pre A1 – C1
              </span>
            </div>
          </button>

          {/* Right: Role Switcher + Offline + Theme + Settings + Fullscreen + Collapse + Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Desktop/Laptop Role Switcher (3 roles, min 15px, single-line) */}
            <div
              className="hidden lg:inline-flex items-center gap-1 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1 shrink-0"
              role="group"
              aria-label="Chọn vai trò sử dụng"
            >
              {(['teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onSelectRole(r)}
                  className={`min-h-[36px] px-3 rounded-[8px] text-[15px] font-bold whitespace-nowrap shrink-0 transition ${
                    role === r
                      ? 'bg-white dark:bg-slate-700 text-[#162C53] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {ROLE_LABELS[r]}
                </button>
              ))}
            </div>

            {/* Offline / PWA Button */}
            <button
              type="button"
              onClick={onOpenOfflineModal}
              title="Cài ứng dụng dùng Offline & Quản lý gói dữ liệu Cambridge"
              className={`hidden sm:inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-[10px] border text-[15px] font-bold whitespace-nowrap shrink-0 transition ${
                isOnline
                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/70'
                  : 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
              }`}
            >
              {isOnline ? (
                <Download className="h-[18px] w-[18px] shrink-0" />
              ) : (
                <WifiOff className="h-[18px] w-[18px] shrink-0" />
              )}
              <span>{isOnline ? 'Offline' : 'Đang Offline'}</span>
            </button>

            {/* Settings Icon Button */}
            <button
              type="button"
              onClick={() => {
                onNavigateRoute('settings');
                setMobileMenuOpen(false);
              }}
              title="Cài đặt hệ thống (Giọng đọc, Đồ họa 3D, Kết nối & Sao lưu)"
              aria-label="Cài đặt hệ thống"
              className={`inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[10px] border transition shrink-0 ${
                route === 'settings'
                  ? 'border-[#162C53] bg-[#162C53] text-white dark:border-indigo-500 dark:bg-indigo-600'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Settings className="h-5 w-5 shrink-0" />
            </button>

            {/* Fullscreen Icon Button (Desktop/Tablet) */}
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title={isFullscreen ? 'Thoát chế độ toàn màn hình' : 'Chế độ toàn màn hình'}
              aria-label="Chế độ toàn màn hình"
              className="hidden sm:inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0"
            >
              {isFullscreen ? (
                <Minimize2 className="h-5 w-5 shrink-0" />
              ) : (
                <Maximize2 className="h-5 w-5 shrink-0" />
              )}
            </button>

            {/* Light / Dark Theme Icon Button */}
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
              aria-label="Chuyển đổi giao diện Sáng/Tối"
              className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0"
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 shrink-0" />
              ) : (
                <Moon className="h-5 w-5 shrink-0" />
              )}
            </button>

            {/* Smart Collapse Header Button (Desktop/Tablet) */}
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Thu gọn Header để có thêm không gian thực hành / trình chiếu"
              aria-label="Thu gọn Header"
              className="hidden md:inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition shrink-0"
            >
              <ChevronUp className="h-5 w-5 shrink-0" />
            </button>

            {/* Mobile Hamburger Menu Button (< md) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Mở menu điều hướng"
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shrink-0"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer (< md): Full Primary Navigation + Role Switcher + Offline */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 py-3 space-y-3">
            <nav className="grid grid-cols-1 xs:grid-cols-2 gap-2" aria-label="Menu di động">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.tooltip}
                    onClick={() => {
                      onNavigateRoute(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 min-h-[44px] px-4 rounded-[10px] text-[15px] font-bold whitespace-nowrap transition ${
                      active
                        ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-bold text-slate-600 dark:text-slate-300">Vai trò:</span>
                {(['teacher', 'student', 'parent'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onSelectRole(r)}
                    className={`min-h-[40px] px-3.5 rounded-[10px] text-[15px] font-bold whitespace-nowrap ${
                      role === r
                        ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {ROLE_LABELS[r]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onOpenOfflineModal();
                  setMobileMenuOpen(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-[10px] bg-emerald-700 px-4 text-[15px] font-bold text-white"
              >
                <Download className="h-[18px] w-[18px]" />
                <span>Cài ứng dụng dùng Offline</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==================== TIER 2: PRIMARY NAVIGATION BAR (min-h 48-52px, single-line >=15px) ==================== */}
      <div className="hidden md:block border-t border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-5">
          <nav
            className="flex min-h-[50px] py-1.5 items-center gap-2 sm:gap-2.5 overflow-x-auto nav-scroll-row"
            aria-label="Menu điều hướng chính"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = route === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.tooltip}
                  onClick={() => onNavigateRoute(item.id)}
                  className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 sm:px-4 rounded-[10px] text-[15px] font-bold whitespace-nowrap shrink-0 transition ${
                    active
                      ? 'bg-[#162C53] text-white dark:bg-indigo-600 shadow-xs'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#162C53] dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-[19px] w-[19px] shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {/* Role switcher compact fallback for Tablet md..lg where Tier 1 hides segmented roles */}
            <div className="lg:hidden ml-auto flex items-center gap-1.5 pl-3 border-l border-slate-200 dark:border-slate-800 shrink-0">
              <select
                aria-label="Chọn vai trò"
                value={role}
                onChange={(e) => onSelectRole(e.target.value as UserRole)}
                className="min-h-[40px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-[15px] font-bold text-slate-800 dark:text-slate-100"
              >
                <option value="teacher">Vai trò: Giáo viên</option>
                <option value="student">Vai trò: Học sinh</option>
                <option value="parent">Vai trò: Phụ huynh</option>
              </select>
            </div>
          </nav>
        </div>
      </div>

      {/* ==================== TIER 3: 7 DIRECT CAMBRIDGE LEVELS (No dropdown on desktop, horizontal scroll) ==================== */}
      <div className="border-t border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/75">
        <div className="mx-auto max-w-[1440px] px-3 sm:px-5">
          <div
            className="flex min-h-[50px] py-1.5 items-center gap-2 overflow-x-auto nav-scroll-row"
            role="tablist"
            aria-label="7 cấp độ Cambridge English"
          >
            {CAMBRIDGE_LEVELS_ORDER.map((lv) => {
              const meta = LEVEL_META[lv];
              const isActive = level === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  title={`${meta.fullName} (${meta.cefr}) – ${meta.examOverviewVi}`}
                  onClick={() => onSelectLevel(lv)}
                  className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-[10px] text-[15px] font-bold whitespace-nowrap shrink-0 transition ${
                    isActive
                      ? 'bg-[#162C53] text-white dark:bg-indigo-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
                  }`}
                >
                  <span>
                    {meta.shortName} – {meta.cefr}
                  </span>
                </button>
              );
            })}

            {level !== 'pet' && (
              <button
                type="button"
                onClick={onResetDefaultPET}
                title="Khôi phục cấp độ mặc định PET – B1"
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-[10px] border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/50 text-[15px] font-bold text-indigo-800 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 whitespace-nowrap shrink-0 ml-auto"
              >
                <RotateCcw className="h-[18px] w-[18px] shrink-0" />
                <span>Mặc định PET – B1</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ==================== CONTEXTUAL NAVIGATION BAR (Only rendered when active route requires it) ==================== */}
      {contextualItems.length > 0 && (
        <div className="border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/95">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-5">
            <div className="flex min-h-[48px] py-1.5 items-center gap-2 overflow-x-auto nav-scroll-row">
              {contextualLabel && (
                <span className="text-[15px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 pr-1">
                  {contextualLabel}:
                </span>
              )}
              {contextualItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  title={item.tooltip || item.label}
                  onClick={item.onClick}
                  className={`inline-flex items-center min-h-[40px] px-3.5 rounded-[10px] text-[15px] font-bold whitespace-nowrap shrink-0 transition ${
                    item.active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : item.highlight
                        ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-800 dark:text-violet-200 border border-violet-200 dark:border-violet-800 hover:bg-violet-100'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== BREADCRUMB BAR ==================== */}
      {breadcrumbs.length > 0 && (
        <div className="border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/60">
          <div className="mx-auto max-w-[1440px] px-3 sm:px-5 py-1.5 flex items-center justify-between gap-3">
            <nav
              aria-label="Đường dẫn điều hướng"
              className="flex items-center gap-1.5 min-w-0 overflow-x-auto no-scrollbar text-[14px] sm:text-[15px]"
            >
              {breadcrumbs.map((seg, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${seg.label}-${idx}`}>
                    {idx > 0 && (
                      <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                    {seg.onClick && !isLast ? (
                      <button
                        type="button"
                        onClick={seg.onClick}
                        className="font-semibold text-slate-600 dark:text-slate-300 hover:text-[#162C53] dark:hover:text-white whitespace-nowrap shrink-0"
                      >
                        {seg.label}
                      </button>
                    ) : (
                      <span
                        className={`whitespace-nowrap shrink-0 ${
                          isLast
                            ? 'font-bold text-[#162C53] dark:text-white'
                            : 'font-semibold text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {seg.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={onToggleCollapse}
              className="md:hidden text-[14px] font-bold text-indigo-700 dark:text-indigo-400 whitespace-nowrap shrink-0"
            >
              Thu gọn
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
