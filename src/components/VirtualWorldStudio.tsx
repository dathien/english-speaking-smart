import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Box,
  Captions,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crosshair,
  DoorOpen,
  Download,
  Edit3,
  Eye,
  EyeOff,
  HardDrive,
  Layers,
  Lightbulb,
  Maximize2,
  MessageSquare,
  Mic,
  Move,
  RotateCcw,
  RotateCw,
  Search,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  VIRTUAL_WORLD_ENVS,
  getVirtualWorldCountsByLevel,
} from '../data/virtualWorldData';
import { CAMBRIDGE_LEVELS_ORDER, LEVEL_META } from '../data/assets';
import { useCambridge } from '../context/CambridgeContext';
import { speakText } from '../engines/SpeakingEngine';
import {
  VirtualWorld3DEngine,
  type VirtualWorld3DHandle,
  type VirtualWorldClickEvent,
  type VirtualWorldInteractionEvent,
} from '../engines/VirtualWorld3DEngine';
import {
  cacheLabEnvironmentOffline,
  clearHotspotOverrides,
  createEmptyProgress,
  hydrateLabProgressMap,
  hydrateOfflinePacks,
  loadHotspotOverridesSync,
  loadLabProgressMapSync,
  loadOfflinePacksSync,
  removeLabEnvironmentOffline,
  saveHotspotOverrides,
  updateLabProgressRecord,
  type LabOfflineMap,
  type LabProgressMap,
} from '../engines/LabProgressEngine';
import { SpeakingRecorder } from './SpeakingRecorder';
import type {
  CambridgeLevel,
  VirtualWorldActionSpec,
  VirtualWorldCharacterSpec,
  VirtualWorldEnv,
  VirtualWorldObjectSpec,
} from '../types';

type SubtitleMode = 'en-only' | 'en-vi' | 'vi-support' | 'hidden';
type RightPanelTab = 'tasks' | 'vocab' | 'dialogue' | 'speaking';
type CatalogStatusFilter = 'all' | 'in-progress' | 'completed' | 'offline';

interface VirtualWorldStudioProps {
  initialEnvId?: string | null;
  ttsAccent: 'en-GB' | 'en-US';
  ttsRate: number;
  externalEnvScope?: 'all' | 'level';
  externalRenderMode?: '3d' | '2d';
  catalogReturnTick?: number;
  onRenderModeChange?: (mode: '3d' | '2d') => void;
  onActiveEnvChange?: (envId: string | null) => void;
}

const SUBTITLE_MODES: Array<{ id: SubtitleMode; label: string }> = [
  { id: 'en-vi', label: 'Song ngữ EN + VI' },
  { id: 'en-only', label: 'Chỉ tiếng Anh' },
  { id: 'vi-support', label: 'Hỗ trợ tiếng Việt' },
  { id: 'hidden', label: 'Ẩn phụ đề' },
];

/**
 * Smart Label Layout anti-overlap solver for 2D hotspots:
 * ensures interactive pin labels never collide or stack over one another.
 */
function resolveNonOverlappingHotspots(
  objects: VirtualWorldObjectSpec[],
  overrides: Record<string, { x: number; y: number }>,
): Record<string, { x: number; y: number }> {
  const pts = objects.map((o) => {
    const ov = overrides[o.id];
    return {
      id: o.id,
      x: ov ? ov.x : o.position2D.x,
      y: ov ? ov.y : o.position2D.y,
    };
  });

  const minDx = 17;
  const minDy = 10.5;
  for (let pass = 0; pass < 8; pass++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].x - pts[i].x;
        const dy = pts[j].y - pts[i].y;
        if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
          const pushY = (minDy - Math.abs(dy)) * 0.55 * (dy >= 0 ? 1 : -1);
          const pushX = (minDx - Math.abs(dx)) * 0.35 * (dx >= 0 ? 1 : -1);
          pts[i].y = Math.max(15, Math.min(86, pts[i].y - pushY));
          pts[j].y = Math.max(15, Math.min(86, pts[j].y + pushY));
          pts[i].x = Math.max(12, Math.min(88, pts[i].x - pushX));
          pts[j].x = Math.max(12, Math.min(88, pts[j].x + pushX));
        }
      }
    }
  }

  const map: Record<string, { x: number; y: number }> = {};
  pts.forEach((p) => {
    map[p.id] = { x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 };
  });
  return map;
}

