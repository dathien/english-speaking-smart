import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Edit3,
  Gamepad2,
  Maximize2,
  Minimize2,
  RotateCcw,
  Star,
  Users,
  X,
} from 'lucide-react';
import type { CambridgeLevel, Lesson } from '../../types';
import { CAMBRIDGE_LEVELS_ORDER, LEVEL_META } from '../../data/assets';
import { useCambridge } from '../../context/CambridgeContext';
import { GAMES_CATALOG, type GameMetadata } from './GameDatasets';
import { CoreGamesSetA } from './CoreGamesSetA';
import { CoreGamesSetB } from './CoreGamesSetB';
import { CoreGamesSetC } from './CoreGamesSetC';
import { CoreGamesSetD } from './CoreGamesSetD';

interface GamesHubProps {
  allLessons: Lesson[];
  initialLevel?: CambridgeLevel;
  externalCategoryFilter?: 'all' | GameMetadata['category'];
  externalLevelOnly?: boolean;
}

export const GamesHub: React.FC<GamesHubProps> = ({
  allLessons,
  initialLevel,
  externalCategoryFilter,
  externalLevelOnly,
}) => {
  const { level: globalLevel, markGameCompleted } = useCambridge();
  const [selectedGame, setSelectedGame] = useState<GameMetadata | null>(null);
  const [activeGameLevel, setActiveGameLevel] = useState<CambridgeLevel>(initialLevel || globalLevel);
  const [categoryFilter, setCategoryFilter] = useState<'all' | GameMetadata['category']>(
    externalCategoryFilter || 'all',
  );
  const [levelOnly, setLevelOnly] = useState(Boolean(externalLevelOnly));

  useEffect(() => {
    setActiveGameLevel(globalLevel);
  }, [globalLevel]);

  useEffect(() => {
    if (externalCategoryFilter !== undefined) {
      setCategoryFilter(externalCategoryFilter);
      setSelectedGame(null);
    }
  }, [externalCategoryFilter]);

  useEffect(() => {
    if (externalLevelOnly !== undefined) {
      setLevelOnly(externalLevelOnly);
    }
  }, [externalLevelOnly]);
  const [playMode, setPlayMode] = useState<'individual' | 'teams'>('individual');
  const [scoreA, setScoreA] = useState(0);
  const [scoreB, setScoreB] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [timerSec, setTimerSec] = useState(60);
  const [timerOn, setTimerOn] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [customContentText, setCustomContentText] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [gameResetNonce, setGameResetNonce] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  const filteredGames = useMemo(() => {
    return GAMES_CATALOG.filter((g) => {
      if (categoryFilter !== 'all' && g.category !== categoryFilter) return false;
      if (levelOnly && !g.cambridgeLevels.includes(globalLevel)) return false;
      return true;
    });
  }, [categoryFilter, levelOnly, globalLevel]);

  const sampleLesson = useMemo(() => {
    const levelLessons = allLessons.filter((l) => l.level === activeGameLevel);
    return levelLessons.find((l) => l.part === 2) || levelLessons[0] || allLessons[0];
  }, [allLessons, activeGameLevel]);

  const customItems = useMemo(
    () =>
      customContentText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    [customContentText],
  );

  const toggleTimer = () => {
    if (timerOn) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setTimerOn(false);
    } else {
      setTimerOn(true);
      timerRef.current = window.setInterval(() => {
        setTimerSec((s) => {
          if (s <= 1) {
            if (timerRef.current) window.clearInterval(timerRef.current);
            setTimerOn(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
  };

  const handleResetGame = () => {
    setScoreA(0);
    setScoreB(0);
    setFeedback('');
    setTimerSec(60);
    if (timerRef.current) window.clearInterval(timerRef.current);
    setTimerOn(false);
    setGameResetNonce((n) => n + 1);
  };

  const handleToggleFullscreen = async () => {
    if (!document.fullscreenElement && stageRef.current) {
      await stageRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleAward = (team: 'A' | 'B', delta: number, msg: string) => {
    if (team === 'A') setScoreA((s) => s + delta);
    else setScoreB((s) => s + delta);
    setFeedback(msg);
    if (selectedGame) markGameCompleted(selectedGame.slug);
  };

  // Active Game Arena
  if (selectedGame) {
    return (
      <div ref={stageRef} className="space-y-5 rounded-2xl bg-[#FAF9F6] dark:bg-slate-950 p-2 sm:p-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (timerRef.current) window.clearInterval(timerRef.current);
                setSelectedGame(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-semibold text-slate-700 dark:text-slate-100 hover:bg-slate-50 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" /> 40 Trò chơi
            </button>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                Trò chơi #{selectedGame.id} / 40 · {LEVEL_META[activeGameLevel].shortName} ({LEVEL_META[activeGameLevel].cefr})
              </p>
              <h1 className="text-2xl font-bold text-[#162C53] dark:text-white">
                {selectedGame.nameEn} – {selectedGame.nameVi}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 7-Level Cambridge Selector inside game */}
            <div className="flex flex-wrap rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
              {CAMBRIDGE_LEVELS_ORDER.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setActiveGameLevel(lvl)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                    activeGameLevel === lvl ? 'bg-[#162C53] text-white' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {LEVEL_META[lvl].shortName}
                </button>
              ))}
            </div>

            {selectedGame.supportsTeams && (
              <button
                type="button"
                onClick={() => setPlayMode((m) => (m === 'individual' ? 'teams' : 'individual'))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
              >
                <Users className="h-4 w-4" /> {playMode === 'individual' ? 'Cá nhân' : '2 Đội'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
            >
              <Edit3 className="h-4 w-4" /> Sửa nội dung
            </button>

            <button
              type="button"
              onClick={handleResetGame}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" /> Làm lại
            </button>

            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-700 dark:text-slate-200"
              aria-label="Toàn màn hình"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Rules, Teacher Guide, Timer & Scoreboard */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 lg:col-span-7">
            <p className="text-[15px] text-slate-900 dark:text-slate-100">
              <strong>Luật chơi:</strong> {selectedGame.rules}
            </p>
            <p className="mt-1 text-sm text-teal-800 dark:text-teal-400">
              <strong>Gợi ý giáo viên:</strong> {selectedGame.teacherGuide}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <span className="font-mono text-xl font-bold tabular-nums text-[#162C53] dark:text-white">{timerSec}s</span>
              <button
                type="button"
                onClick={toggleTimer}
                className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                {timerOn ? 'Dừng' : 'Chạy'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono text-lg font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
                <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                {playMode === 'teams' ? `Đội A: ${scoreA}` : `${scoreA} sao`}
              </span>
              {playMode === 'teams' && (
                <span className="inline-flex items-center gap-1 font-mono text-lg font-extrabold tabular-nums text-blue-700 dark:text-blue-400">
                  <Star className="h-5 w-5 fill-blue-400 text-blue-500" /> Đội B: {scoreB}
                </span>
              )}
            </div>
          </div>
        </div>

        {showEditor && (
          <div className="rounded-2xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 p-4">
            <label className="block text-sm font-bold text-teal-950 dark:text-teal-200">
              Trình chỉnh sửa câu hỏi / từ vựng trò chơi (nhập mỗi dòng 1 mục):
            </label>
            <textarea
              rows={3}
              value={customContentText}
              onChange={(e) => setCustomContentText(e.target.value)}
              placeholder="Ví dụ:&#10;sustainability&#10;carbon footprint&#10;What makes a city livable?"
              className="mt-2 w-full rounded-xl border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-900 p-3 text-sm text-slate-900 dark:text-white"
            />
          </div>
        )}

        {feedback && (
          <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm font-semibold text-emerald-950 dark:text-emerald-200">
            {feedback}
          </div>
        )}

        <div key={`${activeGameLevel}-${gameResetNonce}`}>
          {selectedGame.id <= 10 ? (
            <CoreGamesSetA
              gameId={selectedGame.id}
              level={activeGameLevel}
              customItems={customItems}
              sampleLesson={sampleLesson}
              onAwardPoint={handleAward}
            />
          ) : selectedGame.id <= 20 ? (
            <CoreGamesSetB
              gameId={selectedGame.id}
              level={activeGameLevel}
              customItems={customItems}
              sampleLesson={sampleLesson}
              onAwardPoint={handleAward}
            />
          ) : selectedGame.id <= 30 ? (
            <CoreGamesSetC gameId={selectedGame.id} level={activeGameLevel} onAwardPoint={handleAward} />
          ) : (
            <CoreGamesSetD gameId={selectedGame.id} level={activeGameLevel} onAwardPoint={handleAward} />
          )}
        </div>
      </div>
    );
  }

  // 40-Games Directory
  const hasFilters = categoryFilter !== 'all' || levelOnly;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            Đồng bộ 7 cấp độ Cambridge (Starters → CAE) · Chế độ cá nhân / 2 đội · Chỉnh sửa trực tiếp
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#162C53] dark:text-white">
            40 Trò chơi tiếng Anh Cambridge tương tác
          </h1>
          <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-300">
            Đủ 40 cơ chế chơi riêng biệt cho Starters, Movers, Flyers, KET, PET, FCE và CAE — không trùng lặp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setLevelOnly((v) => !v)}
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold border whitespace-nowrap ${
              levelOnly
                ? 'bg-teal-700 border-teal-700 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            {levelOnly
              ? `Đang lọc riêng ${LEVEL_META[globalLevel].shortName}`
              : `Lọc riêng ${LEVEL_META[globalLevel].shortName}`}
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('all');
                setLevelOnly(false);
              }}
              className="inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-semibold text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 whitespace-nowrap"
            >
              <X className="w-4 h-4" /> Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', 'Tất cả (40)'],
            ['speaking', 'Speaking & Tranh biện'],
            ['vocabulary', 'Từ vựng & Idioms'],
            ['grammar', 'Ngữ pháp & Use of English'],
            ['exam-prep', 'Luyện thi Cambridge'],
            ['story', 'Kể chuyện'],
            ['classroom', 'Lớp học sôi động'],
          ] as const
        ).map(([cat, label]) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-indigo-700 text-white'
                : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredGames.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => {
              setActiveGameLevel(globalLevel);
              setSelectedGame(game);
              setScoreA(0);
              setScoreB(0);
              setFeedback('');
            }}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left transition hover:border-indigo-500 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-teal-700 dark:text-teal-400">
                <span>Game {String(game.id).padStart(2, '0')} / 40</span>
                <Gamepad2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <h3 className="mt-2 text-[17.5px] font-bold text-slate-900 dark:text-white">{game.nameEn}</h3>
              <p className="text-[15px] font-medium text-indigo-700 dark:text-indigo-400">{game.nameVi}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{game.rules}</p>
            </div>
            <span className="mt-4 inline-block text-sm font-bold text-indigo-700 dark:text-indigo-400">
              Chơi ngay →
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
