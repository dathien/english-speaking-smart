import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Captions,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  Maximize2,
  Mic,
  Move,
  RotateCcw,
  RotateCw,
  SkipForward,
  Volume2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { VIRTUAL_WORLD_ENVS } from '../data/virtualWorldData';
import { useGrade } from '../context/GradeContext';
import { speakText } from '../engines/SpeakingEngine';
import { VirtualWorld3DEngine, type VirtualWorld3DHandle } from '../engines/VirtualWorld3DEngine';
import { SpeakingRecorder } from './SpeakingRecorder';

interface VirtualWorldStudioProps {
  initialEnvId?: string | null;
  ttsAccent: 'en-GB' | 'en-US';
  ttsRate: number;
}

export const VirtualWorldStudio: React.FC<VirtualWorldStudioProps> = ({
  initialEnvId,
  ttsAccent,
  ttsRate,
}) => {
  const { stage, grade, progress, markWorldEnvCompleted } = useGrade();
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const engine3DRef = useRef<VirtualWorld3DHandle | null>(null);

  const [showAllStages, setShowAllStages] = useState(false);

  const filteredEnvs = useMemo(() => {
    if (showAllStages || stage === 'cambridge') return VIRTUAL_WORLD_ENVS;
    const byGrade = VIRTUAL_WORLD_ENVS.filter((e) => e.grades.includes(grade as never));
    if (byGrade.length > 0) {
      // Put exact grade matches first, then rest of same stage
      const sameStageRest = VIRTUAL_WORLD_ENVS.filter(
        (e) => e.stage === stage && !e.grades.includes(grade as never),
      );
      return [...byGrade, ...sameStageRest];
    }
    return VIRTUAL_WORLD_ENVS.filter((e) => e.stage === stage);
  }, [stage, grade, showAllStages]);

  const [selectedEnvId, setSelectedEnvId] = useState<string>(
    initialEnvId || filteredEnvs[0]?.id || 'vw-21',
  );

  const activeEnv = useMemo(() => {
    return (
      VIRTUAL_WORLD_ENVS.find((e) => e.id === selectedEnvId) ||
      filteredEnvs[0] ||
      VIRTUAL_WORLD_ENVS[0]
    );
  }, [selectedEnvId, filteredEnvs]);

  const [mode, setMode] = useState<'3d' | '2d'>('3d');
  const [taskIndex, setTaskIndex] = useState(0);
  const [showNarration, setShowNarration] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [showRecorder, setShowRecorder] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isPanMode, setIsPanMode] = useState(false);
  const [clickedLabel, setClickedLabel] = useState<string | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [taskFeedback, setTaskFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Interactive 2D Simulation coordinates (0..100%)
  const [pos2D, setPos2D] = useState<{ x: number; y: number }>({ x: 24, y: 74 });

  const currentTask = activeEnv.tasks[taskIndex % activeEnv.tasks.length];
  const focusMovable: 'ball' | 'avatar' = currentTask.targetItemId === 'avatar' ? 'avatar' : 'ball';

  const handleSelectEnv = (id: string) => {
    setSelectedEnvId(id);
    setTaskIndex(0);
    setSelectedChoice(null);
    setTaskFeedback(null);
    setClickedLabel(null);
    setPos2D({ x: 24, y: 74 });
  };

  const handleReset = () => {
    engine3DRef.current?.resetScene();
    setPos2D({ x: 24, y: 74 });
    setSelectedChoice(null);
    setTaskFeedback(null);
    setIsAutoRotating(false);
  };

  const handleFullscreen = () => {
    const el = stageContainerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  const handleNudge = (dx: number, dz: number) => {
    if (mode === '3d') {
      engine3DRef.current?.nudgeMovable(dx, dz);
    } else {
      setPos2D((prev) => ({
        x: Math.max(10, Math.min(90, prev.x + dx * 11)),
        y: Math.max(18, Math.min(86, prev.y + dz * 11)),
      }));
    }
  };

  const handleCheckResult = () => {
    if (currentTask.type === 'dialogue-choice') {
      const choice = currentTask.choices?.find((c) => c.id === selectedChoice);
      if (!choice) {
        setTaskFeedback({ ok: false, message: 'Hãy chọn một phương án trả lời trước khi kiểm tra.' });
        return;
      }
      if (choice.isCorrect) {
        markWorldEnvCompleted(activeEnv.id);
        setTaskFeedback({ ok: true, message: `Hoàn thành xuất sắc! ${choice.feedbackVi}` });
      } else {
        setTaskFeedback({ ok: false, message: `Chưa chính xác: ${choice.feedbackVi}` });
      }
      return;
    }

    if (currentTask.type === 'speak-record') {
      markWorldEnvCompleted(activeEnv.id);
      setTaskFeedback({
        ok: true,
        message: `Tốt lắm! Hãy đối chiếu câu mẫu: "${currentTask.modelAnswerEn}" và luyện đọc lại rõ ràng.`,
      });
      speakText(currentTask.modelAnswerEn, { lang: ttsAccent, rate: ttsRate });
      return;
    }

    // Spatial placement or navigation check (3D real coordinates OR 2D zone)
    if (mode === '3d' && engine3DRef.current && currentTask.targetPosition) {
      const snap = engine3DRef.current.getStateSnapshot();
      const actual = focusMovable === 'ball' ? snap.ballPos : snap.avatarPos;
      const t = currentTask.targetPosition;
      const dist = Math.hypot(actual.x - t.x, actual.z - t.z);
      const yDiff = Math.abs(actual.y - (t.y > 0.6 ? 0.95 : 0));
      const tol = currentTask.tolerance || 1.4;
      const ok = dist <= tol && (focusMovable === 'avatar' || yDiff <= 0.55);
      if (ok) {
        markWorldEnvCompleted(activeEnv.id);
        setTaskFeedback({
          ok: true,
          message: `Chính xác! Vị trí 3D đạt chuẩn — Câu mẫu: "${currentTask.modelAnswerEn}"`,
        });
        speakText(currentTask.modelAnswerEn, { lang: ttsAccent, rate: ttsRate });
      } else {
        setTaskFeedback({
          ok: false,
          message: `Chưa đúng vị trí mục tiêu (khoảng cách hiện tại ${dist.toFixed(1)}m). Gợi ý: ${currentTask.hintEn}`,
        });
      }
      return;
    }

    // 2D Interactive distance check
    const target2D = focusMovable === 'avatar' ? { x: 74, y: 46 } : { x: 50, y: 56 };
    const dist2D = Math.hypot(pos2D.x - target2D.x, pos2D.y - target2D.y);
    if (dist2D <= 18) {
      markWorldEnvCompleted(activeEnv.id);
      setTaskFeedback({
        ok: true,
        message: `Chính xác trong mô phỏng 2D! Câu mẫu: "${currentTask.modelAnswerEn}"`,
      });
      speakText(currentTask.modelAnswerEn, { lang: ttsAccent, rate: ttsRate });
    } else {
      setTaskFeedback({
        ok: false,
        message: `Hãy di chuyển đối tượng vào vòng đích xanh rồi bấm Kiểm tra kết quả.`,
      });
    }
  };

  const handleNextTask = () => {
    setSelectedChoice(null);
    setTaskFeedback(null);
    if (taskIndex + 1 < activeEnv.tasks.length) {
      setTaskIndex((i) => i + 1);
    } else {
      const idx = filteredEnvs.findIndex((e) => e.id === activeEnv.id);
      const nextEnv = filteredEnvs[(idx + 1) % filteredEnvs.length];
      if (nextEnv) handleSelectEnv(nextEnv.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Zone 1: Title, Stage Scope & Environment Selector */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              English Virtual World 2D/3D · 30 Bối cảnh thực hành ({activeEnv.index}/30) ·{' '}
              {mode === '3d' ? 'Mô phỏng 3D WebGL (Three.js)' : 'Mô phỏng 2D tương tác'}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {activeEnv.nameEn} — {activeEnv.nameVi}
            </h1>
            <p className="mt-1 text-[16px] text-slate-600 dark:text-slate-300">{activeEnv.objectiveVi}</p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllStages((v) => !v)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap"
          >
            {showAllStages ? 'Lọc theo cấp học hiện tại' : `Xem toàn bộ 30 bối cảnh (1–30)`}
          </button>
        </div>

        {/* Environment quick-selector rail */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {filteredEnvs.map((env) => {
            const active = env.id === activeEnv.id;
            const done = progress.completedWorldEnvIds.includes(env.id);
            return (
              <button
                key={env.id}
                type="button"
                onClick={() => handleSelectEnv(env.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap border transition-colors ${
                  active
                    ? 'bg-teal-700 border-teal-700 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-400'
                }`}
              >
                <span>
                  {env.index}. {env.nameEn}
                </span>
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Zone 2 & Zone 3: 3D/2D Interactive Stage + Controls & Tasks */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Main Stage (8 cols) */}
        <div ref={stageContainerRef} className="xl:col-span-8 flex flex-col gap-4">
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 h-[440px] sm:h-[490px]">
            {mode === '3d' ? (
              <VirtualWorld3DEngine
                ref={engine3DRef}
                env={activeEnv}
                targetPosition={currentTask.targetPosition}
                focusMovable={focusMovable}
                onObjectClicked={(name) => {
                  setClickedLabel(name);
                  speakText(name, { lang: ttsAccent, rate: ttsRate });
                }}
              />
            ) : (
              /* Interactive 2D Simulation Stage */
              <div
                className="relative w-full h-full select-none cursor-crosshair overflow-hidden"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setPos2D({ x: Math.max(8, Math.min(92, x)), y: Math.max(15, Math.min(88, y)) });
                }}
              >
                <img src={activeEnv.heroImage} alt={activeEnv.nameEn} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-slate-950/20" />

                {/* Glowing 2D Target Drop Zone */}
                <div
                  style={{
                    left: focusMovable === 'avatar' ? '74%' : '50%',
                    top: focusMovable === 'avatar' ? '46%' : '56%',
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-4 border-dashed border-emerald-400 bg-emerald-500/20 flex items-center justify-center text-white text-xs font-bold text-center p-2 pointer-events-none"
                >
                  Điểm đích
                </div>

                {/* Interactive Movable 2D Object / Character */}
                <div
                  style={{ left: `${pos2D.x}%`, top: `${pos2D.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs shadow-lg border-2 border-white transition-all duration-150 pointer-events-none"
                >
                  {focusMovable === 'avatar' ? 'Nhân vật học sinh' : 'Vật thể tương tác'}
                </div>
              </div>
            )}

            {/* Clean non-blurred solid caption overlays (zero backdrop-filter over WebGL!) */}
            {clickedLabel && (
              <div className="absolute top-3 left-3 px-3 py-1.5 rounded-lg bg-slate-950/90 text-white text-xs font-semibold">
                Vừa chạm: {clickedLabel}
              </div>
            )}

            {showNarration && (
              <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-slate-950/90 text-white p-3.5 border border-slate-700/80">
                <p className="text-[15px] font-semibold leading-snug">{activeEnv.narrationEn}</p>
                {showSubtitles && (
                  <p className="mt-1 text-xs text-slate-300">{activeEnv.subtitleVi}</p>
                )}
              </div>
            )}
          </div>

          {/* Mandatory 13 Control Buttons Bar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* 1. Chuyển đổi 2D/3D */}
              <button
                type="button"
                onClick={() => setMode((m) => (m === '3d' ? '2d' : '3d'))}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs whitespace-nowrap"
              >
                {mode === '3d' ? <Layers className="w-4 h-4" /> : <Box className="w-4 h-4" />}
                Chuyển đổi 2D/3D ({mode.toUpperCase()})
              </button>

              {/* 2. Làm lại */}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Làm lại
              </button>

              {/* 3. Toàn màn hình */}
              <button
                type="button"
                onClick={handleFullscreen}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <Maximize2 className="w-4 h-4" />
                Toàn màn hình
              </button>

              {/* 4. Xoay */}
              <button
                type="button"
                onClick={() => {
                  if (mode === '3d' && engine3DRef.current) {
                    setIsAutoRotating(engine3DRef.current.toggleAutoRotate());
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold text-xs whitespace-nowrap ${
                  isAutoRotating
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                <RotateCw className="w-4 h-4" />
                Xoay
              </button>

              {/* 5. Phóng to */}
              <button
                type="button"
                onClick={() => engine3DRef.current?.zoomIn()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <ZoomIn className="w-4 h-4" />
                Phóng to
              </button>

              {/* 6. Thu nhỏ */}
              <button
                type="button"
                onClick={() => engine3DRef.current?.zoomOut()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <ZoomOut className="w-4 h-4" />
                Thu nhỏ
              </button>

              {/* 7. Di chuyển */}
              <button
                type="button"
                onClick={() => {
                  if (mode === '3d' && engine3DRef.current) {
                    setIsPanMode(engine3DRef.current.togglePanMode());
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border font-semibold text-xs whitespace-nowrap ${
                  isPanMode
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                }`}
              >
                <Move className="w-4 h-4" />
                Di chuyển
              </button>

              {/* 8. Ẩn/hiện lời dẫn */}
              <button
                type="button"
                onClick={() => setShowNarration((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                {showNarration ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showNarration ? 'Ẩn lời dẫn' : 'Hiện lời dẫn'}
              </button>

              {/* 9. Ẩn/hiện phụ đề */}
              <button
                type="button"
                onClick={() => setShowSubtitles((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <Captions className="w-4 h-4" />
                {showSubtitles ? 'Ẩn phụ đề' : 'Hiện phụ đề'}
              </button>

              {/* 10. Nghe phát âm */}
              <button
                type="button"
                onClick={() => speakText(`${activeEnv.narrationEn} ${currentTask.instructionEn}`, { lang: ttsAccent, rate: ttsRate })}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Nghe phát âm
              </button>

              {/* 11. Ghi âm */}
              <button
                type="button"
                onClick={() => setShowRecorder((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs whitespace-nowrap"
              >
                <Mic className="w-4 h-4" />
                Ghi âm
              </button>
            </div>

            {/* Object / Character spatial steering controls */}
            {(currentTask.type === 'place-object' || currentTask.type === 'navigate' || currentTask.type === 'arrange-layout') && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
                    Điều khiển {focusMovable === 'avatar' ? 'nhân vật' : 'vật thể'}:
                  </span>
                  <button type="button" onClick={() => handleNudge(-0.7, 0)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200" title="Sang trái">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleNudge(0, -0.7)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200" title="Đi tới">
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleNudge(0, 0.7)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200" title="Đi lùi">
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleNudge(0.7, 0)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200" title="Sang phải">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {focusMovable === 'ball' && mode === '3d' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => engine3DRef.current?.placeBallOnTable()}
                      className="px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-semibold"
                    >
                      Đặt LÊN bàn (ON)
                    </button>
                    <button
                      type="button"
                      onClick={() => engine3DRef.current?.placeBallUnderTable()}
                      className="px-3 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 text-xs font-semibold"
                    >
                      Đặt DƯỚI gầm bàn (UNDER)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Zone 3: Meaningful Tasks, Vocabulary & Recorder (4 cols) */}
        <aside className="xl:col-span-4 space-y-4">
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Nhiệm vụ thực hành ({taskIndex + 1}/{activeEnv.tasks.length})
              </h2>
              <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                {activeEnv.unitReference}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 space-y-1.5">
              <p className="text-[16px] font-bold text-indigo-950 dark:text-indigo-100">
                {currentTask.instructionEn}
              </p>
              <p className="text-sm text-indigo-800 dark:text-indigo-300">{currentTask.instructionVi}</p>
            </div>

            {currentTask.type === 'dialogue-choice' && currentTask.choices && (
              <div className="space-y-2">
                {currentTask.choices.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedChoice(ch.id)}
                    className={`w-full p-3.5 rounded-xl border text-left text-sm font-medium transition-colors ${
                      selectedChoice === ch.id
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-950 dark:text-white'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {ch.text}
                  </button>
                ))}
              </div>
            )}

            <p className="text-xs text-slate-500 dark:text-slate-400">Gợi ý: {currentTask.hintEn}</p>

            {/* 12. Kiểm tra kết quả & 13. Nhiệm vụ tiếp theo */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCheckResult}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                Kiểm tra kết quả
              </button>
              <button
                type="button"
                onClick={handleNextTask}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm whitespace-nowrap"
              >
                <SkipForward className="w-4 h-4" />
                Nhiệm vụ tiếp theo
              </button>
            </div>

            {taskFeedback && (
              <div
                className={`p-3.5 rounded-xl text-sm font-semibold ${
                  taskFeedback.ok
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200'
                    : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200'
                }`}
              >
                {taskFeedback.message}
              </div>
            )}
          </section>

          {/* Key Vocabulary for Current World */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Từ vựng bối cảnh</h3>
            <div className="grid grid-cols-1 gap-2">
              {activeEnv.vocabulary.map((v) => (
                <button
                  key={v.word}
                  type="button"
                  onClick={() => speakText(v.word, { lang: ttsAccent, rate: ttsRate })}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-left transition-colors"
                >
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{v.word}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {v.phonetic} · {v.meaningVi}
                    </p>
                  </div>
                  <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                </button>
              ))}
            </div>
          </section>

          {/* Speaking Recorder when Recording is active or task is speak-record */}
          {(showRecorder || currentTask.type === 'speak-record') && (
            <SpeakingRecorder
              lessonId={activeEnv.id}
              lessonTitle={`3D World: ${activeEnv.nameEn}`}
              promptText={currentTask.instructionEn}
              modelAnswer={currentTask.modelAnswerEn}
              accent={ttsAccent}
              rate={ttsRate}
            />
          )}
        </aside>
      </div>
    </div>
  );
};
