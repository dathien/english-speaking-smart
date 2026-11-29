import React, { useMemo, useRef, useState } from 'react';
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
} from 'lucide-react';
import type { CambridgeLevel, Lesson } from '../../types';
import { GAMES_CATALOG, type GameMetadata } from './GameDatasets';
import { CoreGamesSetA } from './CoreGamesSetA';
import { CoreGamesSetB } from './CoreGamesSetB';

interface GamesHubProps {
  allLessons: Lesson[];
  initialLevel?: CambridgeLevel;
}

export const GamesHub: React.FC<GamesHubProps> = ({ allLessons, initialLevel = 'starters' }) => {
  const [selectedGame, setSelectedGame] = useState<GameMetadata | null>(null);
  const [level, setLevel] = useState<CambridgeLevel>(initialLevel);
  const [categoryFilter, setCategoryFilter] = useState<'all' | GameMetadata['category']>('all');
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

  const filteredGames = useMemo(
    () => (categoryFilter === 'all' ? GAMES_CATALOG : GAMES_CATALOG.filter((g) => g.category === categoryFilter)),
    [categoryFilter]
  );

  const sampleLesson = useMemo(() => {
    const levelLessons = allLessons.filter((l) => l.level === level);
    return levelLessons.find((l) => l.part === 2) || levelLessons[0] || allLessons[0];
  }, [allLessons, level]);

  const customItems = useMemo(
    () =>
      customContentText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
    [customContentText]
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

  // Active Game Arena
  if (selectedGame) {
    return (
      <div ref={stageRef} className="space-y-5 rounded-xl bg-[#FAF9F6] p-1 sm:p-2">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (timerRef.current) window.clearInterval(timerRef.current);
                setSelectedGame(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-5 w-5" /> 20 Trò chơi
            </button>
            <div>
              <p className="text-sm font-semibold text-teal-800">Trò chơi #{selectedGame.id} / 20</p>
              <h1 className="text-2xl font-bold text-[#162C53]">
                {selectedGame.nameEn} – {selectedGame.nameVi}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Level Switcher */}
            <div className="flex rounded-lg border border-slate-300 bg-white p-0.5">
              {(['starters', 'movers', 'flyers'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-md px-3 py-1.5 text-sm font-bold capitalize ${
                    level === lvl ? 'bg-[#162C53] text-white' : 'text-slate-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            {selectedGame.supportsTeams && (
              <button
                type="button"
                onClick={() => setPlayMode((m) => (m === 'individual' ? 'teams' : 'individual'))}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
              >
                <Users className="h-4 w-4" /> {playMode === 'individual' ? 'Chế độ Cá nhân' : 'Chế độ 2 Đội'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
            >
              <Edit3 className="h-4 w-4" /> Sửa nội dung
            </button>

            <button
              type="button"
              onClick={handleResetGame}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
            >
              <RotateCcw className="h-4 w-4" /> Làm lại
            </button>

            <button
              type="button"
              onClick={() => void handleToggleFullscreen()}
              className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700"
              aria-label="Toàn màn hình"
            >
              {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Rules, Teacher Guide, Timer & Scoreboard Strip */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-7">
            <p className="text-base text-slate-900">
              <strong>Luật chơi:</strong> {selectedGame.rules}
            </p>
            <p className="mt-1 text-sm text-teal-800">
              <strong>Gợi ý giáo viên:</strong> {selectedGame.teacherGuide}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-5">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <span className="font-mono text-xl font-bold tabular-nums text-[#162C53]">{timerSec}s</span>
              <button
                type="button"
                onClick={toggleTimer}
                className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-800 hover:bg-slate-200"
              >
                {timerOn ? 'Dừng' : 'Chạy'}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-mono text-lg font-extrabold tabular-nums text-amber-600">
                <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                {playMode === 'teams' ? `Đội A: ${scoreA}` : `${scoreA} sao`}
              </span>
              {playMode === 'teams' && (
                <span className="inline-flex items-center gap-1 font-mono text-lg font-extrabold tabular-nums text-blue-700">
                  <Star className="h-5 w-5 fill-blue-400 text-blue-500" /> Đội B: {scoreB}
                </span>
              )}
            </div>
          </div>
        </div>

        {showEditor && (
          <div className="rounded-xl border border-teal-200 bg-teal-50 p-4">
            <label className="block text-base font-bold text-teal-950">
              Trình chỉnh sửa nội dung trò chơi (nhập mỗi từ hoặc câu hỏi trên 1 dòng để thay dữ liệu mặc định):
            </label>
            <textarea
              rows={3}
              value={customContentText}
              onChange={(e) => setCustomContentText(e.target.value)}
              placeholder="Ví dụ:&#10;elephant&#10;umbrella&#10;What is your favourite hobby?"
              className="mt-2 w-full rounded-lg border border-teal-300 bg-white p-3 text-base"
            />
          </div>
        )}

        {feedback && (
          <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-base font-semibold text-emerald-950">
            {feedback}
          </div>
        )}

        <div key={gameResetNonce}>
          {selectedGame.id <= 10 ? (
            <CoreGamesSetA
              gameId={selectedGame.id}
              level={level}
              customItems={customItems}
              sampleLesson={sampleLesson}
              onAwardPoint={(team, delta, msg) => {
                if (team === 'A') setScoreA((s) => s + delta);
                else setScoreB((s) => s + delta);
                setFeedback(msg);
              }}
            />
          ) : (
            <CoreGamesSetB
              gameId={selectedGame.id}
              level={level}
              customItems={customItems}
              sampleLesson={sampleLesson}
              onAwardPoint={(team, delta, msg) => {
                if (team === 'A') setScoreA((s) => s + delta);
                else setScoreB((s) => s + delta);
                setFeedback(msg);
              }}
            />
          )}
        </div>
      </div>
    );
  }

  // 20-Games Directory
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-[#162C53]">20 Trò chơi tiếng Anh tương tác</h1>
          <p className="mt-1 text-base text-slate-600">
            Đủ 20 cơ chế chơi khác biệt, hỗ trợ dữ liệu Starters · Movers · Flyers, chế độ cá nhân/đội nhóm, toàn màn hình và chỉnh sửa nội dung.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              ['all', 'Tất cả (20)'],
              ['speaking', 'Speaking'],
              ['vocabulary', 'Từ vựng'],
              ['story', 'Kể chuyện'],
              ['classroom', 'Lớp học'],
            ] as const
          ).map(([cat, label]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-lg px-3.5 py-2 text-base font-semibold ${
                categoryFilter === cat ? 'bg-[#162C53] text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filteredGames.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => {
              setSelectedGame(game);
              setScoreA(0);
              setScoreB(0);
              setFeedback('');
            }}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition hover:border-orange-500 hover:shadow-sm"
          >
            <div>
              <div className="flex items-center justify-between text-sm font-semibold text-teal-800">
                <span>Game {String(game.id).padStart(2, '0')}</span>
                <Gamepad2 className="h-5 w-5 text-orange-600" />
              </div>
              <h3 className="mt-2 text-xl font-bold text-[#162C53]">{game.nameEn}</h3>
              <p className="text-base font-medium text-slate-700">{game.nameVi}</p>
              <p className="mt-2 text-sm text-slate-600">{game.rules}</p>
            </div>
            <span className="mt-4 inline-block text-base font-bold text-orange-700">Chơi ngay →</span>
          </button>
        ))}
      </div>
    </div>
  );
};