export const VirtualWorldStudio: React.FC<VirtualWorldStudioProps> = ({
  initialEnvId,
  ttsAccent,
  ttsRate,
  externalEnvScope,
  externalRenderMode,
  catalogReturnTick = 0,
  onRenderModeChange,
  onActiveEnvChange,
}) => {
  const { level, graphicsQuality, setGraphicsQuality, markWorldEnvCompleted } = useCambridge();
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const engine3DRef = useRef<VirtualWorld3DHandle | null>(null);

  // Dynamically computed level counts from the real 30-environment dataset
  const levelCounts = useMemo(() => getVirtualWorldCountsByLevel(), []);

  // View state: null = Catalog View (default!), string = Practice View for that envId
  const [activeEnvId, setActiveEnvId] = useState<string | null>(() => {
    if (initialEnvId && VIRTUAL_WORLD_ENVS.some((e) => e.id === initialEnvId)) {
      return initialEnvId;
    }
    return null;
  });

  // Catalog filter state: synced with Header level or 'all'
  const [catalogLevelFilter, setCatalogLevelFilter] = useState<'all' | CambridgeLevel>(() =>
    externalEnvScope === 'level' ? level : 'all',
  );
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogStatusFilter, setCatalogStatusFilter] = useState<CatalogStatusFilter>('all');

  // Render mode: 2D or 3D
  const [renderMode, setRenderMode] = useState<'3d' | '2d'>(externalRenderMode || '3d');

  // Real persisted progress + offline cache packs (Dexie + localStorage)
  const [progressMap, setProgressMap] = useState<LabProgressMap>(() => loadLabProgressMapSync());
  const [offlineMap, setOfflineMap] = useState<LabOfflineMap>(() => loadOfflinePacksSync());
  const [cachingEnvId, setCachingEnvId] = useState<string | null>(null);

  // Practice stage & learning states
  const [rightTab, setRightTab] = useState<RightPanelTab>('tasks');
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>('en-vi');
  const [showNarration, setShowNarration] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [taskIndex, setTaskIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isPanMode, setIsPanMode] = useState(false);

  // Scene interaction states (shared 2D & 3D parity, reset cleanly on scene switch)
  const [lampOn, setLampOn] = useState(true);
  const [doorOpen, setDoorOpen] = useState(false);
  const [bookPicked, setBookPicked] = useState(false);
  const [triggeredActionIds, setTriggeredActionIds] = useState<string[]>([]);
  const [interactedObjectIds, setInteractedObjectIds] = useState<string[]>([]);
  const [isInteractionAnimating, setIsInteractionAnimating] = useState(false);
  const [actionCaption, setActionCaption] = useState<{
    text: string;
    phase: 'acting' | 'done';
    kind: 'lamp' | 'book' | 'door' | 'custom';
  } | null>(null);
  const captionTimerRef = useRef<number | null>(null);
  const [inspectedObject, setInspectedObject] = useState<VirtualWorldObjectSpec | null>(null);
  const [inspectedChar, setInspectedChar] = useState<VirtualWorldCharacterSpec | null>(null);
  const [lastPropName, setLastPropName] = useState<string | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [taskFeedback, setTaskFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // 2D stage interactive state: moveable coordinates, Smart Focus zoom, Hotspot Editor
  const [pos2D, setPos2D] = useState<{ x: number; y: number }>({ x: 38, y: 78 });
  const [placedMode2D, setPlacedMode2D] = useState<'none' | 'on' | 'under'>('none');
  const [focus2D, setFocus2D] = useState<{ x: number; y: number; label: string } | null>(null);
  const [hotspotEditMode, setHotspotEditMode] = useState(false);
  const [editingHotspotId, setEditingHotspotId] = useState<string | null>(null);
  const [hotspotOverrides, setHotspotOverrides] = useState<Record<string, { x: number; y: number }>>({});

  // Practice session timer ref (tracks real elapsed seconds per environment)
  const sessionStartRef = useRef<number>(Date.now());
  const prevHeaderLevelRef = useRef<CambridgeLevel>(level);
  const prevReturnTickRef = useRef<number>(catalogReturnTick);

  // Hydrate persisted Dexie data on mount
  useEffect(() => {
    let alive = true;
    void hydrateLabProgressMap().then((m) => {
      if (alive) setProgressMap(m);
    });
    void hydrateOfflinePacks().then((o) => {
      if (alive) setOfflineMap(o);
    });
    return () => {
      alive = false;
      if (captionTimerRef.current) window.clearTimeout(captionTimerRef.current);
    };
  }, []);

  // Resolve active environment strictly from VIRTUAL_WORLD_ENVS (NO Living Room fallback!)
  const activeEnv: VirtualWorldEnv | null = useMemo(() => {
    if (!activeEnvId) return null;
    return VIRTUAL_WORLD_ENVS.find((e) => e.id === activeEnvId) || null;
  }, [activeEnvId]);

  const flushSessionTime = useCallback(
    async (env: VirtualWorldEnv | null, currentTaskIdx: number, currentMode: '2d' | '3d') => {
      if (!env) return;
      const elapsedSec = Math.max(0, Math.round((Date.now() - sessionStartRef.current) / 1000));
      sessionStartRef.current = Date.now();
      if (elapsedSec <= 0) return;
      const updated = await updateLabProgressRecord(env.id, env.tasks.length, (prev) => ({
        practiceSeconds: prev.practiceSeconds + elapsedSec,
        lastTaskIndex: currentTaskIdx,
        lastMode: currentMode,
      }));
      setProgressMap((prev) => ({ ...prev, [env.id]: updated }));
    },
    [],
  );

  // Reset per-scene interaction state cleanly whenever opening a new environment
  const resetSceneInteractionState = useCallback((env: VirtualWorldEnv) => {
    if (captionTimerRef.current) {
      window.clearTimeout(captionTimerRef.current);
      captionTimerRef.current = null;
    }
    const saved = loadLabProgressMapSync()[env.id];
    const startIdx =
      saved && saved.lastTaskIndex >= 0 && saved.lastTaskIndex < env.tasks.length
        ? saved.lastTaskIndex
        : 0;
    setTaskIndex(startIdx);
    setSelectedChoice(null);
    setTaskFeedback(null);
    setInspectedObject(null);
    setInspectedChar(null);
    setLastPropName(null);
    setActionCaption(null);
    setIsInteractionAnimating(false);
    setIsAutoRotating(false);
    setIsPanMode(false);
    setLampOn(true);
    setDoorOpen(false);
    setBookPicked(false);
    setTriggeredActionIds([]);
    setInteractedObjectIds([]);
    setPlacedMode2D('none');
    setFocus2D(null);
    setHotspotEditMode(false);
    setEditingHotspotId(null);
    setHotspotOverrides(loadHotspotOverridesSync(env.id));

    const movable = env.interactiveObjects.find((o) => o.interactiveType === 'moveable');
    setPos2D(movable ? { ...movable.position2D } : { x: 38, y: 78 });
    sessionStartRef.current = Date.now();
  }, []);

  const openEnvironment = useCallback(
    (env: VirtualWorldEnv, mode?: '2d' | '3d') => {
      void flushSessionTime(activeEnv, taskIndex, renderMode);
      const nextMode = mode || renderMode;
      setRenderMode(nextMode);
      onRenderModeChange?.(nextMode);
      setActiveEnvId(env.id);
      onActiveEnvChange?.(env.id);
      setRightTab('tasks');
      resetSceneInteractionState(env);
    },
    [activeEnv, taskIndex, renderMode, flushSessionTime, onRenderModeChange, onActiveEnvChange, resetSceneInteractionState],
  );

  const returnToCatalog = useCallback(
    (nextLevelFilter?: 'all' | CambridgeLevel) => {
      void flushSessionTime(activeEnv, taskIndex, renderMode);
      setActiveEnvId(null);
      onActiveEnvChange?.(null);
      if (nextLevelFilter !== undefined) {
        setCatalogLevelFilter(nextLevelFilter);
      }
    },
    [activeEnv, taskIndex, renderMode, flushSessionTime, onActiveEnvChange],
  );

  // Sync deep-link initialEnvId from Unit workspace
  useEffect(() => {
    if (initialEnvId) {
      const match = VIRTUAL_WORLD_ENVS.find((e) => e.id === initialEnvId);
      if (match && match.id !== activeEnvId) {
        setActiveEnvId(match.id);
        setRightTab('tasks');
        resetSceneInteractionState(match);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEnvId]);

  // Sync external contextual bar actions ("Tất cả 30 môi trường" / "Theo cấp độ ...")
  useEffect(() => {
    if (externalEnvScope === 'all') {
      setCatalogLevelFilter('all');
    } else if (externalEnvScope === 'level') {
      setCatalogLevelFilter(level);
    }
  }, [externalEnvScope, level]);

  useEffect(() => {
    if (catalogReturnTick !== prevReturnTickRef.current) {
      prevReturnTickRef.current = catalogReturnTick;
      returnToCatalog(externalEnvScope === 'level' ? level : 'all');
    }
  }, [catalogReturnTick, externalEnvScope, level, returnToCatalog]);

  useEffect(() => {
    if (externalRenderMode) {
      setRenderMode(externalRenderMode);
    }
  }, [externalRenderMode]);

  // CRITICAL: Sync Header Cambridge Level Change!
  // Never keep Starters Living Room open when the user switches Header to FCE, Flyers, etc.!
  useEffect(() => {
    if (prevHeaderLevelRef.current !== level) {
      prevHeaderLevelRef.current = level;
      setCatalogLevelFilter(level);
      if (activeEnv && activeEnv.primaryLevel !== level) {
        void flushSessionTime(activeEnv, taskIndex, renderMode);
        setActiveEnvId(null);
        onActiveEnvChange?.(null);
      }
    }
  }, [level, activeEnv, taskIndex, renderMode, flushSessionTime, onActiveEnvChange]);

  // Filtered environments for Catalog & Prev/Next navigation
  const catalogEnvs = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return VIRTUAL_WORLD_ENVS.filter((env) => {
      if (catalogLevelFilter !== 'all' && env.primaryLevel !== catalogLevelFilter) {
        return false;
      }
      if (catalogStatusFilter !== 'all') {
        const rec = progressMap[env.id] || createEmptyProgress(env.id);
        if (catalogStatusFilter === 'offline' && !offlineMap[env.id]) return false;
        if (catalogStatusFilter === 'in-progress' && rec.status !== 'in-progress') return false;
        if (
          catalogStatusFilter === 'completed' &&
          rec.status !== 'completed' &&
          rec.status !== 'passed'
        ) {
          return false;
        }
      }
      if (q) {
        const hay = `${env.index} ${env.nameEn} ${env.nameVi} ${env.topicEn} ${env.topicVi} ${env.objectiveVi} ${env.vocabulary.map((v) => v.word).join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [catalogLevelFilter, catalogSearch, catalogStatusFilter, progressMap, offlineMap]);

  // Real overall progress stats across all 30 environments
  const overallStats = useMemo(() => {
    const totalEnvs = VIRTUAL_WORLD_ENVS.length;
    const totalTasks = VIRTUAL_WORLD_ENVS.reduce((sum, e) => sum + e.tasks.length, 0);
    let completedTasks = 0;
    let completedEnvs = 0;
    VIRTUAL_WORLD_ENVS.forEach((e) => {
      const rec = progressMap[e.id];
      if (rec) {
        completedTasks += rec.completedTaskIds.length;
        if (rec.status === 'completed' || rec.status === 'passed') {
          completedEnvs += 1;
        }
      }
    });
    const offlineCount = Object.keys(offlineMap).length;
    return { totalEnvs, totalTasks, completedTasks, completedEnvs, offlineCount };
  }, [progressMap, offlineMap]);

  // Navigation list for Previous / Next environment buttons in Practice View
  const practiceNavList = useMemo(() => {
    if (!activeEnv) return VIRTUAL_WORLD_ENVS;
    if (catalogLevelFilter !== 'all') {
      const sameLvl = VIRTUAL_WORLD_ENVS.filter((e) => e.primaryLevel === catalogLevelFilter);
      if (sameLvl.some((e) => e.id === activeEnv.id)) return sameLvl;
    }
    return VIRTUAL_WORLD_ENVS;
  }, [activeEnv, catalogLevelFilter]);

  const activeNavIdx = activeEnv ? practiceNavList.findIndex((e) => e.id === activeEnv.id) : -1;
  const prevEnv = activeNavIdx > 0 ? practiceNavList[activeNavIdx - 1] : null;
  const nextEnv =
    activeNavIdx >= 0 && activeNavIdx + 1 < practiceNavList.length
      ? practiceNavList[activeNavIdx + 1]
      : null;

  // Toggle offline cache pack for an environment
  const handleToggleOfflinePack = async (env: VirtualWorldEnv) => {
    if (cachingEnvId) return;
    setCachingEnvId(env.id);
    try {
      if (offlineMap[env.id]) {
        await removeLabEnvironmentOffline(env);
        setOfflineMap((prev) => {
          const copy = { ...prev };
          delete copy[env.id];
          return copy;
        });
      } else {
        const rec = await cacheLabEnvironmentOffline(env);
        setOfflineMap((prev) => ({ ...prev, [env.id]: rec }));
      }
    } finally {
      setCachingEnvId(null);
    }
  };

  // =========================================================================
  // PRACTICE VIEW LOGIC (Hooks stay unconditionally above early return!)
  // =========================================================================
  const resolvedHotspots2D = useMemo(() => {
    if (!activeEnv) return {};
    return resolveNonOverlappingHotspots(activeEnv.interactiveObjects, hotspotOverrides);
  }, [activeEnv, hotspotOverrides]);

  const currentTask = activeEnv ? activeEnv.tasks[taskIndex % activeEnv.tasks.length] : null;
  const focusMovable: 'ball' | 'avatar' = currentTask?.targetItemId === 'avatar' ? 'avatar' : 'ball';
  const activeProgress = activeEnv ? progressMap[activeEnv.id] || createEmptyProgress(activeEnv.id) : null;

  const hasLampInScene = useMemo(
    () => Boolean(activeEnv?.interactiveObjects.some((o) => o.interactiveType === 'toggle-lamp')),
    [activeEnv],
  );
  const hasBookInScene = useMemo(
    () => Boolean(activeEnv?.interactiveObjects.some((o) => o.interactiveType === 'pick-book')),
    [activeEnv],
  );
  const hasDoorInScene = useMemo(
    () => Boolean(activeEnv?.interactiveObjects.some((o) => o.interactiveType === 'toggle-door')),
    [activeEnv],
  );
  const hasMovableInScene = useMemo(
    () => Boolean(activeEnv?.interactiveObjects.some((o) => o.interactiveType === 'moveable')),
    [activeEnv],
  );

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

  const recordActionCompleted = (actionId?: string, objectId?: string) => {
    if (actionId) {
      setTriggeredActionIds((prev) => (prev.includes(actionId) ? prev : [...prev, actionId]));
    }
    if (objectId) {
      setInteractedObjectIds((prev) => (prev.includes(objectId) ? prev : [...prev, objectId]));
    }
  };

  const recordTaskVerified = async (taskId: string) => {
    if (!activeEnv) return;
    const elapsedSec = Math.max(1, Math.round((Date.now() - sessionStartRef.current) / 1000));
    sessionStartRef.current = Date.now();
    const updated = await updateLabProgressRecord(activeEnv.id, activeEnv.tasks.length, (prev) => ({
      completedTaskIds: [...prev.completedTaskIds, taskId],
      practiceSeconds: prev.practiceSeconds + elapsedSec,
      lastTaskIndex: taskIndex,
      lastMode: renderMode,
    }));
    setProgressMap((prev) => ({ ...prev, [activeEnv.id]: updated }));
    if (updated.status === 'completed' || updated.status === 'passed') {
      markWorldEnvCompleted(activeEnv.id);
    }
  };

  const handleInteractionUpdate = (ev: VirtualWorldInteractionEvent) => {
    clearCaptionTimer();
    if (ev.kind === 'lamp') setLampOn(ev.state);
    if (ev.kind === 'book') setBookPicked(ev.state);
    if (ev.kind === 'door') setDoorOpen(ev.state);
    if (ev.actionId) recordActionCompleted(ev.actionId);

    setLastPropName(null);
    setIsInteractionAnimating(ev.active);

    if (ev.phase === 'start') {
      setActionCaption({ text: ev.commandEn, phase: 'acting', kind: ev.kind });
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
    kind: 'lamp' | 'book' | 'door' | 'custom',
    nextState: boolean,
    commandEn: string,
    resultEn: string,
    durationMs: number,
  ) => {
    clearCaptionTimer();
    setLastPropName(null);
    setIsInteractionAnimating(durationMs > 300);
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

  const handleSmartFocus = (objectId?: string) => {
    if (!activeEnv) return;
    const targetId = objectId || currentTask?.targetItemId || activeEnv.interactiveObjects[0]?.id;
    if (!targetId) return;
    const objSpec = activeEnv.interactiveObjects.find((o) => o.id === targetId);
    if (objSpec) {
      setInspectedObject(objSpec);
      setInspectedChar(null);
    }
    if (renderMode === '3d') {
      engine3DRef.current?.focusOnObject(targetId);
    } else if (objSpec) {
      const pt = resolvedHotspots2D[objSpec.id] || objSpec.position2D;
      setFocus2D({ x: pt.x, y: pt.y, label: objSpec.nameEn });
    }
  };

  const executeSceneAction = (action: VirtualWorldActionSpec) => {
    if (!activeEnv) return;
    const targetObj = activeEnv.interactiveObjects.find((o) => o.id === action.targetObjectId);
    if (targetObj) {
      setInspectedObject(targetObj);
      setInspectedChar(null);
    }
    recordActionCompleted(action.id, action.targetObjectId);

    if (action.engineAction === 'toggle-lamp') {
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
          750,
        );
      }
      return;
    }

    if (action.engineAction === 'toggle-door') {
      if (renderMode === '3d' && engine3DRef.current) {
        const next = engine3DRef.current.toggleDoor();
        setDoorOpen(next);
      } else {
        const next = !doorOpen;
        run2DAnimatedInteraction(
          'door',
          next,
          action.commandEn,
          next ? action.resultEn : 'The door is closed.',
          420,
        );
      }
      return;
    }

    if (action.engineAction === 'pick-book') {
      if (renderMode === '3d' && engine3DRef.current) {
        const next = engine3DRef.current.toggleBook();
        setBookPicked(next);
      } else {
        const next = !bookPicked;
        run2DAnimatedInteraction(
          'book',
          next,
          next ? action.commandEn : 'Put the book back on the shelf.',
          next ? action.resultEn : 'The book is back on the shelf.',
          1200,
        );
      }
      return;
    }

    if (action.engineAction === 'place-on') {
      if (renderMode === '3d') {
        engine3DRef.current?.placeBallOnTable();
      } else {
        setPos2D({ x: 54, y: 66 });
        setPlacedMode2D('on');
      }
      run2DAnimatedInteraction('custom', true, action.commandEn, action.resultEn, 280);
      return;
    }

    if (action.engineAction === 'place-under') {
      if (renderMode === '3d') {
        engine3DRef.current?.placeBallUnderTable();
      } else {
        setPos2D({ x: 54, y: 76 });
        setPlacedMode2D('under');
      }
      run2DAnimatedInteraction('custom', true, action.commandEn, action.resultEn, 280);
      return;
    }

    // Custom scene-specific action (Airport check-in, Market scale, Hospital checkup, Conference podium, etc.)
    if (renderMode === '3d' && engine3DRef.current) {
      engine3DRef.current.triggerCustomAction(action);
    } else {
      if (targetObj) {
        const pt = resolvedHotspots2D[targetObj.id] || targetObj.position2D;
        setFocus2D({ x: pt.x, y: pt.y, label: targetObj.nameEn });
      }
      run2DAnimatedInteraction('custom', true, action.commandEn, action.resultEn, 320);
    }
  };

  const handleSceneClick = (ev: VirtualWorldClickEvent) => {
    if (!activeEnv) return;
    if (ev.kind === 'character' && ev.characterSpec) {
      setInspectedChar(ev.characterSpec);
      setInspectedObject(null);
      setLastPropName(null);
      recordActionCompleted(undefined, ev.characterSpec.id);
      maybeSpeak(ev.characterSpec.dialogueEn);
      return;
    }
    if (ev.kind === 'object' && ev.objectSpec) {
      setInspectedObject(ev.objectSpec);
      setInspectedChar(null);
      setLastPropName(null);
      recordActionCompleted(ev.toggledState?.customActionId || ev.objectSpec.actionId, ev.objectSpec.id);
      const isAnimatedToggle =
        ev.toggledState?.lampOn !== undefined ||
        ev.toggledState?.doorOpen !== undefined ||
        ev.toggledState?.bookPicked !== undefined ||
        Boolean(ev.toggledState?.customActionId);
      if (ev.toggledState?.lampOn !== undefined) setLampOn(ev.toggledState.lampOn);
      if (ev.toggledState?.doorOpen !== undefined) setDoorOpen(ev.toggledState.doorOpen);
      if (ev.toggledState?.bookPicked !== undefined) setBookPicked(ev.toggledState.bookPicked);
      if (!isAnimatedToggle) {
        maybeSpeak(`${ev.objectSpec.nameEn}. ${ev.objectSpec.exampleEn}`);
      }
      return;
    }
    setLastPropName(ev.label);
    maybeSpeak(ev.label);
  };

  const handle2DObjectClick = (obj: VirtualWorldObjectSpec) => {
    if (!activeEnv) return;
    if (hotspotEditMode) {
      setEditingHotspotId(obj.id);
      return;
    }
    setInspectedObject(obj);
    setInspectedChar(null);
    recordActionCompleted(obj.actionId, obj.id);

    const matchedAction = activeEnv.sceneActions.find(
      (a) => a.id === obj.actionId || a.targetObjectId === obj.id,
    );
    if (matchedAction) {
      executeSceneAction(matchedAction);
    } else {
      const pt = resolvedHotspots2D[obj.id] || obj.position2D;
      setFocus2D({ x: pt.x, y: pt.y, label: obj.nameEn });
      maybeSpeak(`${obj.nameEn}. ${obj.exampleEn}`);
    }
  };

  const handleResetScene = () => {
    if (!activeEnv) return;
    clearCaptionTimer();
    engine3DRef.current?.resetScene();
    const movable = activeEnv.interactiveObjects.find((o) => o.interactiveType === 'moveable');
    setPos2D(movable ? { ...movable.position2D } : { x: 38, y: 78 });
    setPlacedMode2D('none');
    setFocus2D(null);
    setActionCaption(null);
    setIsInteractionAnimating(false);
    setIsAutoRotating(false);
    setLampOn(true);
    setDoorOpen(false);
    setBookPicked(false);
  };

  const handleRetryTask = () => {
    setSelectedChoice(null);
    setTaskFeedback(null);
    if (currentTask?.requiredActionId) {
      setTriggeredActionIds((prev) => prev.filter((id) => id !== currentTask.requiredActionId));
    }
    if (currentTask?.targetItemId) {
      setInteractedObjectIds((prev) => prev.filter((id) => id !== currentTask.targetItemId));
    }
    handleResetScene();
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
    if (!activeEnv || !currentTask) return;

    if (currentTask.type === 'dialogue-choice') {
      const choice = currentTask.choices?.find((c) => c.id === selectedChoice);
      if (!choice) {
        setTaskFeedback({ ok: false, message: 'Hãy chọn một phương án trả lời trước khi kiểm tra.' });
        return;
      }
      if (choice.isCorrect) {
        void recordTaskVerified(currentTask.id);
        setTaskFeedback({ ok: true, message: `Chính xác! ${choice.feedbackVi}` });
        maybeSpeak(choice.text);
      } else {
        setTaskFeedback({ ok: false, message: `Chưa chính xác: ${choice.feedbackVi}` });
      }
      return;
    }

    if (currentTask.type === 'interact-object') {
      const requiredAction = currentTask.requiredActionId
        ? activeEnv.sceneActions.find((a) => a.id === currentTask.requiredActionId)
        : undefined;
      const targetObj = currentTask.targetItemId
        ? activeEnv.interactiveObjects.find((o) => o.id === currentTask.targetItemId)
        : undefined;

      const didRequiredAction = currentTask.requiredActionId
        ? triggeredActionIds.includes(currentTask.requiredActionId)
        : false;
      const didTargetObject = currentTask.targetItemId
        ? interactedObjectIds.includes(currentTask.targetItemId) ||
          (targetObj?.interactiveType === 'toggle-lamp' && !lampOn) ||
          (targetObj?.interactiveType === 'toggle-door' && doorOpen) ||
          (targetObj?.interactiveType === 'pick-book' && bookPicked)
        : Boolean(inspectedObject || inspectedChar || triggeredActionIds.length > 0);

      if (didRequiredAction || didTargetObject) {
        void recordTaskVerified(currentTask.id);
        setTaskFeedback({
          ok: true,
          message: `Hoàn thành nhiệm vụ! Câu mẫu: "${currentTask.modelAnswerEn}"`,
        });
        maybeSpeak(currentTask.modelAnswerEn);
      } else {
        const hintLabel = requiredAction?.labelVi || targetObj?.nameVi || 'vật thể mục tiêu';
        setTaskFeedback({
          ok: false,
          message: `Hãy thực hiện thao tác "${hintLabel}" trong bối cảnh (hoặc bấm nút "Tập trung vật thể") trước khi kiểm tra.`,
        });
      }
      return;
    }

    if (currentTask.type === 'speak-record') {
      void recordTaskVerified(currentTask.id);
      setTaskFeedback({
        ok: true,
        message: `Đã ghi nhận luyện nói! Đối chiếu câu mẫu: "${currentTask.modelAnswerEn}"`,
      });
      maybeSpeak(currentTask.modelAnswerEn);
      return;
    }

    // Spatial placement / navigation task
    const wantsOn = (currentTask.targetPosition?.y ?? 0) > 0.5;
    const placedViaAction =
      (wantsOn && activeEnv.sceneActions.some((a) => a.engineAction === 'place-on' && triggeredActionIds.includes(a.id))) ||
      (!wantsOn && activeEnv.sceneActions.some((a) => a.engineAction === 'place-under' && triggeredActionIds.includes(a.id)));

    if (renderMode === '3d' && engine3DRef.current && currentTask.targetPosition) {
      const snap = engine3DRef.current.getStateSnapshot();
      const actual = focusMovable === 'ball' ? snap.ballPos : snap.avatarPos;
      const t = currentTask.targetPosition;
      const dist = Math.hypot(actual.x - t.x, actual.z - t.z);
      const yDiff = Math.abs(actual.y - (wantsOn ? 0.74 : 0));
      const tol = currentTask.tolerance || 1.45;
      const ok = placedViaAction || (dist <= tol && (focusMovable === 'avatar' || yDiff <= 0.55));
      if (ok) {
        void recordTaskVerified(currentTask.id);
        setTaskFeedback({
          ok: true,
          message: `Chính xác trong không gian 3D! Câu mẫu: "${currentTask.modelAnswerEn}"`,
        });
        maybeSpeak(currentTask.modelAnswerEn);
      } else {
        setTaskFeedback({
          ok: false,
          message: `Đối tượng đang cách vùng đích ${dist.toFixed(1)}m. Hãy bấm nút đặt vị trí trong thanh hành động bên dưới hoặc dùng phím mũi tên.`,
        });
      }
      return;
    }

    // 2D parity placement check
    const target2D = focusMovable === 'avatar' ? { x: 74, y: 48 } : { x: 54, y: wantsOn ? 66 : 76 };
    const dist2D = Math.hypot(pos2D.x - target2D.x, pos2D.y - target2D.y);
    const ok2D = placedViaAction || (wantsOn ? placedMode2D === 'on' : placedMode2D === 'under') || dist2D <= 18;
    if (ok2D) {
      void recordTaskVerified(currentTask.id);
      setTaskFeedback({
        ok: true,
        message: `Chính xác trong mô phỏng 2D! Câu mẫu: "${currentTask.modelAnswerEn}"`,
      });
      maybeSpeak(currentTask.modelAnswerEn);
    } else {
      setTaskFeedback({
        ok: false,
        message: 'Hãy bấm vào vùng đích màu xanh (hoặc bấm nút hành động bên dưới) để đặt đối tượng đúng vị trí.',
      });
    }
  };

  const handleNextTask = () => {
    if (!activeEnv) return;
    setSelectedChoice(null);
    setTaskFeedback(null);
    if (taskIndex + 1 < activeEnv.tasks.length) {
      setTaskIndex((i) => i + 1);
    } else if (nextEnv) {
      openEnvironment(nextEnv);
    } else {
      returnToCatalog();
    }
  };

  // =========================================================================
  // VIEW 1: LAB 2D/3D PRACTICE CATALOG (30 CAMBRIDGE ENVIRONMENTS)
  // =========================================================================
  if (!activeEnv || !currentTask || !activeProgress) {
    return (
      <div className="space-y-6">
        {/* Catalog Header & Overall Progress Summary */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-sm font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                Cambridge Interactive Practice Lab · Pre A1 – C1
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Danh mục 30 Môi trường Thực hành 2D/3D
              </h1>
              <p className="text-[15px] text-slate-600 dark:text-slate-300 max-w-3xl">
                Chọn cấp độ Cambridge và mở trực tiếp bất kỳ bối cảnh thực tế nào bằng chế độ 2D nhẹ hoặc không gian 3D tương tác để thực hành từ vựng, hội thoại và 150 nhiệm vụ giao tiếp.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 min-w-[270px]">
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 text-center">
                <p className="text-xl font-extrabold text-teal-700 dark:text-teal-400">
                  {overallStats.completedEnvs}/{overallStats.totalEnvs}
                </p>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Môi trường đạt</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 text-center">
                <p className="text-xl font-extrabold text-indigo-700 dark:text-indigo-400">
                  {overallStats.completedTasks}/{overallStats.totalTasks}
                </p>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Nhiệm vụ xong</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2.5 text-center">
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {overallStats.offlineCount}
                </p>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Đã lưu Offline</p>
              </div>
            </div>
          </div>

          {/* Horizontal Cambridge Level Filter Bar with dynamically computed real counts */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCatalogLevelFilter('all')}
              className={`min-h-[42px] px-4 rounded-[10px] text-[15px] font-bold border transition-colors whitespace-nowrap ${
                catalogLevelFilter === 'all'
                  ? 'bg-[#162C53] border-[#162C53] text-white dark:bg-indigo-600 dark:border-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              Tất cả ({VIRTUAL_WORLD_ENVS.length})
            </button>
            {CAMBRIDGE_LEVELS_ORDER.map((lvl) => {
              const meta = LEVEL_META[lvl];
              const count = levelCounts[lvl] || 0;
              const active = catalogLevelFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setCatalogLevelFilter(lvl)}
                  className={`min-h-[42px] px-3.5 rounded-[10px] text-[15px] font-bold border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-teal-700 border-teal-700 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-400'
                  }`}
                >
                  {meta.shortName} – {meta.cefr} ({count})
                </button>
              );
            })}
          </div>

          {/* Search & Status Filter Row */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Tìm môi trường thực hành (Airport, Restaurant, Job Interview, Zoo...)"
                className="w-full min-h-[42px] rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 text-[15px] text-slate-900 dark:text-white focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'Tất cả trạng thái' },
                  { id: 'in-progress', label: 'Đang thực hành' },
                  { id: 'completed', label: 'Đã hoàn thành' },
                  { id: 'offline', label: 'Đã lưu Offline' },
                ] as Array<{ id: CatalogStatusFilter; label: string }>
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setCatalogStatusFilter(st.id)}
                  className={`min-h-[40px] px-3.5 rounded-[10px] text-[15px] font-semibold border transition-colors whitespace-nowrap ${
                    catalogStatusFilter === st.id
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Results Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-[15px] font-bold text-slate-700 dark:text-slate-200">
            Đang hiển thị {catalogEnvs.length} môi trường thực hành
            {catalogLevelFilter !== 'all'
              ? ` thuộc ${LEVEL_META[catalogLevelFilter].fullName}`
              : ' (đủ 7 cấp độ Cambridge)'}
          </p>
          {(catalogSearch || catalogStatusFilter !== 'all' || catalogLevelFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setCatalogLevelFilter('all');
                setCatalogSearch('');
                setCatalogStatusFilter('all');
              }}
              className="text-[15px] font-bold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Xem toàn bộ 30 môi trường
            </button>
          )}
        </div>

        {/* 30-Environment Cards Grid */}
        {catalogEnvs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              Không tìm thấy môi trường phù hợp với bộ lọc hiện tại.
            </p>
            <button
              type="button"
              onClick={() => {
                setCatalogLevelFilter('all');
                setCatalogSearch('');
                setCatalogStatusFilter('all');
              }}
              className="min-h-[42px] px-5 rounded-[10px] bg-teal-700 hover:bg-teal-800 text-white text-[15px] font-bold"
            >
              Hiển thị đủ 30 môi trường
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {catalogEnvs.map((env) => {
              const lvlMeta = LEVEL_META[env.primaryLevel];
              const rec = progressMap[env.id] || createEmptyProgress(env.id);
              const doneTasks = rec.completedTaskIds.length;
              const totalTasks = env.tasks.length;
              const pct = Math.round((doneTasks / Math.max(1, totalTasks)) * 100);
              const offlinePack = offlineMap[env.id];
              const isCaching = cachingEnvId === env.id;

              return (
                <article
                  key={env.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md hover:border-teal-400 dark:hover:border-teal-600 transition-all"
                >
                  {/* Unique 16:9 Thumbnail */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img
                      src={env.heroImage}
                      alt={`${env.nameEn} - ${env.nameVi}`}
                      loading="lazy"
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-950/90 text-white text-xs font-extrabold">
                        #{String(env.index).padStart(2, '0')}
                      </span>
                      <span
                        className="px-2.5 py-1 rounded-lg text-white text-xs font-extrabold shadow-xs"
                        style={{ backgroundColor: lvlMeta.colorHex }}
                      >
                        {lvlMeta.shortName} · {lvlMeta.cefr}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      {rec.status === 'passed' || rec.status === 'completed' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đạt {pct}%
                        </span>
                      ) : rec.status === 'in-progress' ? (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-extrabold">
                          Đang học {doneTasks}/{totalTasks}
                        </span>
                      ) : null}
                    </div>
                    <div className="absolute bottom-2.5 right-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/85 text-white text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5" /> {env.durationMinutes} phút · {totalTasks} nhiệm vụ
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5 space-y-3.5">
                    <div>
                      <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                        {env.nameEn}
                      </h2>
                      <p className="text-[15px] font-semibold text-teal-700 dark:text-teal-400">
                        {env.nameVi}
                      </p>
                      <p className="mt-1.5 text-[15px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {env.objectiveVi}
                      </p>
                    </div>

                    {/* Real Progress Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                        <span>
                          Tiến độ thực tế: {doneTasks}/{totalTasks} nhiệm vụ
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            pct >= 80 ? 'bg-emerald-500' : pct > 0 ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Action Buttons: 2D Practice, 3D Practice, Offline Download */}
                    <div className="mt-auto pt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEnvironment(env, '2d')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-[10px] border border-teal-600 text-teal-800 dark:text-teal-200 bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 dark:hover:bg-teal-950/70 text-[15px] font-bold whitespace-nowrap"
                      >
                        <Layers className="w-4 h-4" /> Thực hành 2D
                      </button>
                      <button
                        type="button"
                        onClick={() => openEnvironment(env, '3d')}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-[10px] bg-teal-700 hover:bg-teal-800 text-white text-[15px] font-bold whitespace-nowrap"
                      >
                        <Box className="w-4 h-4" /> Thực hành 3D
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleOfflinePack(env)}
                        disabled={isCaching}
                        title={
                          offlinePack
                            ? `Đã lưu Offline (${offlinePack.sizeKb} KB) — bấm để gỡ`
                            : 'Tải gói bài học để dùng Offline'
                        }
                        className={`inline-flex items-center justify-center min-h-[42px] px-3 rounded-[10px] border text-sm font-bold transition-colors ${
                          offlinePack
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        {offlinePack ? (
                          <HardDrive className="w-4 h-4" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: ACTIVE ENVIRONMENT PRACTICE VIEW (2D / 3D SYNCHRONIZED STUDIO)
  // =========================================================================
  const envLevelMeta = LEVEL_META[activeEnv.primaryLevel];
  const doneCount = activeProgress.completedTaskIds.length;
  const isCurrentTaskDone = activeProgress.completedTaskIds.includes(currentTask.id);
  const envOfflinePack = offlineMap[activeEnv.id];

  return (
    <div className="space-y-5">
      {/* Top Practice Navigation Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => returnToCatalog()}
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[15px] font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" /> Quay lại danh mục
            </button>

            <span
              className="px-3 py-1.5 rounded-[10px] text-white text-sm font-extrabold whitespace-nowrap"
              style={{ backgroundColor: envLevelMeta.colorHex }}
            >
              {envLevelMeta.shortName} – {envLevelMeta.cefr}
            </span>

            <span className="px-3 py-1.5 rounded-[10px] bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 text-sm font-bold whitespace-nowrap">
              Bài {String(activeEnv.index).padStart(2, '0')}/30 · {doneCount}/{activeEnv.tasks.length} nhiệm vụ
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Previous / Next Environment */}
            <button
              type="button"
              disabled={!prevEnv}
              onClick={() => prevEnv && openEnvironment(prevEnv)}
              className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[15px] font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" /> Bài trước
            </button>
            <button
              type="button"
              disabled={!nextEnv}
              onClick={() => nextEnv && openEnvironment(nextEnv)}
              className="inline-flex items-center gap-1 min-h-[40px] px-3 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[15px] font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:bg-slate-50 whitespace-nowrap"
            >
              Bài tiếp <ChevronRight className="w-4 h-4" />
            </button>

            {/* Explicit 2D / 3D Switcher */}
            <div className="inline-flex rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-1">
              <button
                type="button"
                onClick={() => {
                  setRenderMode('2d');
                  onRenderModeChange?.('2d');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                  renderMode === '2d'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                }`}
              >
                <Layers className="w-4 h-4" /> 2D
              </button>
              <button
                type="button"
                onClick={() => {
                  setRenderMode('3d');
                  onRenderModeChange?.('3d');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                  renderMode === '3d'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950'
                }`}
              >
                <Box className="w-4 h-4" /> 3D
              </button>
            </div>

            {/* Offline Save Button */}
            <button
              type="button"
              onClick={() => void handleToggleOfflinePack(activeEnv)}
              disabled={cachingEnvId === activeEnv.id}
              className={`inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-[10px] border text-sm font-bold whitespace-nowrap ${
                envOfflinePack
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
              }`}
            >
              {envOfflinePack ? <HardDrive className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              {envOfflinePack ? `Offline (${envOfflinePack.sizeKb} KB)` : 'Tải Offline'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {activeEnv.nameEn} — {activeEnv.nameVi}
            </h1>
            <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-300">{activeEnv.objectiveVi}</p>
          </div>

          {renderMode === '3d' && (
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
              <span>Đồ họa:</span>
              <select
                value={graphicsQuality}
                onChange={(e) => setGraphicsQuality(e.target.value as 'auto' | 'low' | 'standard' | 'high')}
                className="bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="auto">Tự động</option>
                <option value="low">Nhẹ</option>
                <option value="standard">Tiêu chuẩn</option>
                <option value="high">Cao</option>
              </select>
            </label>
          )}
        </div>
      </section>

      {/* Main Stage (8 cols) + Right Learning Sidebar (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div ref={stageContainerRef} className="xl:col-span-8 flex flex-col gap-4">
          {/* Interactive 2D / 3D Viewport */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 h-[470px] sm:h-[530px]">
            {renderMode === '3d' ? (
              <VirtualWorld3DEngine
                key={activeEnv.id}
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
              /* Interactive 2D Stage with Smart Hotspots, Anti-Overlap Layout, Smart Focus & Hotspot Editor */
              <div
                className="relative w-full h-full select-none overflow-hidden cursor-crosshair"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
                  const y = Math.max(14, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
                  if (hotspotEditMode && editingHotspotId) {
                    const next = { ...hotspotOverrides, [editingHotspotId]: { x: Math.round(x), y: Math.round(y) } };
                    setHotspotOverrides(next);
                    void saveHotspotOverrides(activeEnv.id, next);
                    return;
                  }
                  if (hasMovableInScene) {
                    setPos2D({ x, y });
                  }
                }}
              >
                <div
                  className="w-full h-full transition-transform duration-500 ease-out"
                  style={
                    focus2D
                      ? {
                          transformOrigin: `${focus2D.x}% ${focus2D.y}%`,
                          transform: 'scale(1.32)',
                        }
                      : undefined
                  }
                >
                  <img
                    src={activeEnv.heroImage}
                    alt={activeEnv.nameEn}
                    className={`w-full h-full object-cover transition-all duration-700 ${
                      !hasLampInScene || lampOn
                        ? 'brightness-100 saturate-105'
                        : 'brightness-[0.44] saturate-75'
                    }`}
                  />

                  {/* Lighting overlay ONLY when scene actually has a lamp switch */}
                  {hasLampInScene && (
                    <>
                      <div
                        className={`absolute inset-0 pointer-events-none transition-opacity duration-700 bg-slate-950/55 ${
                          lampOn ? 'opacity-0' : 'opacity-100'
                        }`}
                      />
                      <div
                        className={`absolute pointer-events-none transition-opacity duration-700 ${
                          lampOn ? 'opacity-100' : 'opacity-0'
                        }`}
                        style={{
                          left: '16%',
                          top: '48%',
                          width: '44%',
                          height: '72%',
                          transform: 'translate(-35%, -38%)',
                          background:
                            'radial-gradient(circle at 42% 35%, rgba(254, 243, 199, 0.56) 0%, rgba(251, 191, 36, 0.24) 36%, rgba(245, 158, 11, 0) 74%)',
                          mixBlendMode: 'screen',
                        }}
                      />
                    </>
                  )}

                  {/* Animated Book indicator ONLY when scene has a pick-book object */}
                  {hasBookInScene && (
                    <div
                      style={{
                        left: bookPicked ? '32%' : '50%',
                        top: bookPicked ? '68%' : '34%',
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-blue-700 text-amber-200 text-xs font-bold border-2 border-amber-300 shadow-lg pointer-events-none transition-all duration-[1100ms] ease-in-out"
                    >
                      Book {bookPicked ? '(In hand)' : '(On shelf)'}
                    </div>
                  )}

                  {/* Non-overlapping Smart Hotspots */}
                  {activeEnv.interactiveObjects.map((obj) => {
                    const pt = resolvedHotspots2D[obj.id] || obj.position2D;
                    const isFocused = inspectedObject?.id === obj.id;
                    const isEditingThis = hotspotEditMode && editingHotspotId === obj.id;
                    const isTaskTarget = currentTask.targetItemId === obj.id;
                    return (
                      <button
                        key={obj.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handle2DObjectClick(obj);
                        }}
                        style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl text-xs font-bold border shadow-md transition-all whitespace-nowrap ${
                          isEditingThis
                            ? 'bg-amber-500 text-slate-950 border-white ring-4 ring-amber-300'
                            : isFocused || isTaskTarget
                              ? 'bg-teal-700 text-white border-amber-300 ring-2 ring-amber-300'
                              : 'bg-slate-950/92 hover:bg-indigo-700 text-white border-white/80'
                        }`}
                      >
                        {obj.nameEn}
                        {obj.interactiveType === 'toggle-lamp' ? (lampOn ? ' · ON' : ' · OFF') : ''}
                        {obj.interactiveType === 'toggle-door' ? (doorOpen ? ' · Open' : ' · Closed') : ''}
                        {obj.interactiveType === 'pick-book' ? (bookPicked ? ' · Held' : ' · Shelf') : ''}
                      </button>
                    );
                  })}

                  {/* 2D Drop Target & Movable Item ONLY when task involves spatial placement */}
                  {(currentTask.type === 'place-object' || currentTask.type === 'navigate') && (
                    <>
                      <div
                        style={{
                          left: focusMovable === 'avatar' ? '74%' : '54%',
                          top:
                            focusMovable === 'avatar'
                              ? '48%'
                              : (currentTask.targetPosition?.y ?? 0) > 0.5
                                ? '66%'
                                : '76%',
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-4 border-dashed border-emerald-400 bg-emerald-500/20 flex items-center justify-center text-white text-xs font-extrabold text-center p-2 pointer-events-none"
                      >
                        Vùng đích
                      </div>
                      <div
                        style={{ left: `${pos2D.x}%`, top: `${pos2D.y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs shadow-lg border-2 border-white transition-all duration-200 pointer-events-none"
                      >
                        {activeEnv.interactiveObjects.find((o) => o.interactiveType === 'moveable')?.nameEn ||
                          'Vật thể'}
                      </div>
                    </>
                  )}
                </div>

                {/* Smart Focus Zoom Reset pill in 2D */}
                {focus2D && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setFocus2D(null);
                    }}
                    className="absolute top-14 right-3 px-3 py-1.5 rounded-lg bg-slate-950/92 hover:bg-slate-800 text-white text-xs font-bold border border-slate-600"
                  >
                    Thoát phóng to ({focus2D.label})
                  </button>
                )}
              </div>
            )}

            {/* Solid Top Status Overlay (Zero backdrop-filter over WebGL!) */}
            <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
                <span className="px-3 py-1.5 rounded-lg bg-slate-950/92 text-white text-xs font-bold border border-slate-700/80">
                  {activeEnv.nameEn}
                  {hasLampInScene ? ` · Đèn: ${lampOn ? 'Bật' : 'Tắt'}` : ''}
                  {hasDoorInScene ? ` · Cửa: ${doorOpen ? 'Mở' : 'Đóng'}` : ''}
                  {hasBookInScene ? ` · Sách: ${bookPicked ? 'Đang cầm' : 'Trên kệ'}` : ''}
                </span>
                {actionCaption ? (
                  <span
                    className={`px-3.5 py-1.5 rounded-lg text-sm font-bold shadow-md border ${
                      actionCaption.phase === 'acting'
                        ? 'bg-amber-950/95 text-amber-100 border-amber-400/80'
                        : 'bg-emerald-950/95 text-emerald-100 border-emerald-400/80'
                    }`}
                  >
                    {actionCaption.text}
                  </span>
                ) : (
                  lastPropName && (
                    <span className="px-3 py-1.5 rounded-lg bg-indigo-900/95 text-white text-xs font-semibold">
                      Đang xem: {lastPropName}
                    </span>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowNarration((v) => !v)}
                className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950/92 hover:bg-slate-800 text-white text-xs font-bold border border-slate-700"
              >
                {showNarration ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showNarration ? 'Thu gọn lời dẫn' : 'Hiện lời dẫn'}
              </button>
            </div>

            {/* Collapsible Bilingual Narration Overlay */}
            {showNarration && subtitleMode !== 'hidden' && !isInteractionAnimating && (
              <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-slate-950/92 text-white p-3.5 border border-slate-700/80">
                {(subtitleMode === 'en-only' || subtitleMode === 'en-vi') && (
                  <p className="text-[15px] font-semibold leading-snug">{activeEnv.narrationEn}</p>
                )}
                {(subtitleMode === 'en-vi' || subtitleMode === 'vi-support') && (
                  <p
                    className={
                      subtitleMode === 'vi-support'
                        ? 'text-[15px] font-medium text-white'
                        : 'mt-1 text-sm text-slate-300'
                    }
                  >
                    {activeEnv.subtitleVi}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Camera, Audio & Context-Aware Scene Action Bar */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3.5">
            {/* Row 1: Viewport & Audio Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSmartFocus()}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-bold whitespace-nowrap"
              >
                <Crosshair className="w-4 h-4" /> Tập trung vật thể
              </button>

              <button
                type="button"
                onClick={handleResetScene}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" /> Đặt lại góc nhìn
              </button>

              {renderMode === '3d' ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (engine3DRef.current) {
                        setIsAutoRotating(engine3DRef.current.toggleAutoRotate());
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border text-sm font-semibold whitespace-nowrap ${
                      isAutoRotating
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <RotateCw className="w-4 h-4" /> Xoay 360°
                  </button>
                  <button
                    type="button"
                    onClick={() => engine3DRef.current?.zoomIn()}
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold"
                    title="Phóng to"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => engine3DRef.current?.zoomOut()}
                    className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold"
                    title="Thu nhỏ"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (engine3DRef.current) {
                        setIsPanMode(engine3DRef.current.togglePanMode());
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border text-sm font-semibold whitespace-nowrap ${
                      isPanMode
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <Move className="w-4 h-4" /> Di chuyển góc nhìn
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setHotspotEditMode((v) => !v);
                      setEditingHotspotId(null);
                    }}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border text-sm font-semibold whitespace-nowrap ${
                      hotspotEditMode
                        ? 'border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <Edit3 className="w-4 h-4" />
                    {hotspotEditMode ? 'Xong chỉnh điểm chạm' : 'Chỉnh vị trí điểm chạm 2D'}
                  </button>
                  {hotspotEditMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setHotspotOverrides({});
                        void clearHotspotOverrides(activeEnv.id);
                      }}
                      className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-[10px] border border-rose-200 bg-rose-50 text-rose-700 text-sm font-semibold"
                    >
                      <Trash2 className="w-4 h-4" /> Khôi phục mặc định
                    </button>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={handleFullscreen}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold whitespace-nowrap"
              >
                <Maximize2 className="w-4 h-4" /> Toàn màn hình
              </button>

              <button
                type="button"
                onClick={() => setSoundEnabled((s) => !s)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold whitespace-nowrap"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-teal-600" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-400" />
                )}
                {soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}
              </button>

              <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200">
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
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" /> Nghe hướng dẫn
              </button>
            </div>

            {hotspotEditMode && renderMode === '2d' && (
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl px-3.5 py-2">
                {editingHotspotId
                  ? 'Bấm vào vị trí mới trên ảnh 2D để đặt lại điểm chạm này (tự động lưu).'
                  : 'Chọn một điểm chạm trên ảnh 2D để di chuyển vị trí không bị che khuất.'}
              </p>
            )}

            {/* Row 2: ONLY Actions Relevant to THIS Scene (from activeEnv.sceneActions!) */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {activeEnv.sceneActions.map((act) => {
                  const done = triggeredActionIds.includes(act.id);
                  const isLampAct = act.engineAction === 'toggle-lamp';
                  const isDoorAct = act.engineAction === 'toggle-door';
                  const isBookAct = act.engineAction === 'pick-book';
                  const label = isLampAct
                    ? lampOn
                      ? act.labelVi
                      : act.activeLabelVi || 'Bật đèn'
                    : isDoorAct
                      ? doorOpen
                        ? act.activeLabelVi || 'Đóng cửa'
                        : act.labelVi
                      : isBookAct
                        ? bookPicked
                          ? act.activeLabelVi || 'Đặt sách lại kệ'
                          : act.labelVi
                        : act.labelVi;

                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => executeSceneAction(act)}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-[10px] text-sm font-bold border transition-colors ${
                        done
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-teal-500 hover:bg-teal-50 dark:hover:bg-teal-950/40'
                      }`}
                    >
                      {isLampAct ? (
                        <Lightbulb className="w-4 h-4 text-amber-500" />
                      ) : isDoorAct ? (
                        <DoorOpen className="w-4 h-4 text-indigo-600" />
                      ) : isBookAct ? (
                        <BookOpen className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-teal-600" />
                      )}
                      <span>{label}</span>
                      {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                    </button>
                  );
                })}
              </div>

              {/* Spatial Movement Pad (shown when current task is placement/navigation) */}
              {(currentTask.type === 'place-object' || currentTask.type === 'navigate') && (
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 mr-1">
                    Di chuyển:
                  </span>
                  <button
                    type="button"
                    onClick={() => handleNudge(-0.65, 0)}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                    title="Sang trái"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudge(0, -0.65)}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                    title="Đi tới"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudge(0, 0.65)}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                    title="Đi lùi"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNudge(0.65, 0)}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200"
                    title="Sang phải"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bilingual Inspector Card for Selected Object or Character */}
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
                  <p className="text-[15px] font-semibold text-indigo-900 dark:text-indigo-200">
                    Nghĩa tiếng Việt: {inspectedObject.nameVi}
                  </p>
                  <p className="text-[15px] text-slate-700 dark:text-slate-300 italic">
                    “{inspectedObject.exampleEn}”
                  </p>
                </div>
              ) : (
                inspectedChar && (
                  <div className="space-y-1 flex-1 min-w-[240px]">
                    <p className="text-xs font-bold uppercase text-teal-700 dark:text-teal-300">
                      Nhân vật trong bối cảnh ({inspectedChar.roleVi})
                    </p>
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {inspectedChar.name}
                    </h3>
                    <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
                      “{inspectedChar.dialogueEn}”
                    </p>
                    <p className="text-[15px] text-slate-600 dark:text-slate-300">
                      {inspectedChar.dialogueVi}
                    </p>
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
                className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-[10px] bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-bold whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" /> Nghe phát âm
              </button>
            </div>
          )}
        </div>

        {/* Right Learning Panel (4 cols): Tasks / Vocabulary / Dialogue / Speaking */}
        <aside className="xl:col-span-4 space-y-4">
          {/* Panel Tabs */}
          <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1.5">
            {(
              [
                { id: 'tasks', label: `Nhiệm vụ (${doneCount}/${activeEnv.tasks.length})` },
                { id: 'vocab', label: `Từ vựng (${activeEnv.vocabulary.length})` },
                { id: 'dialogue', label: 'Hội thoại' },
                { id: 'speaking', label: 'Luyện nói' },
              ] as Array<{ id: RightPanelTab; label: string }>
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRightTab(t.id)}
                className={`min-h-[40px] px-2 rounded-xl text-xs font-extrabold transition-colors ${
                  rightTab === t.id
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: 5 INTERACTIVE TASKS */}
          {rightTab === 'tasks' && (
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              {/* 5-Task Stepper */}
              <div className="flex items-center gap-1.5">
                {activeEnv.tasks.map((task, idx) => {
                  const completed = activeProgress.completedTaskIds.includes(task.id);
                  const active = idx === taskIndex;
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => {
                        setTaskIndex(idx);
                        setSelectedChoice(null);
                        setTaskFeedback(null);
                      }}
                      className={`flex-1 min-h-[38px] rounded-xl text-sm font-extrabold border transition-colors flex items-center justify-center gap-1 ${
                        active
                          ? 'bg-indigo-700 border-indigo-700 text-white'
                          : completed
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <span>{idx + 1}</span>
                      {completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    Nhiệm vụ {taskIndex + 1}/{activeEnv.tasks.length}
                  </span>
                  {isCurrentTaskDone && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã hoàn thành
                    </span>
                  )}
                </div>
                <p className="text-[16px] font-bold text-indigo-950 dark:text-indigo-100 leading-snug">
                  {currentTask.instructionEn}
                </p>
                <p className="text-[15px] text-indigo-800 dark:text-indigo-300 leading-relaxed">
                  {currentTask.instructionVi}
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => maybeSpeak(currentTask.instructionEn)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-700 dark:text-indigo-300"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Nghe yêu cầu
                  </button>
                  {currentTask.targetItemId && (
                    <button
                      type="button"
                      onClick={() => handleSmartFocus(currentTask.targetItemId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-800 text-xs font-bold text-teal-700 dark:text-teal-300"
                    >
                      <Crosshair className="w-3.5 h-3.5" /> Tập trung vật thể
                    </button>
                  )}
                </div>
              </div>

              {/* Dialogue Choice Options */}
              {currentTask.type === 'dialogue-choice' && currentTask.choices && (
                <div className="space-y-2">
                  {currentTask.choices.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedChoice(ch.id)}
                      className={`w-full p-3.5 rounded-xl border text-left text-[15px] font-medium transition-colors ${
                        selectedChoice === ch.id
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-950 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {ch.text}
                    </button>
                  ))}
                </div>
              )}

              {/* Embedded Speaking Recorder for Speak-Record Tasks */}
              {currentTask.type === 'speak-record' && (
                <div className="pt-1">
                  <SpeakingRecorder
                    lessonId={`${activeEnv.id}-${currentTask.id}`}
                    lessonTitle={`${activeEnv.nameEn} · Nhiệm vụ ${taskIndex + 1}`}
                    promptText={currentTask.instructionEn}
                    modelAnswer={currentTask.modelAnswerEn}
                    accent={ttsAccent}
                    rate={ttsRate}
                    onRecordingSaved={() => {
                      void recordTaskVerified(currentTask.id);
                    }}
                  />
                </div>
              )}

              {/* Hint Box */}
              <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 rounded-xl px-3.5 py-2.5">
                <strong className="text-slate-800 dark:text-white">Gợi ý:</strong> {currentTask.hintEn}
              </p>

              {/* Task Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCheckResult}
                  className="flex-1 min-h-[42px] px-4 rounded-[10px] bg-emerald-600 hover:bg-emerald-700 text-white text-[15px] font-bold whitespace-nowrap"
                >
                  Kiểm tra kết quả
                </button>
                <button
                  type="button"
                  onClick={handleRetryTask}
                  className="min-h-[42px] px-3.5 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-800 dark:text-slate-100 text-sm font-bold whitespace-nowrap"
                  title="Làm lại nhiệm vụ này"
                >
                  <RotateCcw className="w-4 h-4 inline mr-1" /> Làm lại
                </button>
                <button
                  type="button"
                  onClick={handleNextTask}
                  className="inline-flex items-center gap-1 min-h-[42px] px-3.5 rounded-[10px] bg-indigo-700 hover:bg-indigo-800 text-white text-sm font-bold whitespace-nowrap"
                >
                  Tiếp <SkipForward className="w-4 h-4" />
                </button>
              </div>

              {taskFeedback && (
                <div
                  className={`p-3.5 rounded-xl border text-[15px] font-medium ${
                    taskFeedback.ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  {taskFeedback.message}
                </div>
              )}
            </section>
          )}

          {/* TAB 2: SCENE VOCABULARY */}
          {rightTab === 'vocab' && (
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Từ vựng trọng tâm ({activeEnv.vocabulary.length})
                </h2>
                <button
                  type="button"
                  onClick={() => maybeSpeak(activeEnv.vocabulary.map((v) => v.word).join('. '))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200 text-xs font-bold"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Đọc tất cả
                </button>
              </div>
              <div className="space-y-2.5 max-h-[470px] overflow-y-auto pr-1">
                {activeEnv.vocabulary.map((v) => (
                  <div
                    key={v.word}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[16px] font-extrabold text-slate-900 dark:text-white">
                          {v.word}
                        </span>{' '}
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {v.phonetic}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => maybeSpeak(`${v.word}. ${v.exampleEn}`)}
                        className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-400 hover:bg-teal-50"
                        title="Nghe phát âm"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-teal-800 dark:text-teal-300">{v.meaningVi}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 italic">“{v.exampleEn}”</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB 3: DIALOGUE, SENTENCE PATTERNS & CHARACTERS */}
          {rightTab === 'dialogue' && (
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 max-h-[540px] overflow-y-auto">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <MessageSquare className="w-5 h-5 text-teal-600" /> Hội thoại mẫu
                  </h2>
                  <button
                    type="button"
                    onClick={() => maybeSpeak(activeEnv.dialogueScript.map((d) => d.textEn).join(' '))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 text-xs font-bold"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Nghe cả đoạn
                  </button>
                </div>
                {activeEnv.dialogueScript.map((line, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => maybeSpeak(line.textEn)}
                    className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-indigo-400 p-3 space-y-1 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                        {line.speaker} · {line.roleVi}
                      </span>
                      <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <p className="text-[15px] font-semibold text-slate-900 dark:text-white">
                      “{line.textEn}”
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{line.textVi}</p>
                  </button>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Mẫu câu giao tiếp trọng tâm
                </h3>
                {activeEnv.sentencePatterns.map((sp, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => maybeSpeak(sp.patternEn)}
                    className="w-full text-left rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/50 p-3 space-y-0.5 hover:border-teal-400"
                  >
                    <p className="text-[15px] font-bold text-teal-950 dark:text-teal-100">{sp.patternEn}</p>
                    <p className="text-sm text-teal-800 dark:text-teal-300">{sp.meaningVi}</p>
                  </button>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-indigo-600" /> Nhân vật trong bối cảnh
                </h3>
                {activeEnv.characters.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setInspectedChar(ch);
                      setInspectedObject(null);
                      if (renderMode === '3d') engine3DRef.current?.focusOnObject(ch.id);
                      maybeSpeak(ch.dialogueEn);
                    }}
                    className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-indigo-400"
                  >
                    <p className="text-[15px] font-bold text-slate-900 dark:text-white">
                      {ch.name} — <span className="font-normal text-slate-500">{ch.roleVi}</span>
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">“{ch.dialogueEn}”</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* TAB 4: DEDICATED SPEAKING PRACTICE */}
          {rightTab === 'speaking' && (
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Mic className="w-5 h-5 text-rose-600" />
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Luyện nói theo bối cảnh
                </h2>
              </div>
              <p className="text-[15px] text-slate-600 dark:text-slate-300">
                Hãy nói tự nhiên, sử dụng từ vựng phù hợp, diễn đạt ý rõ ràng, phát âm dễ hiểu và tích cực tương tác trong hội thoại. Sau mỗi lượt luyện tập, xem nhận xét để cải thiện kỹ năng Speaking.
              </p>
              <SpeakingRecorder
                lessonId={`${activeEnv.id}-speaking`}
                lessonTitle={`${activeEnv.nameEn} – ${activeEnv.nameVi}`}
                promptText={currentTask.instructionEn}
                modelAnswer={currentTask.modelAnswerEn}
                accent={ttsAccent}
                rate={ttsRate}
                onRecordingSaved={() => {
                  if (currentTask.type === 'speak-record') {
                    void recordTaskVerified(currentTask.id);
                  }
                }}
              />
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};
