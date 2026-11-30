import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Box,
  Captions,
  CheckCircle2,
  DoorOpen,
  Eye,
  EyeOff,
  Layers,
  Lightbulb,
  Maximize2,
  Mic,
  Move,
  RotateCcw,
  RotateCw,
  SkipForward,
  SlidersHorizontal,
  Users,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { VIRTUAL_WORLD_ENVS } from '../data/virtualWorldData';
import { LEVEL_META } from '../data/assets';
import { useCambridge } from '../context/CambridgeContext';
import { speakText } from '../engines/SpeakingEngine';
import {
  VirtualWorld3DEngine,
  type VirtualWorld3DHandle,
  type VirtualWorldClickEvent,
  type VirtualWorldInteractionEvent,
} from '../engines/VirtualWorld3DEngine';
import { SpeakingRecorder } from './SpeakingRecorder';
import type { VirtualWorldCharacterSpec, VirtualWorldObjectSpec } from '../types';

type PracticeMode = 'explore' | 'guided' | 'roleplay' | 'challenge' | 'teacher';
type SubtitleMode = 'en-only' | 'en-vi' | 'vi-support' | 'hidden';

interface VirtualWorldStudioProps {
  initialEnvId?: string | null;
  ttsAccent: 'en-GB' | 'en-US';
  ttsRate: number;
  externalEnvScope?: 'all' | 'level';
  externalRenderMode?: '3d' | '2d';
  onRenderModeChange?: (mode: '3d' | '2d') => void;
}

const PRACTICE_MODES: Array<{ id: PracticeMode; label: string; desc: string }> = [
  { id: 'explore', label: 'Explore (Khám phá)', desc: 'Chạm đồ vật & nhân vật để nghe phát âm, xem từ vựng và thử bật đèn, mở cửa.' },
  { id: 'guided', label: 'Guided Learning', desc: 'Thực hành từng nhiệm vụ theo hướng dẫn song ngữ có câu mẫu.' },
  { id: 'roleplay', label: 'Role Play (Nhập vai)', desc: 'Đóng vai trò chuyện cùng các nhân vật trong bối cảnh Cambridge.' },
  { id: 'challenge', label: 'Challenge (Thử thách)', desc: 'Hoàn thành nhiệm vụ vị trí & phản xạ giao tiếp không hiện sẵn gợi ý.' },
  { id: 'teacher', label: 'Teacher Mode', desc: 'Hiển thị kịch bản dẫn dắt lớp học, câu hỏi mở rộng và nút gọi nhanh học sinh.' },
];

const SUBTITLE_MODES: Array<{ id: SubtitleMode; label: string }> = [
  { id: 'en-only', label: 'English Only' },
  { id: 'en-vi', label: 'English + Vietnamese' },
  { id: 'vi-support', label: 'Vietnamese Support' },
  { id: 'hidden', label: 'Hide Subtitles' },
];

export const VirtualWorldStudio: React.FC<VirtualWorldStudioProps> = ({
  initialEnvId,
  ttsAccent,
  ttsRate,
  externalEnvScope,
  externalRenderMode,
}) => {
  const { level, graphicsQuality, setGraphicsQuality, progress, markWorldEnvCompleted } = useCambridge();
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const engine3DRef = useRef<VirtualWorld3DHandle | null>(null);

  const [showAllEnvs, setShowAllEnvs] = useState(externalEnvScope ? externalEnvScope === 'all' : true);

  const filteredEnvs = useMemo(() => {
    if (showAllEnvs) return VIRTUAL_WORLD_ENVS;
    const byLevel = VIRTUAL_WORLD_ENVS.filter((e) => e.cambridgeLevels.includes(level));
    return byLevel.length > 0 ? byLevel : VIRTUAL_WORLD_ENVS;
  }, [level, showAllEnvs]);

  const [selectedEnvId, setSelectedEnvId] = useState<string>(initialEnvId || 'vw-1');

  const activeEnv = useMemo(() => {
    return (
      VIRTUAL_WORLD_ENVS.find((e) => e.id === selectedEnvId) ||
      filteredEnvs[0] ||
      VIRTUAL_WORLD_ENVS[0]
    );
  }, [selectedEnvId, filteredEnvs]);

  const [renderMode, setRenderMode] = useState<'3d' | '2d'>(externalRenderMode || '3d');

  useEffect(() => {
    if (externalEnvScope) setShowAllEnvs(externalEnvScope === 'all');
  }, [externalEnvScope]);

  useEffect(() => {
    if (externalRenderMode) setRenderMode(externalRenderMode);
  }, [externalRenderMode]);

  useEffect(() => {
    if (initialEnvId) setSelectedEnvId(initialEnvId);
  }, [initialEnvId]);
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('explore');
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>('en-vi');
  const [showNarration, setShowNarration] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [taskIndex, setTaskIndex] = useState(0);
  const [showRecorder, setShowRecorder] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isPanMode, setIsPanMode] = useState(false);

  // Interactive scene object states (shared across 3D & 2D parity!)
  const [lampOn, setLampOn] = useState(true);
  const [doorOpen, setDoorOpen] = useState(false);
  const [bookPicked, setBookPicked] = useState(false);
  const [isInteractionAnimating, setIsInteractionAnimating] = useState(false);
  const [actionCaption, setActionCaption] = useState<{
    text: string;
    phase: 'acting' | 'done';
    kind: 'lamp' | 'book' | 'door';
  } | null>(null);
  const captionTimerRef = useRef<number | null>(null);
  const [inspectedObject, setInspectedObject] = useState<VirtualWorldObjectSpec | null>(null);
  const [inspectedChar, setInspectedChar] = useState<VirtualWorldCharacterSpec | null>(null);
  const [lastPropName, setLastPropName] = useState<string | null>(null);

  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [taskFeedback, setTaskFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Interactive 2D coordinates (0..100%)
  const [pos2D, setPos2D] = useState<{ x: number; y: number }>({ x: 38, y: 78 });

  useEffect(() => {
    return () => {
      if (captionTimerRef.current) window.clearTimeout(captionTimerRef.current);
    };
  }, []);

  const currentTask = activeEnv.tasks[taskIndex % activeEnv.tasks.length];
  const focusMovable: 'ball' | 'avatar' = currentTask.targetItemId === 'avatar' ? 'avatar' : 'ball';

  const maybeSpeak = (text: string) => {
    if (soundEnabled && text) {
      speakText(text, { lang: ttsAccent, rate: ttsRate });
    }
  };

  const clearCaptionTimer = () => {
    if (captionTimerRef.current) {
      window.clearTimeout(captionTimerRef.current);
      captionTimerRef.current = null;
    }
  };

  const handleInteractionUpdate = (ev: VirtualWorldInteractionEvent) => {
    clearCaptionTimer();
    if (ev.kind === 'lamp') setLampOn(ev.state);
    if (ev.kind === 'book') setBookPicked(ev.state);
    if (ev.kind === 'door') setDoorOpen(ev.state);

    setLastPropName(null);
    setIsInteractionAnimating(ev.active);

    if (ev.phase === 'start') {
      setActionCaption({ text: ev.commandEn, phase: 'acting', kind: ev.kind });
      // Book choreography runs ~2s so start + done sentences play cleanly without clipping;
      // Lamp transition is 800ms so we speak the clear settled result sentence on completion.
      if (ev.kind === 'book') {
        maybeSpeak(ev.commandEn);
      }
    } else {
      setActionCaption({ text: ev.resultEn, phase: 'done', kind: ev.kind });
      maybeSpeak(ev.resultEn);
      captionTimerRef.current = window.setTimeout(() => {
        setActionCaption(null);
      }, 4200);
    }
  };

  const run2DAnimatedInteraction = (
    kind: 'lamp' | 'book' | 'door',
    nextState: boolean,
    commandEn: string,
    resultEn: string,
    durationMs: number,
  ) => {
    clearCaptionTimer();
    setLastPropName(null);
    setIsInteractionAnimating(true);
    setActionCaption({ text: commandEn, phase: 'acting', kind });
    if (kind === 'book') {
      maybeSpeak(commandEn);
    }

    captionTimerRef.current = window.setTimeout(() => {
      setIsInteractionAnimating(false);
      setActionCaption({ text: resultEn, phase: 'done', kind });
      maybeSpeak(resultEn);
      captionTimerRef.current = window.setTimeout(() => {
        setActionCaption(null);
      }, 4200);
    }, durationMs);

    if (kind === 'lamp') setLampOn(nextState);
    if (kind === 'book') setBookPicked(nextState);
    if (kind === 'door') setDoorOpen(nextState);
  };

  const syncInspectedByType = (interactiveType: VirtualWorldObjectSpec['interactiveType']) => {
    const match = activeEnv.interactiveObjects.find((o) => o.interactiveType === interactiveType);
    if (match) {
      setInspectedObject(match);
      setInspectedChar(null);
    }
  };

  const triggerLampAction = () => {
    syncInspectedByType('toggle-lamp');
    if (renderMode === '3d' && engine3DRef.current) {
      const next = engine3DRef.current.toggleLamp();
      setLampOn(next);
    } else {
      const next = !lampOn;
      run2DAnimatedInteraction(
        'lamp',
        next,
        next ? 'Turn on the light.' : 'Turn off the light.',
        next ? 'The light is on.' : 'The light is off.',
        800,
      );
    }
  };

  const triggerBookAction = () => {
    syncInspectedByType('pick-book');
    if (renderMode === '3d' && engine3DRef.current) {
      const next = engine3DRef.current.toggleBook();
      setBookPicked(next);
    } else {
      const next = !bookPicked;
      run2DAnimatedInteraction(
        'book',
        next,
        next ? 'Pick up the book from the bookshelf.' : 'Put the book back on the bookshelf.',
        next ? 'You are holding the book.' : 'The book is back on the bookshelf.',
        next ? 1400 : 1700,
      );
    }
  };

  const triggerDoorAction = () => {
    syncInspectedByType('toggle-door');
    if (renderMode === '3d' && engine3DRef.current) {
      const next = engine3DRef.current.toggleDoor();
      setDoorOpen(next);
    } else {
      const next = !doorOpen;
      run2DAnimatedInteraction(
        'door',
        next,
        next ? 'Open the door.' : 'Close the door.',
        next ? 'The door is open.' : 'The door is closed.',
        450,
      );
    }
  };

  const handleSelectEnv = (id: string) => {
    clearCaptionTimer();
    setSelectedEnvId(id);
    setTaskIndex(0);
    setSelectedChoice(null);
    setTaskFeedback(null);
    setInspectedObject(null);
    setInspectedChar(null);
    setLastPropName(null);
    setActionCaption(null);
    setIsInteractionAnimating(false);
    setLampOn(true);
    setDoorOpen(false);
    setBookPicked(false);
    setPos2D({ x: 38, y: 78 });
  };

  const handleReset = () => {
    clearCaptionTimer();
    engine3DRef.current?.resetScene();
    setPos2D({ x: 38, y: 78 });
    setSelectedChoice(null);
    setTaskFeedback(null);
    setActionCaption(null);
    setIsInteractionAnimating(false);
    setIsAutoRotating(false);
    setLampOn(true);
    setDoorOpen(false);
    setBookPicked(false);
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

  const handleSceneClick = (ev: VirtualWorldClickEvent) => {
    if (ev.kind === 'character' && ev.characterSpec) {
      setInspectedChar(ev.characterSpec);
      setInspectedObject(null);
      setLastPropName(null);
      maybeSpeak(ev.characterSpec.dialogueEn);
      return;
    }
    if (ev.kind === 'object' && ev.objectSpec) {
      setInspectedObject(ev.objectSpec);
      setInspectedChar(null);
      setLastPropName(null);
      const isAnimatedToggle =
        ev.toggledState?.lampOn !== undefined ||
        ev.toggledState?.doorOpen !== undefined ||
        ev.toggledState?.bookPicked !== undefined;
      if (ev.toggledState?.lampOn !== undefined) setLampOn(ev.toggledState.lampOn);
      if (ev.toggledState?.doorOpen !== undefined) setDoorOpen(ev.toggledState.doorOpen);
      if (ev.toggledState?.bookPicked !== undefined) setBookPicked(ev.toggledState.bookPicked);
      // Avoid double speech when synchronized interaction feedback already speaks the action sentence
      if (!isAnimatedToggle) {
        maybeSpeak(`${ev.objectSpec.nameEn}. ${ev.objectSpec.exampleEn}`);
      }
      return;
    }
    setLastPropName(ev.label);
    maybeSpeak(ev.label);
  };

  const handleObjectQuickAction = (obj: VirtualWorldObjectSpec) => {
    setInspectedObject(obj);
    setInspectedChar(null);
    if (obj.interactiveType === 'toggle-lamp') {
      triggerLampAction();
    } else if (obj.interactiveType === 'toggle-door') {
      triggerDoorAction();
    } else if (obj.interactiveType === 'pick-book') {
      triggerBookAction();
    } else {
      maybeSpeak(`${obj.nameEn}. ${obj.exampleEn}`);
    }
  };

  const handleNudge = (dx: number, dz: number) => {
    if (renderMode === '3d') {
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
        maybeSpeak(choice.text);
      } else {
        setTaskFeedback({ ok: false, message: `Chưa chính xác: ${choice.feedbackVi}` });
      }
      return;
    }

    if (currentTask.type === 'interact-object') {
      const interacted =
        (currentTask.targetItemId === 'obj-lamp' && !lampOn) ||
        (currentTask.targetItemId === 'obj-door' && doorOpen) ||
        (currentTask.targetItemId === 'obj-bookshelf' && bookPicked) ||
        Boolean(inspectedObject || inspectedChar);
      if (interacted) {
        markWorldEnvCompleted(activeEnv.id);
        setTaskFeedback({
          ok: true,
          message: `Chính xác! Bạn đã tương tác thành công — Câu mẫu: "${currentTask.modelAnswerEn}"`,
        });
        maybeSpeak(currentTask.modelAnswerEn);
      } else {
        setTaskFeedback({
          ok: false,
          message: `Hãy bấm trực tiếp vào đồ vật hoặc nút tương tác (Đèn / Cửa / Sách) trong cảnh trước khi kiểm tra.`,
        });
      }
      return;
    }

    if (currentTask.type === 'speak-record') {
      markWorldEnvCompleted(activeEnv.id);
      setTaskFeedback({
        ok: true,
        message: `Tốt lắm! Hãy đối chiếu câu mẫu: "${currentTask.modelAnswerEn}" và luyện nói lại tự nhiên.`,
      });
      maybeSpeak(currentTask.modelAnswerEn);
      return;
    }

    // Spatial placement or navigation check
    if (renderMode === '3d' && engine3DRef.current && currentTask.targetPosition) {
      const snap = engine3DRef.current.getStateSnapshot();
      const actual = focusMovable === 'ball' ? snap.ballPos : snap.avatarPos;
      const t = currentTask.targetPosition;
      const dist = Math.hypot(actual.x - t.x, actual.z - t.z);
      const yDiff = Math.abs(actual.y - (t.y > 0.6 ? 0.74 : 0));
      const tol = currentTask.tolerance || 1.4;
      const ok = dist <= tol && (focusMovable === 'avatar' || yDiff <= 0.55);
      if (ok) {
        markWorldEnvCompleted(activeEnv.id);
        setTaskFeedback({
          ok: true,
          message: `Chính xác! Vị trí 3D đạt chuẩn — Câu mẫu: "${currentTask.modelAnswerEn}"`,
        });
        maybeSpeak(currentTask.modelAnswerEn);
      } else {
        setTaskFeedback({
          ok: false,
          message: `Chưa đúng vị trí mục tiêu (cách ${dist.toFixed(1)}m). Bạn có thể dùng nút "Đặt DƯỚI bàn" / "Đặt LÊN bàn" hoặc mũi tên điều khiển.`,
        });
      }
      return;
    }

    // 2D parity distance check
    const target2D = focusMovable === 'avatar' ? { x: 74, y: 48 } : { x: 54, y: 70 };
    const dist2D = Math.hypot(pos2D.x - target2D.x, pos2D.y - target2D.y);
    if (dist2D <= 18) {
      markWorldEnvCompleted(activeEnv.id);
      setTaskFeedback({
        ok: true,
        message: `Chính xác trong mô phỏng 2D! Câu mẫu: "${currentTask.modelAnswerEn}"`,
      });
      maybeSpeak(currentTask.modelAnswerEn);
    } else {
      setTaskFeedback({
        ok: false,
        message: `Hãy chạm vào vùng đích màu xanh (hoặc dùng mũi tên) để di chuyển đối tượng vào đúng vị trí.`,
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
      {/* Header + 30 Environments Selector */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              Cambridge Interactive 2D/3D World · Bối cảnh {activeEnv.index}/30 · CEFR {activeEnv.cefrRange} ·{' '}
              {renderMode === '3d' ? 'Mô phỏng 3D WebGL (Three.js)' : 'Mô phỏng 2D tương tác'}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {activeEnv.nameEn} — {activeEnv.nameVi}
            </h1>
            <p className="mt-1 text-[16px] text-slate-600 dark:text-slate-300">{activeEnv.objectiveVi}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAllEnvs((v) => !v)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap"
            >
              {showAllEnvs ? `Lọc riêng ${LEVEL_META[level].shortName}` : 'Xem đủ 30 bối cảnh (1–30)'}
            </button>

            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600" />
              <span>Chất lượng:</span>
              <select
                value={graphicsQuality}
                onChange={(e) => setGraphicsQuality(e.target.value as 'auto' | 'low' | 'standard' | 'high')}
                className="bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="auto">Auto</option>
                <option value="low">Low</option>
                <option value="standard">Standard</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>
        </div>

        {/* 5 Practice Modes Switcher */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {PRACTICE_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setPracticeMode(m.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                practiceMode === m.id
                  ? 'bg-indigo-700 border-indigo-700 text-white'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* 30 Environments Rail */}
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

      {/* Main Stage (8 cols) + Inspector & Tasks (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div ref={stageContainerRef} className="xl:col-span-8 flex flex-col gap-4">
          {/* Interactive Viewport */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 h-[460px] sm:h-[520px]">
            {renderMode === '3d' ? (
              <VirtualWorld3DEngine
                ref={engine3DRef}
                env={activeEnv}
                targetPosition={currentTask.targetPosition}
                focusMovable={focusMovable}
                graphicsQuality={graphicsQuality}
                initialLampOn={lampOn}
                initialDoorOpen={doorOpen}
                initialBookPicked={bookPicked}
                onSceneClick={handleSceneClick}
                onInteractionUpdate={handleInteractionUpdate}
              />
            ) : (
              /* Interactive 2D Mode with full lamp light glow/spill & animated book parity */
              <div
                className="relative w-full h-full select-none cursor-crosshair overflow-hidden"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setPos2D({ x: Math.max(8, Math.min(92, x)), y: Math.max(15, Math.min(88, y)) });
                }}
              >
                <img
                  src={activeEnv.heroImage}
                  alt={activeEnv.nameEn}
                  className={`w-full h-full object-cover transition-all duration-700 ${
                    lampOn ? 'brightness-100 saturate-105' : 'brightness-[0.42] saturate-75'
                  }`}
                />
                {/* Evening ambient shadow when light is OFF */}
                <div
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-700 bg-slate-950/55 ${
                    lampOn ? 'opacity-0' : 'opacity-100'
                  }`}
                />
                {/* Warm Lamp Glow & Spill Pool in 2D when light is ON */}
                {activeEnv.isIndoor && (
                  <div
                    className={`absolute pointer-events-none transition-opacity duration-700 ${
                      lampOn ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      left: '14%',
                      top: '50%',
                      width: '46%',
                      height: '76%',
                      transform: 'translate(-35%, -38%)',
                      background:
                        'radial-gradient(circle at 42% 35%, rgba(254, 243, 199, 0.62) 0%, rgba(251, 191, 36, 0.28) 36%, rgba(245, 158, 11, 0) 74%)',
                      mixBlendMode: 'screen',
                    }}
                  />
                )}

                {/* Animated Storybook transfer in 2D (Bookshelf <-> Character) */}
                {activeEnv.isIndoor && (
                  <div
                    style={{
                      left: bookPicked ? '32%' : '50%',
                      top: bookPicked ? '68%' : '34%',
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-blue-700 text-amber-200 text-xs font-bold border-2 border-amber-300 shadow-lg pointer-events-none transition-all duration-[1500ms] ease-in-out ${
                      actionCaption?.kind === 'book' && actionCaption.phase === 'acting'
                        ? 'ring-4 ring-amber-300/70 scale-110'
                        : ''
                    }`}
                  >
                    Storybook {bookPicked ? '(In hand)' : '(On shelf)'}
                  </div>
                )}

                {/* Interactive Object Hotspots in 2D */}
                {activeEnv.interactiveObjects.map((obj) => (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleObjectQuickAction(obj);
                    }}
                    style={{ left: `${obj.position2D.x}%`, top: `${obj.position2D.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl bg-slate-950/90 hover:bg-indigo-700 text-white text-xs font-bold border shadow-md transition-all ${
                      (obj.interactiveType === 'toggle-lamp' && actionCaption?.kind === 'lamp' && actionCaption.phase === 'acting') ||
                      (obj.interactiveType === 'pick-book' && actionCaption?.kind === 'book' && actionCaption.phase === 'acting')
                        ? 'border-amber-300 ring-2 ring-amber-300'
                        : 'border-white/80'
                    }`}
                  >
                    {obj.nameEn}
                    {obj.interactiveType === 'toggle-lamp' ? (lampOn ? ' (ON)' : ' (OFF)') : ''}
                    {obj.interactiveType === 'toggle-door' ? (doorOpen ? ' (Open)' : ' (Closed)') : ''}
                    {obj.interactiveType === 'pick-book' ? (bookPicked ? ' (In hand)' : ' (On shelf)') : ''}
                  </button>
                ))}

                {/* 2D Target Drop Zone */}
                <div
                  style={{
                    left: focusMovable === 'avatar' ? '74%' : '54%',
                    top: focusMovable === 'avatar' ? '48%' : '70%',
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-4 border-dashed border-emerald-400 bg-emerald-500/20 flex items-center justify-center text-white text-xs font-bold text-center p-2 pointer-events-none"
                >
                  Điểm đích
                </div>

                {/* Movable 2D Object / Character */}
                <div
                  style={{ left: `${pos2D.x}%`, top: `${pos2D.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs shadow-lg border-2 border-white transition-all duration-150 pointer-events-none"
                >
                  {focusMovable === 'avatar' ? 'Nhân vật chính' : 'Quả bóng / Vật thể'}
                </div>
              </div>
            )}

            {/* Non-blurred solid top status bar (ZERO backdrop-filter over WebGL!) */}
            <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
                <span className="px-3 py-1.5 rounded-lg bg-slate-950/90 text-white text-xs font-bold">
                  Đèn: {lampOn ? 'Bật' : 'Tắt'} · Sách: {bookPicked ? 'Đang cầm' : 'Trên kệ'} · Cửa:{' '}
                  {doorOpen ? 'Mở' : 'Đóng'}
                </span>
                {actionCaption ? (
                  <span
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-bold shadow-md border ${
                      actionCaption.phase === 'acting'
                        ? 'bg-amber-950/95 text-amber-100 border-amber-400/70'
                        : 'bg-emerald-950/95 text-emerald-100 border-emerald-400/70'
                    }`}
                  >
                    {actionCaption.text}
                  </span>
                ) : (
                  lastPropName && (
                    <span className="px-3 py-1.5 rounded-lg bg-indigo-900/95 text-white text-xs font-semibold">
                      Vừa chạm: {lastPropName}
                    </span>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowNarration((v) => !v)}
                className="pointer-events-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950/90 hover:bg-slate-800 text-white text-xs font-semibold border border-slate-700"
              >
                {showNarration ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showNarration ? 'Thu gọn lời dẫn' : 'Hiện lời dẫn'}
              </button>
            </div>

            {/* Collapsible Subtitle / Narration Overlay — auto-tucks out of the way during active 3D animations */}
            {showNarration && subtitleMode !== 'hidden' && !isInteractionAnimating && (
              <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-slate-950/92 text-white p-3.5 border border-slate-700/80">
                {(subtitleMode === 'en-only' || subtitleMode === 'en-vi') && (
                  <p className="text-[15px] font-semibold leading-snug">{activeEnv.narrationEn}</p>
                )}
                {(subtitleMode === 'en-vi' || subtitleMode === 'vi-support') && (
                  <p className={`text-xs ${subtitleMode === 'vi-support' ? 'text-[14px] font-medium text-white' : 'mt-1 text-slate-300'}`}>
                    {activeEnv.subtitleVi}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Complete Control Bar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRenderMode((m) => (m === '3d' ? '2d' : '3d'))}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs whitespace-nowrap"
              >
                {renderMode === '3d' ? <Layers className="w-4 h-4" /> : <Box className="w-4 h-4" />}
                Chuyển đổi 2D/3D ({renderMode.toUpperCase()})
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                Khôi phục góc nhìn & Làm lại
              </button>

              <button
                type="button"
                onClick={handleFullscreen}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <Maximize2 className="w-4 h-4" />
                Toàn màn hình
              </button>

              <button
                type="button"
                onClick={() => {
                  if (renderMode === '3d' && engine3DRef.current) {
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

              <button
                type="button"
                onClick={() => engine3DRef.current?.zoomIn()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <ZoomIn className="w-4 h-4" />
                Phóng to
              </button>

              <button
                type="button"
                onClick={() => engine3DRef.current?.zoomOut()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                <ZoomOut className="w-4 h-4" />
                Thu nhỏ
              </button>

              <button
                type="button"
                onClick={() => {
                  if (renderMode === '3d' && engine3DRef.current) {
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
                Di chuyển camera
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs whitespace-nowrap"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-indigo-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
                {soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}
              </button>

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Captions className="w-4 h-4 text-indigo-600" />
                <select
                  value={subtitleMode}
                  onChange={(e) => setSubtitleMode(e.target.value as SubtitleMode)}
                  className="bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none"
                >
                  {SUBTITLE_MODES.map((sm) => (
                    <option key={sm.id} value={sm.id}>
                      {sm.label}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => maybeSpeak(`${activeEnv.narrationEn} ${currentTask.instructionEn}`)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-xs whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                Nghe phát âm
              </button>

              <button
                type="button"
                onClick={() => setShowRecorder((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs whitespace-nowrap"
              >
                <Mic className="w-4 h-4" />
                Ghi âm nói
              </button>
            </div>

            {/* Interactive Scene Actions: Lamp, Door, Book, Spatial Controls */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={triggerLampAction}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    lampOn
                      ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {lampOn ? 'Tắt đèn (Turn off)' : 'Bật đèn (Turn on)'}
                </button>

                {activeEnv.isIndoor && (
                  <>
                    <button
                      type="button"
                      onClick={triggerDoorAction}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 text-xs font-bold"
                    >
                      <DoorOpen className="w-3.5 h-3.5" />
                      {doorOpen ? 'Đóng cửa' : 'Mở cửa'}
                    </button>

                    <button
                      type="button"
                      onClick={triggerBookAction}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        bookPicked
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100'
                      }`}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {bookPicked ? 'Đặt lại sách (Put the book back)' : 'Cầm sách (Pick up book)'}
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
                  Di chuyển {focusMovable === 'avatar' ? 'nhân vật' : 'vật thể'}:
                </span>
                <button type="button" onClick={() => handleNudge(-0.65, 0)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200" title="Sang trái">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => handleNudge(0, -0.65)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200" title="Đi tới">
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => handleNudge(0, 0.65)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200" title="Đi lùi">
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => handleNudge(0.65, 0)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200" title="Sang phải">
                  <ArrowRight className="w-4 h-4" />
                </button>
                {focusMovable === 'ball' && renderMode === '3d' && (
                  <>
                    <button
                      type="button"
                      onClick={() => engine3DRef.current?.placeBallOnTable()}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-bold"
                    >
                      Đặt LÊN bàn (ON)
                    </button>
                    <button
                      type="button"
                      onClick={() => engine3DRef.current?.placeBallUnderTable()}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 text-xs font-bold"
                    >
                      Đặt DƯỚI bàn (UNDER)
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Clicked Object / Character Bilingual Inspector Card */}
          {(inspectedObject || inspectedChar) && (
            <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-5 flex flex-wrap items-start justify-between gap-4">
              {inspectedObject ? (
                <div className="space-y-1 flex-1 min-w-[240px]">
                  <p className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-300">
                    Đồ vật tương tác đang chọn
                  </p>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    {inspectedObject.nameEn}{' '}
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      {inspectedObject.phonetic}
                    </span>
                  </h3>
                  <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-200">
                    Nghĩa tiếng Việt: {inspectedObject.nameVi}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 italic">
                    “{inspectedObject.exampleEn}”
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{inspectedObject.actionHintVi}</p>
                </div>
              ) : (
                inspectedChar && (
                  <div className="space-y-1 flex-1 min-w-[240px]">
                    <p className="text-xs font-bold uppercase text-teal-700 dark:text-teal-300">
                      Nhân vật 3D đang trò chuyện ({inspectedChar.roleVi})
                    </p>
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{inspectedChar.name}</h3>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      “{inspectedChar.dialogueEn}”
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{inspectedChar.dialogueVi}</p>
                  </div>
                )
              )}

              <button
                type="button"
                onClick={() =>
                  maybeSpeak(
                    inspectedObject
                      ? `${inspectedObject.nameEn}. ${inspectedObject.exampleEn}`
                      : inspectedChar?.dialogueEn || '',
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold"
              >
                <Volume2 className="w-4 h-4" />
                Nghe lại phát âm
              </button>
            </div>
          )}
        </div>

        {/* Right Sidebar: Tasks, Characters Roleplay, Vocabulary & Recorder */}
        <aside className="xl:col-span-4 space-y-4">
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Nhiệm vụ thực hành ({taskIndex + 1}/{activeEnv.tasks.length})
              </h2>
              <span className="text-xs font-bold text-teal-700 dark:text-teal-400">
                {LEVEL_META[currentTask.cambridgeLevel].shortName}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {PRACTICE_MODES.find((m) => m.id === practiceMode)?.desc}
            </p>

            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 space-y-1.5">
              <p className="text-[16px] font-bold text-indigo-950 dark:text-indigo-100">
                {currentTask.instructionEn}
              </p>
              {practiceMode !== 'challenge' && (
                <p className="text-sm text-indigo-800 dark:text-indigo-300">{currentTask.instructionVi}</p>
              )}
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

            {practiceMode !== 'challenge' && (
              <p className="text-xs text-slate-500 dark:text-slate-400">Gợi ý: {currentTask.hintEn}</p>
            )}

            {practiceMode === 'teacher' && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                <p className="font-bold">Gợi ý tổ chức lớp học (Teacher Mode):</p>
                <p>1. Chiếu toàn màn hình, mời 1 học sinh lên tương tác chạm đồ vật 3D và đọc câu mẫu.</p>
                <p>2. Hỏi cả lớp câu hỏi mở rộng theo trình độ {LEVEL_META[level].shortName} ({LEVEL_META[level].cefr}).</p>
              </div>
            )}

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
                Tiếp theo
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

          {/* Characters in Scene (Interactive Role Play Cast) */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-600" />
              Nhân vật trong bối cảnh ({activeEnv.characters.length})
            </h3>
            <div className="space-y-2">
              {activeEnv.characters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setInspectedChar(ch);
                    setInspectedObject(null);
                    maybeSpeak(ch.dialogueEn);
                  }}
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-left transition-colors flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{ch.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ch.roleVi}</p>
                  </div>
                  <Volume2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          </section>

          {/* Vocabulary in Scene */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Từ vựng bối cảnh</h3>
            <div className="grid grid-cols-1 gap-2">
              {activeEnv.vocabulary.map((v) => (
                <button
                  key={v.word}
                  type="button"
                  onClick={() => maybeSpeak(`${v.word}. ${v.exampleEn}`)}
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

          {(showRecorder || currentTask.type === 'speak-record' || practiceMode === 'roleplay') && (
            <SpeakingRecorder
              lessonId={activeEnv.id}
              lessonTitle={`Cambridge 3D World: ${activeEnv.nameEn}`}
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
