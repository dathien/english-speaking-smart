import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Clock,
  Copy,
  Crosshair,
  Eraser,
  Eye,
  EyeOff,
  Highlighter,
  Maximize2,
  Minimize2,
  Minus,
  Move,
  PenTool,
  Play,
  QrCode,
  Redo2,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Square,
  Star,
  Trash2,
  Type,
  Undo2,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  AnnotationStroke,
  AnnotationTool,
  Lesson,
  LessonStage,
  NormalizedPoint,
  PresentationSyncState,
  Student,
} from '../types';
import { LEVEL_META } from '../data/assets';
import { IllustratedObject, SceneIllustration } from '../engines/IllustrationEngine';
import { AnnotationCanvas } from '../engines/AnnotationCanvas';
import { speakText, stopSpeaking } from '../engines/SpeakingEngine';
import {
  ClassroomRemoteClient,
  DEFAULT_PUBLIC_STUN_SERVER,
  LaptopTestBroadcastBridge,
  MAX_SDP_QR_LENGTH,
  type ConnectedPeerInfo,
  type PhotoTransferProgress,
  type RemoteConnectionStatus,
  type RemoteSyncEvent,
} from '../engines/RemoteSyncEngine';
import { SmartCameraStudio } from '../engines/SmartCameraStudio';
import { LiveCameraStudio } from '../engines/LiveCameraStudio';
import { db } from '../engines/StorageEngine';

const STAGE_ORDER: LessonStage[] = [
  'home',
  'warmup',
  'pre-vocab',
  'picture-walk',
  'speaking',
  'recap',
  'exit-ticket',
  'assessment',
];

const STAGE_LABELS: Record<LessonStage, string> = {
  home: '1. Giới thiệu bài',
  warmup: '2. Khởi động (Warm-up)',
  'pre-vocab': '3. Từ vựng trọng tâm',
  'picture-walk': '4. Khai thác tranh',
  speaking: '5. Luyện nói Cambridge',
  recap: '6. Củng cố (Recap)',
  'exit-ticket': '7. Exit Ticket',
  assessment: '8. Đánh giá nhanh',
};

interface PresentationStudioProps {
  lessons: Lesson[];
  initialLesson: Lesson;
  initialStage?: LessonStage;
  customSignalingUrl?: string;
  onExit: () => void;
}

export const PresentationStudio: React.FC<PresentationStudioProps> = ({
  lessons,
  initialLesson,
  initialStage = 'speaking',
  customSignalingUrl,
  onExit,
}) => {
  const initialIdx = Math.max(
    0,
    lessons.findIndex((l) => l.id === initialLesson.id)
  );
  const [lessonIndex, setLessonIndex] = useState(initialIdx);
  const lesson = lessons[lessonIndex] || initialLesson;

  const [stage, setStage] = useState<LessonStage>(initialStage);
  const [slideIndex, setSlideIndex] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  const [showHints, setShowHints] = useState(true);

  // Zoom & Pan (50% - 400%)
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [panMode, setPanMode] = useState(false);

  // Annotation state
  const [annotations, setAnnotations] = useState<AnnotationStroke[]>([]);
  const [redoStack, setRedoStack] = useState<AnnotationStroke[]>([]);
  const [activeTool, setActiveTool] = useState<AnnotationTool>('pen');
  const [drawEnabled, setDrawEnabled] = useState(false);
  const [penColor, setPenColor] = useState('#DC2626');
  const [penWidth, setPenWidth] = useState(5);
  const [remoteLaser, setRemoteLaser] = useState<NormalizedPoint | null>(null);

  // Toolbar layout & Fullscreen
  const [toolbarCollapsed, setToolbarCollapsed] = useState(false);
  const [toolbarDock, setToolbarDock] = useState<'bottom' | 'top'>('bottom');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Classroom timer
  const [timerSeconds, setTimerSeconds] = useState(lesson.timerSeconds || 120);
  const [timerRunning, setTimerRunning] = useState(false);

  // Fair student picker & stars
  const [students, setStudents] = useState<Student[]>([]);
  const [pickedStudent, setPickedStudent] = useState<Student | null>(null);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [starNotice, setStarNotice] = useState('');

  // Overlays: Smart Remote modal, Smart Camera, Live Camera, Projected student photo
  const [showRemoteModal, setShowRemoteModal] = useState(false);
  const [laptopTestEnabled, setLaptopTestEnabled] = useState(false);
  const [laptopTestConnected, setLaptopTestConnected] = useState(false);
  const laptopBridgeRef = useRef<LaptopTestBroadcastBridge | null>(null);
  const [activeOverlayMode, setActiveOverlayMode] = useState<'lesson' | 'student-photo' | 'live-camera'>('lesson');
  const [showSmartCameraDrawer, setShowSmartCameraDrawer] = useState(false);
  const [projectedPhoto, setProjectedPhoto] = useState<{
    dataUrl: string;
    studentName: string;
    hideName: boolean;
  } | null>(null);
  const [remoteVideoStream, setRemoteVideoStream] = useState<MediaStream | null>(null);
  const [photoProgress, setPhotoProgress] = useState<PhotoTransferProgress | null>(null);

  // Smart Classroom Remote Host State
  const [remoteStatus, setRemoteStatus] = useState<RemoteConnectionStatus>('disconnected');
  const [remoteDetail, setRemoteDetail] = useState('');
  const [roomCode, setRoomCode] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [pendingPeers, setPendingPeers] = useState<ConnectedPeerInfo[]>([]);
  const [approvedPeers, setApprovedPeers] = useState<ConnectedPeerInfo[]>([]);
  const [manualOffer, setManualOffer] = useState('');
  const [manualOfferQr, setManualOfferQr] = useState('');
  const [manualAnswerInput, setManualAnswerInput] = useState('');
  const [manualNotice, setManualNotice] = useState('');
  const [showManualFallback, setShowManualFallback] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const remoteClientRef = useRef<ClassroomRemoteClient | null>(null);
  const panDragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const stateRef = useRef<{
    lesson: Lesson;
    stage: LessonStage;
    slideIndex: number;
    zoom: number;
    panX: number;
    panY: number;
    showAnswers: boolean;
    showHints: boolean;
    timerRunning: boolean;
    timerSeconds: number;
    pickedStudent: Student | null;
    activeOverlayMode: 'lesson' | 'student-photo' | 'live-camera';
    annotations: AnnotationStroke[];
  }>({
    lesson,
    stage,
    slideIndex,
    zoom,
    panX,
    panY,
    showAnswers,
    showHints,
    timerRunning,
    timerSeconds,
    pickedStudent,
    activeOverlayMode,
    annotations,
  });

  stateRef.current = {
    lesson,
    stage,
    slideIndex,
    zoom,
    panX,
    panY,
    showAnswers,
    showHints,
    timerRunning,
    timerSeconds,
    pickedStudent,
    activeOverlayMode,
    annotations,
  };

  // Load students for current level or all classes
  useEffect(() => {
    void db.students.toArray().then((all) => setStudents(all));
  }, []);

  // Reset slide index when lesson or stage changes
  useEffect(() => {
    setSlideIndex(0);
    setAnnotations([]);
    setRedoStack([]);
  }, [lesson.id, stage]);

  // Countdown timer
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      stopSpeaking();
      remoteClientRef.current?.endSession();
    };
  }, []);

  const maxSlideForStage = useMemo(() => {
    if (stage === 'speaking') return Math.max(0, lesson.questions.length - 1);
    if (stage === 'picture-walk') return Math.max(0, (lesson.storyFrames?.length || lesson.pictureWalkQuestions.length) - 1);
    if (stage === 'pre-vocab') return Math.max(0, Math.ceil(lesson.vocabulary.length / 4) - 1);
    return 0;
  }, [lesson, stage]);

  const buildSnapshot = useCallback((): Partial<PresentationSyncState> => {
    const s = stateRef.current;
    return {
      lessonId: s.lesson.id,
      stage: s.stage,
      slideIndex: s.slideIndex,
      zoom: s.zoom,
      panX: s.panX,
      panY: s.panY,
      showAnswers: s.showAnswers,
      showHints: s.showHints,
      timerRunning: s.timerRunning,
      timerSeconds: s.timerSeconds,
      selectedStudentName: s.pickedStudent?.name || null,
      activeOverlayMode: s.activeOverlayMode,
      annotations: s.annotations,
    };
  }, []);

  // Broadcast snapshot whenever core state changes while a remote peer or laptop test tab is connected
  useEffect(() => {
    const snap = buildSnapshot();
    if (approvedPeers.length > 0 || remoteStatus === 'connected-webrtc' || remoteStatus === 'connected-ws') {
      remoteClientRef.current?.sendStateSnapshot(snap);
    }
    if (laptopTestEnabled && laptopBridgeRef.current) {
      laptopBridgeRef.current.sendSnapshot(snap);
    }
  }, [
    lesson.id,
    stage,
    slideIndex,
    zoom,
    panX,
    panY,
    showAnswers,
    showHints,
    timerRunning,
    pickedStudent?.id,
    activeOverlayMode,
    annotations,
    approvedPeers.length,
    remoteStatus,
    laptopTestEnabled,
    buildSnapshot,
  ]);

  const pickFairStudent = useCallback(() => {
    if (students.length === 0) return;
    let pool = students.filter((s) => !pickedIds.includes(s.id));
    if (pool.length === 0) {
      setPickedIds([]);
      pool = students;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setPickedStudent(chosen);
    setPickedIds((prev) => [...prev, chosen.id]);
    setStarNotice(`Mời em ${chosen.name} trả lời!`);
    window.setTimeout(() => setStarNotice(''), 3500);
  }, [students, pickedIds]);

  const awardStars = useCallback(
    async (amount: number) => {
      if (!pickedStudent) {
        pickFairStudent();
        return;
      }
      const nextStars = pickedStudent.stars + amount;
      await db.students.update(pickedStudent.id, { stars: nextStars });
      setStudents((prev) => prev.map((s) => (s.id === pickedStudent.id ? { ...s, stars: nextStars } : s)));
      setPickedStudent({ ...pickedStudent, stars: nextStars });
      setStarNotice(`+${amount} sao cho ${pickedStudent.name} (Tổng: ${nextStars} sao)`);
      window.setTimeout(() => setStarNotice(''), 3500);
    },
    [pickedStudent, pickFairStudent]
  );

  const speakCurrentSlide = useCallback(() => {
    const s = stateRef.current;
    if (s.stage === 'speaking' && s.lesson.questions[s.slideIndex]) {
      const q = s.lesson.questions[s.slideIndex];
      speakText(s.showAnswers ? `${q.prompt}. ${q.modelAnswer}` : q.prompt);
    } else if (s.stage === 'pre-vocab') {
      speakText(s.lesson.vocabulary.map((v) => v.word).join('. '));
    } else if (s.stage === 'warmup') {
      speakText(s.lesson.warmupPrompt);
    } else if (s.stage === 'picture-walk' && s.lesson.storyFrames?.[s.slideIndex]) {
      speakText(s.lesson.storyFrames[s.slideIndex].sampleNarration);
    } else {
      speakText(`${s.lesson.title}. ${s.lesson.objectives[0] || ''}`);
    }
  }, []);

  const applyRemoteSyncEvent = useCallback(
    (ev: RemoteSyncEvent) => {
      const { action, payload = {} } = ev;
      if (action === 'nav:next-slide') {
        setSlideIndex((i) => i + 1);
      } else if (action === 'nav:prev-slide') {
        setSlideIndex((i) => Math.max(0, i - 1));
      } else if (action === 'nav:next-stage') {
        setStage((curr) => {
          const idx = STAGE_ORDER.indexOf(curr);
          return STAGE_ORDER[Math.min(STAGE_ORDER.length - 1, idx + 1)];
        });
      } else if (action === 'nav:prev-stage') {
        setStage((curr) => {
          const idx = STAGE_ORDER.indexOf(curr);
          return STAGE_ORDER[Math.max(0, idx - 1)];
        });
      } else if (action === 'nav:next-lesson') {
        setLessonIndex((i) => Math.min(lessons.length - 1, i + 1));
      } else if (action === 'nav:prev-lesson') {
        setLessonIndex((i) => Math.max(0, i - 1));
      } else if (action === 'toggle:answers') {
        setShowAnswers((v) => !v);
      } else if (action === 'toggle:hints') {
        setShowHints((v) => !v);
      } else if (action === 'audio:play') {
        speakCurrentSlide();
      } else if (action === 'audio:stop') {
        stopSpeaking();
      } else if (action === 'timer:toggle') {
        setTimerRunning((v) => !v);
      } else if (action === 'timer:reset') {
        setTimerRunning(false);
        setTimerSeconds(120);
      } else if (action === 'student:pick') {
        pickFairStudent();
      } else if (action === 'student:star') {
        void awardStars(Number(payload.amount || 1));
      } else if (action === 'view:zoom') {
        setZoom(Math.max(0.5, Math.min(4, Number(payload.zoom || 1))));
      } else if (action === 'view:pan') {
        setPanX(Math.max(-1, Math.min(1, Number(payload.panX || 0))));
        setPanY(Math.max(-1, Math.min(1, Number(payload.panY || 0))));
      } else if (action === 'view:reset') {
        setZoom(1);
        setPanX(0);
        setPanY(0);
      } else if (action === 'draw:stroke' && payload.stroke) {
        setAnnotations((prev) => [...prev, payload.stroke as AnnotationStroke]);
      } else if (action === 'draw:undo') {
        setAnnotations((prev) => prev.slice(0, -1));
      } else if (action === 'draw:clear') {
        setAnnotations([]);
      } else if (action === 'draw:laser') {
        setRemoteLaser((payload.point as NormalizedPoint | null) || null);
      } else if (action === 'overlay:lesson') {
        setActiveOverlayMode('lesson');
      } else if (action === 'live-camera:stopped') {
        setRemoteVideoStream(null);
        setActiveOverlayMode('lesson');
      }
    },
    [awardStars, lessons.length, pickFairStudent, speakCurrentSlide],
  );

  // Same-device Laptop Test Mode (BroadcastChannel) lifecycle
  useEffect(() => {
    if (!laptopTestEnabled) {
      laptopBridgeRef.current?.close();
      laptopBridgeRef.current = null;
      setLaptopTestConnected(false);
      return;
    }
    const bridge = new LaptopTestBroadcastBridge('host', {
      onPeerPing: () => {
        setLaptopTestConnected(true);
        bridge.sendSnapshot(buildSnapshot());
      },
      onSyncEvent: (ev) => {
        setLaptopTestConnected(true);
        applyRemoteSyncEvent(ev);
      },
    });
    laptopBridgeRef.current = bridge;
    bridge.sendSnapshot(buildSnapshot());
    return () => {
      bridge.close();
      laptopBridgeRef.current = null;
    };
  }, [laptopTestEnabled, applyRemoteSyncEvent, buildSnapshot]);

  // Initialize Host Remote Session
  const startRemoteHost = useCallback(() => {
    if (!remoteClientRef.current) {
      remoteClientRef.current = new ClassroomRemoteClient(
        {
          onStatusChange: (status, detail) => {
            setRemoteStatus(status);
            if (detail) setRemoteDetail(detail);
            if (status === 'signaling-unavailable') {
              setShowManualFallback(true);
            }
          },
          onRoomCreated: ({ roomCode: code }) => {
            setRoomCode(code);
            const remoteUrl = `${window.location.origin}/remote?room=${code}`;
            void QRCode.toDataURL(remoteUrl, { width: 220, margin: 2 }).then(setQrDataUrl);
          },
          onPeerRequest: (peer) => {
            setPendingPeers((prev) => (prev.some((p) => p.id === peer.id) ? prev : [...prev, peer]));
            setShowRemoteModal(true);
          },
          onPeerUpdated: (peer) => {
            setPendingPeers((prev) => prev.filter((p) => p.id !== peer.id));
            if (peer.approved) {
              setApprovedPeers((prev) => (prev.some((p) => p.id === peer.id) ? prev : [...prev, peer]));
              remoteClientRef.current?.sendStateSnapshot(buildSnapshot());
            }
          },
          onPeerDisconnected: (peerId) => {
            setPendingPeers((prev) => prev.filter((p) => p.id !== peerId));
            setApprovedPeers((prev) => prev.filter((p) => p.id !== peerId));
          },
          onPhotoProgress: (prog) => setPhotoProgress(prog),
          onPhotoReceived: (payload) => {
            setPhotoProgress(null);
            setProjectedPhoto(payload);
            setActiveOverlayMode('student-photo');
            setAnnotations([]);
          },
          onRemoteVideoStream: (stream) => {
            setRemoteVideoStream(stream);
            if (stream) {
              setActiveOverlayMode('live-camera');
            }
          },
          onError: (msg) => setRemoteDetail(msg),
          onSyncEvent: applyRemoteSyncEvent,
        },
        customSignalingUrl
      );
    }
    remoteClientRef.current.startHostSession(buildSnapshot());
  }, [applyRemoteSyncEvent, buildSnapshot, customSignalingUrl]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if iframe restricts fullscreen
    }
  };

  const handleStrokeComplete = (stroke: AnnotationStroke) => {
    setAnnotations((prev) => [...prev, stroke]);
    setRedoStack([]);
    remoteClientRef.current?.sendEvent('draw:stroke', { stroke });
  };

  const handleUndo = () => {
    if (annotations.length === 0) return;
    const last = annotations[annotations.length - 1];
    setAnnotations((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, last]);
    remoteClientRef.current?.sendEvent('draw:undo', {});
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const restored = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setAnnotations((prev) => [...prev, restored]);
    remoteClientRef.current?.sendEvent('draw:stroke', { stroke: restored });
  };

  const handleClearDraw = () => {
    setAnnotations([]);
    setRedoStack([]);
    remoteClientRef.current?.sendEvent('draw:clear', {});
  };

  const handlePanPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panMode || drawEnabled) return;
    panDragRef.current = { startX: e.clientX, startY: e.clientY, origX: panX, origY: panY };
  };

  const handlePanPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panDragRef.current) return;
    const dx = (e.clientX - panDragRef.current.startX) / 400;
    const dy = (e.clientY - panDragRef.current.startY) / 300;
    setPanX(Math.max(-1, Math.min(1, Number((panDragRef.current.origX + dx).toFixed(3)))));
    setPanY(Math.max(-1, Math.min(1, Number((panDragRef.current.origY + dy).toFixed(3)))));
  };

  const handlePanPointerUp = () => {
    panDragRef.current = null;
  };

  const levelMeta = LEVEL_META[lesson.level];
  const currentQuestion = lesson.questions[Math.min(slideIndex, Math.max(0, lesson.questions.length - 1))];
  const formattedTimer = `${String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:${String(timerSeconds % 60).padStart(2, '0')}`;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col bg-[#0F1B33] text-white select-none overflow-hidden"
    >
      {/* Top Compact Classroom Header */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 bg-[#162C53] px-4 py-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-base font-semibold text-white hover:bg-white/20 whitespace-nowrap"
          >
            <ArrowLeft className="h-5 w-5" /> Thoát trình chiếu
          </button>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-white">
              {lesson.code} · {lesson.title}
            </p>
            <p className="truncate text-sm text-slate-300">
              {levelMeta.fullName} · {lesson.partLabel} · {STAGE_LABELS[stage]}
            </p>
          </div>
        </div>

        {/* Right Quick Classroom Status & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {pickedStudent && (
            <div className="flex items-center gap-2 rounded-lg bg-amber-500/20 border border-amber-400/40 px-3 py-1.5 text-base font-semibold text-amber-200">
              <span>{pickedStudent.name}</span>
              <span className="tabular-nums text-amber-300">★ {pickedStudent.stars}</span>
              <button
                type="button"
                onClick={() => void awardStars(1)}
                className="rounded bg-amber-500 px-2 py-0.5 text-sm font-bold text-slate-950 hover:bg-amber-400"
              >
                +1★
              </button>
              <button
                type="button"
                onClick={() => void awardStars(2)}
                className="rounded bg-orange-500 px-2 py-0.5 text-sm font-bold text-white hover:bg-orange-400"
              >
                +2★
              </button>
            </div>
          )}

          {/* Timer Display */}
          <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5">
            <Clock className="h-4 w-4 text-teal-300" />
            <span className="font-mono text-lg font-bold tabular-nums">{formattedTimer}</span>
            <button
              type="button"
              onClick={() => setTimerRunning((v) => !v)}
              className="rounded bg-teal-600 px-2 py-0.5 text-sm font-semibold hover:bg-teal-500"
            >
              {timerRunning ? 'Dừng' : 'Chạy'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setTimerSeconds(lesson.timerSeconds || 120);
              }}
              className="rounded bg-white/10 p-1 hover:bg-white/20"
              title="Đặt lại đồng hồ"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowRemoteModal(true);
              if (remoteStatus === 'disconnected') startRemoteHost();
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-base font-semibold whitespace-nowrap ${
              approvedPeers.length > 0
                ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                : 'bg-orange-600 text-white hover:bg-orange-500'
            }`}
          >
            <Smartphone className="h-5 w-5" />
            {approvedPeers.length > 0 ? `Đã kết nối (${approvedPeers.length})` : 'Kết nối điện thoại'}
          </button>

          <button
            type="button"
            onClick={() => setShowSmartCameraDrawer(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-base font-semibold hover:bg-white/20 whitespace-nowrap"
          >
            <Camera className="h-5 w-5 text-amber-300" /> Smart Camera
          </button>

          <button
            type="button"
            onClick={() => setActiveOverlayMode((m) => (m === 'live-camera' ? 'lesson' : 'live-camera'))}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-base font-semibold whitespace-nowrap ${
              activeOverlayMode === 'live-camera' ? 'bg-red-600 text-white' : 'bg-white/10 hover:bg-white/20'
            }`}
          >
            <Video className="h-5 w-5" /> Live Camera
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="rounded-lg bg-white/10 p-2 hover:bg-white/20"
            title="Toàn màn hình"
          >
            {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Notification Banners */}
      {(starNotice || photoProgress) && (
        <div className="flex items-center justify-center gap-4 bg-teal-700 px-4 py-1.5 text-base font-semibold text-white">
          {starNotice && <span>{starNotice}</span>}
          {photoProgress && (
            <span>
              Đang nhận ảnh bài làm từ điện thoại: {photoProgress.percent}% ({photoProgress.receivedChunks}/{photoProgress.totalChunks})
            </span>
          )}
        </div>
      )}

      {/* Main 16:9 Stage Area */}
      <main
        className={`relative flex-1 overflow-hidden flex items-center justify-center p-3 sm:p-5 ${
          toolbarDock === 'top' ? 'order-3' : 'order-2'
        }`}
        onPointerDown={handlePanPointerDown}
        onPointerMove={handlePanPointerMove}
        onPointerUp={handlePanPointerUp}
      >
        {activeOverlayMode === 'live-camera' ? (
          <div className="h-full w-full max-w-6xl overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-2xl">
            <LiveCameraStudio
              remoteVideoStream={remoteVideoStream}
              onSnapshotToSmartCamera={(dataUrl) => {
                setProjectedPhoto({ dataUrl, studentName: 'Ảnh chụp từ Live Camera', hideName: false });
                setActiveOverlayMode('student-photo');
              }}
              onClose={() => setActiveOverlayMode('lesson')}
            />
          </div>
        ) : (
          /* Zoomable & Pannable 16:9 Stage with Synchronized Normalized AnnotationCanvas */
          <div className="relative aspect-video max-h-full w-full max-w-[1440px] overflow-hidden rounded-2xl border-2 border-white/15 bg-[#FAF9F6] text-slate-900 shadow-2xl">
            <div
              className="relative h-full w-full"
              style={{
                transform: `translate(${panX * 40}%, ${panY * 40}%) scale(${zoom})`,
                transformOrigin: 'center center',
                transition: panDragRef.current ? 'none' : 'transform 160ms ease',
              }}
            >
              {activeOverlayMode === 'student-photo' && projectedPhoto ? (
                <div className="relative flex h-full w-full flex-col bg-slate-950">
                  <div className="flex items-center justify-between bg-[#162C53] px-6 py-3 text-white">
                    <span className="text-2xl font-bold">
                      {projectedPhoto.hideName ? 'Bài làm học sinh (Đã ẩn tên)' : `Bài làm: ${projectedPhoto.studentName}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveOverlayMode('lesson')}
                      className="rounded-lg bg-white/15 px-4 py-1.5 text-base font-semibold hover:bg-white/25"
                    >
                      Quay lại bài giảng
                    </button>
                  </div>
                  <div className="relative flex-1 overflow-hidden p-4">
                    <img
                      src={projectedPhoto.dataUrl}
                      alt="Bài làm học sinh trình chiếu"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
              ) : (
                /* Lesson Stage Content — Large 28-56px Projection Typography */
                <div className="flex h-full w-full flex-col justify-between p-6 sm:p-8 overflow-y-auto">
                  {stage === 'home' && (
                    <div className="grid h-full grid-cols-12 items-center gap-6">
                      <div className="col-span-5 space-y-4">
                        <p className="text-lg font-bold uppercase tracking-wider text-teal-700">
                          {levelMeta.fullName} · {lesson.partLabel}
                        </p>
                        <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight text-[#162C53]">
                          {lesson.title}
                        </h1>
                        <p className="text-2xl font-medium text-slate-600">{lesson.titleVi}</p>
                        <div className="space-y-2 pt-2">
                          {lesson.objectives.slice(0, 3).map((obj, idx) => (
                            <p key={idx} className="text-xl text-slate-800">
                              {idx + 1}. {obj}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="col-span-7 h-full flex items-center">
                        <SceneIllustration spec={lesson.illustration} className="w-full" />
                      </div>
                    </div>
                  )}

                  {stage === 'warmup' && (
                    <div className="grid h-full grid-cols-12 items-center gap-6">
                      <div className="col-span-6">
                        <SceneIllustration spec={lesson.illustration} className="w-full" />
                      </div>
                      <div className="col-span-6 space-y-5">
                        <p className="text-lg font-bold uppercase tracking-wider text-orange-600">Warm-up Discussion</p>
                        <h2 className="text-3xl lg:text-4xl font-extrabold leading-snug text-[#162C53]">
                          {lesson.warmupPrompt}
                        </h2>
                        <ul className="space-y-3">
                          {lesson.warmupQuestions.map((wq, i) => (
                            <li
                              key={i}
                              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-2xl font-semibold text-slate-800 shadow-xs"
                            >
                              {i + 1}. {wq}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {stage === 'pre-vocab' && (
                    <div className="flex h-full flex-col justify-between gap-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-extrabold text-[#162C53]">Key Vocabulary · {lesson.topic}</h2>
                        <span className="text-xl font-semibold text-slate-500">
                          Trang {slideIndex + 1} / {Math.max(1, maxSlideForStage + 1)}
                        </span>
                      </div>
                      <div className="grid flex-1 grid-cols-2 gap-5">
                        {lesson.vocabulary.slice(slideIndex * 4, slideIndex * 4 + 4).map((v) => (
                          <div
                            key={v.id}
                            className="flex items-center gap-5 rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-xs"
                          >
                            <div className="h-24 w-24 shrink-0 rounded-xl bg-slate-50 p-2 flex items-center justify-center">
                              <IllustratedObject objectKey={v.objectKey} className="h-20 w-20" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-3">
                                <h3 className="text-3xl font-extrabold text-[#162C53]">{v.word}</h3>
                                <button
                                  type="button"
                                  onClick={() => speakText(v.word)}
                                  className="rounded-full bg-teal-50 p-2 text-teal-700 hover:bg-teal-100"
                                >
                                  <Volume2 className="h-6 w-6" />
                                </button>
                              </div>
                              <p className="text-xl text-slate-500">{v.phonetic}</p>
                              {showHints && <p className="mt-1 text-xl font-semibold text-teal-800">{v.meaningVi}</p>}
                              {showAnswers && <p className="mt-1 text-lg italic text-slate-700">“{v.example}”</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {stage === 'picture-walk' && (
                    <div className="grid h-full grid-cols-12 items-center gap-6">
                      {lesson.differences && lesson.differences.length > 0 ? (
                        <div className="col-span-12 space-y-4">
                          <h2 className="text-3xl font-extrabold text-[#162C53]">
                            Find the Differences — Picture A vs Picture B
                          </h2>
                          <div className="grid grid-cols-2 gap-5">
                            <div>
                              <p className="mb-1 text-xl font-bold text-teal-800">Picture A</p>
                              <SceneIllustration spec={lesson.illustration} variant="diffA" differences={lesson.differences} />
                            </div>
                            <div>
                              <p className="mb-1 text-xl font-bold text-orange-700">Picture B</p>
                              <SceneIllustration spec={lesson.illustration} variant="diffB" differences={lesson.differences} />
                            </div>
                          </div>
                          {showAnswers && (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-5 py-3 text-xl font-semibold text-emerald-900">
                              {lesson.differences[slideIndex % lesson.differences.length]?.modelSentence}
                            </div>
                          )}
                        </div>
                      ) : lesson.storyFrames && lesson.storyFrames.length > 0 ? (
                        <>
                          <div className="col-span-7">
                            <SceneIllustration
                              spec={lesson.illustration}
                              storyFrame={lesson.storyFrames[slideIndex % lesson.storyFrames.length]}
                            />
                          </div>
                          <div className="col-span-5 space-y-4">
                            <p className="text-xl font-bold text-teal-700">
                              Picture {(slideIndex % lesson.storyFrames.length) + 1} / {lesson.storyFrames.length}
                            </p>
                            <h2 className="text-3xl font-extrabold text-[#162C53]">
                              {lesson.storyFrames[slideIndex % lesson.storyFrames.length].caption}
                            </h2>
                            {showHints && (
                              <ul className="space-y-2 text-2xl text-slate-700">
                                {lesson.storyFrames[slideIndex % lesson.storyFrames.length].guidingQuestions.map((gq, i) => (
                                  <li key={i}>• {gq}</li>
                                ))}
                              </ul>
                            )}
                            {showAnswers && (
                              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-2xl font-semibold text-emerald-900">
                                {lesson.storyFrames[slideIndex % lesson.storyFrames.length].sampleNarration}
                              </div>
                            )}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="col-span-7">
                            <SceneIllustration spec={lesson.illustration} hotspots={lesson.hotspots} />
                          </div>
                          <div className="col-span-5 space-y-4">
                            <p className="text-lg font-bold uppercase text-teal-700">Picture Walk</p>
                            <h2 className="text-3xl lg:text-4xl font-extrabold leading-snug text-[#162C53]">
                              {lesson.pictureWalkQuestions[slideIndex % Math.max(1, lesson.pictureWalkQuestions.length)]}
                            </h2>
                            {showHints && (
                              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xl text-amber-950">
                                Mẫu câu gợi ý: <strong>{lesson.sentencePatterns[0]}</strong>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {stage === 'speaking' && currentQuestion && (
                    <div className="grid h-full grid-cols-12 items-center gap-6">
                      <div className="col-span-6">
                        {lesson.oddOneOutGroups && lesson.oddOneOutGroups[slideIndex % lesson.oddOneOutGroups.length] ? (
                          <div className="grid grid-cols-2 gap-4">
                            {lesson.oddOneOutGroups[slideIndex % lesson.oddOneOutGroups.length].items.map((item) => (
                              <div
                                key={item.id}
                                className="flex flex-col items-center justify-center rounded-2xl border-2 border-slate-200 bg-white p-5"
                              >
                                <IllustratedObject objectKey={item.objectKey} className="h-24 w-24" />
                                <p className="mt-2 text-2xl font-bold text-[#162C53]">{item.label}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <SceneIllustration spec={lesson.illustration} hotspots={lesson.hotspots} />
                        )}
                      </div>
                      <div className="col-span-6 space-y-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-orange-600">
                            Speaking Question {slideIndex + 1} / {lesson.questions.length}
                          </span>
                          <button
                            type="button"
                            onClick={speakCurrentSlide}
                            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-lg font-bold text-white hover:bg-teal-700"
                          >
                            <Volume2 className="h-6 w-6" /> Nghe câu hỏi
                          </button>
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-extrabold leading-tight text-[#162C53]">
                          {currentQuestion.prompt}
                        </h2>
                        {showHints && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-2xl text-amber-950">
                            <p className="font-semibold">Gợi ý: {currentQuestion.hint}</p>
                            <p className="mt-1 text-xl text-amber-800">Pattern: {currentQuestion.sentencePattern}</p>
                          </div>
                        )}
                        {showAnswers && (
                          <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-5 text-2xl lg:text-3xl font-bold text-emerald-900">
                            Model Answer: {currentQuestion.modelAnswer}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {(stage === 'recap' || stage === 'exit-ticket' || stage === 'assessment') && (
                    <div className="flex h-full flex-col justify-center space-y-6 px-4">
                      <p className="text-xl font-bold uppercase tracking-wider text-teal-700">{STAGE_LABELS[stage]}</p>
                      <h2 className="text-4xl font-extrabold text-[#162C53]">
                        {stage === 'recap'
                          ? 'Let’s Review Key Patterns & Vocabulary!'
                          : stage === 'exit-ticket'
                          ? 'Exit Ticket Challenge — Pick a Student & Speak!'
                          : 'Speaking Check & Teacher Feedback'}
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(stage === 'assessment' ? lesson.assessmentCriteria : lesson.recapTasks).map((item, i) => (
                          <div
                            key={i}
                            className="rounded-2xl border-2 border-slate-200 bg-white p-5 text-2xl font-semibold text-slate-800"
                          >
                            {i + 1}. {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Synchronized Normalized Annotation Overlay */}
              <AnnotationCanvas
                strokes={annotations}
                activeTool={activeTool}
                color={penColor}
                strokeWidth={penWidth}
                interactive={drawEnabled}
                onStrokeComplete={handleStrokeComplete}
                onEraseStroke={(id) => setAnnotations((prev) => prev.filter((s) => s.id !== id))}
                onLaserMove={(pt) => remoteClientRef.current?.sendEvent('draw:laser', { point: pt })}
                remoteLaserPoint={remoteLaser}
              />
            </div>
          </div>
        )}
      </main>

      {/* Movable & Collapsible Classroom Floating Toolbar */}
      <div
        className={`border-t border-white/15 bg-[#162C53] px-3 py-2 ${
          toolbarDock === 'top' ? 'order-2 border-b border-t-0' : 'order-3'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setToolbarCollapsed((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20"
          >
            {toolbarCollapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {toolbarCollapsed ? 'Mở thanh công cụ' : 'Thu gọn'}
          </button>

          {!toolbarCollapsed && (
            <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
              {/* Lesson / Stage / Slide Nav */}
              <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setLessonIndex((i) => Math.max(0, i - 1))}
                  disabled={lessonIndex === 0}
                  className="rounded px-2 py-1 text-sm font-semibold hover:bg-white/15 disabled:opacity-40"
                  title="Bài trước"
                >
                  « Bài
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const idx = STAGE_ORDER.indexOf(stage);
                    if (slideIndex > 0) setSlideIndex((s) => s - 1);
                    else if (idx > 0) setStage(STAGE_ORDER[idx - 1]);
                  }}
                  className="rounded bg-white/15 p-1.5 hover:bg-white/25"
                  title="Slide trước"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as LessonStage)}
                  className="rounded bg-[#0F1B33] px-2 py-1 text-sm font-semibold text-white"
                >
                  {STAGE_ORDER.map((st) => (
                    <option key={st} value={st}>
                      {STAGE_LABELS[st]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const idx = STAGE_ORDER.indexOf(stage);
                    if (slideIndex < maxSlideForStage) setSlideIndex((s) => s + 1);
                    else if (idx < STAGE_ORDER.length - 1) setStage(STAGE_ORDER[idx + 1]);
                  }}
                  className="rounded bg-orange-600 p-1.5 hover:bg-orange-500"
                  title="Slide tiếp theo"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLessonIndex((i) => Math.min(lessons.length - 1, i + 1))}
                  disabled={lessonIndex >= lessons.length - 1}
                  className="rounded px-2 py-1 text-sm font-semibold hover:bg-white/15 disabled:opacity-40"
                  title="Bài tiếp theo"
                >
                  Bài »
                </button>
              </div>

              {/* Zoom & Pan */}
              <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  className="rounded p-1.5 hover:bg-white/15"
                  title="Thu nhỏ"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-sm font-bold tabular-nums">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))}
                  className="rounded p-1.5 hover:bg-white/15"
                  title="Phóng to"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPanMode((v) => !v);
                    setDrawEnabled(false);
                  }}
                  className={`rounded px-2 py-1 text-sm font-semibold ${panMode ? 'bg-teal-600' : 'hover:bg-white/15'}`}
                  title="Kéo di chuyển vùng nhìn"
                >
                  <Move className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPanX(0);
                    setPanY(0);
                  }}
                  className="rounded px-2 py-1 text-sm hover:bg-white/15"
                >
                  100%
                </button>
              </div>

              {/* Drawing & Laser Tools */}
              <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setDrawEnabled((v) => !v);
                    setPanMode(false);
                  }}
                  className={`rounded px-2.5 py-1 text-sm font-bold ${
                    drawEnabled ? 'bg-orange-600 text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  {drawEnabled ? 'Đang viết vẽ' : 'Bật bút vẽ'}
                </button>
                {drawEnabled && (
                  <>
                    {(
                      [
                        ['pen', PenTool, 'Bút'],
                        ['circle', Circle, 'Khoanh tròn'],
                        ['rect', Square, 'Khung chữ nhật'],
                        ['arrow', ArrowRight, 'Mũi tên'],
                        ['underline', Minus, 'Gạch chân'],
                        ['highlighter', Highlighter, 'Tô sáng'],
                        ['laser', Crosshair, 'Laser'],
                        ['text', Type, 'Ghi chú'],
                        ['check', Check, 'Đúng'],
                        ['eraser', Eraser, 'Tẩy'],
                      ] as const
                    ).map(([tId, Icon, title]) => (
                      <button
                        key={tId}
                        type="button"
                        onClick={() => setActiveTool(tId)}
                        title={title}
                        className={`rounded p-1.5 ${activeTool === tId ? 'bg-teal-500 text-slate-950' : 'hover:bg-white/15'}`}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    ))}
                    {['#DC2626', '#EAB308', '#15803D', '#2563EB', '#FFFFFF'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setPenColor(c)}
                        style={{ backgroundColor: c }}
                        className={`h-5 w-5 rounded-full border-2 ${penColor === c ? 'border-teal-300 scale-110' : 'border-slate-500'}`}
                      />
                    ))}
                    <input
                      type="range"
                      min={2}
                      max={14}
                      value={penWidth}
                      onChange={(e) => setPenWidth(Number(e.target.value))}
                      className="w-16 accent-orange-500"
                      title="Độ dày nét"
                    />
                    <button type="button" onClick={handleUndo} className="rounded p-1.5 hover:bg-white/15" title="Hoàn tác">
                      <Undo2 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={handleRedo} className="rounded p-1.5 hover:bg-white/15" title="Làm lại">
                      <Redo2 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={handleClearDraw} className="rounded p-1.5 text-red-300 hover:bg-red-500/20" title="Xóa tất cả">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Teaching Helpers */}
              <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1">
                <button
                  type="button"
                  onClick={() => setShowAnswers((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-sm font-semibold ${
                    showAnswers ? 'bg-emerald-600 text-white' : 'hover:bg-white/15'
                  }`}
                >
                  {showAnswers ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  {showAnswers ? 'Ẩn đáp án' : 'Hiện đáp án'}
                </button>
                <button
                  type="button"
                  onClick={speakCurrentSlide}
                  className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-sm font-semibold hover:bg-white/15"
                >
                  <Volume2 className="h-4 w-4 text-teal-300" /> Đọc
                </button>
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="rounded p-1.5 hover:bg-white/15"
                  title="Tắt âm"
                >
                  <VolumeX className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={pickFairStudent}
                  className="inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1 text-sm font-bold text-slate-950 hover:bg-amber-400"
                >
                  <Users className="h-4 w-4" /> Gọi HS
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setToolbarDock((d) => (d === 'bottom' ? 'top' : 'bottom'))}
            className="rounded-lg bg-white/10 px-2.5 py-1.5 text-sm hover:bg-white/20 whitespace-nowrap"
            title="Di chuyển thanh công cụ lên trên hoặc xuống dưới"
          >
            {toolbarDock === 'bottom' ? 'Đưa lên trên' : 'Đưa xuống dưới'}
          </button>
        </div>
      </div>

      {/* Smart Classroom Remote Modal */}
      {showRemoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 text-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="h-6 w-6 text-[#162C53]" />
                <h2 className="text-2xl font-bold text-[#162C53]">Smart Classroom Remote — Kết nối điện thoại</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowRemoteModal(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#FAF9F6] p-5 text-center">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt="QR Kết nối điện thoại" className="h-48 w-48 rounded-lg border border-slate-200 bg-white p-2" />
                ) : (
                  <div className="flex h-48 w-48 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white text-base text-slate-500">
                    Đang tạo mã phòng...
                  </div>
                )}
                <p className="mt-3 text-sm font-medium text-slate-600">Mã phòng gồm 6 chữ số (tự hết hạn sau 2 giờ):</p>
                <p className="mt-1 font-mono text-4xl font-extrabold tracking-widest text-[#162C53]">
                  {roomCode || '------'}
                </p>
                <p className="mt-2 text-sm text-teal-800">{remoteDetail || 'Quét QR bằng camera điện thoại để điều khiển.'}</p>

                {/* Dual-window laptop test (uses real signaling/WebRTC, NOT fake BroadcastChannel) */}
                <div className="mt-4 w-full flex flex-col gap-2">
                  <a
                    href={`${window.location.origin}/?mode=remote${roomCode ? `&room=${roomCode}` : ''}&laptopTest=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 px-4 py-2.5 text-sm font-bold text-white shadow-sm"
                  >
                    THỬ NGAY TRÊN MÁY TÍNH (2 cửa sổ thật)
                  </a>
                  <p className="text-xs text-slate-500">
                    Mở cửa sổ Điều khiển từ xa ở tab thứ 2 và kết nối thật qua mã phòng {roomCode || '6 chữ số'} hoặc Offer/Answer WebRTC.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="flex items-center gap-1.5 text-base font-bold text-[#162C53]">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" /> Bảo mật phiên lớp học
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Mọi thiết bị điện thoại muốn điều khiển đều cần giáo viên bấm <strong>Chấp nhận</strong> tại đây. Bạn có thể thu hồi quyền bất cứ lúc nào.
                  </p>
                </div>

                {/* Pending Approval Requests */}
                {pendingPeers.length > 0 && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-2">
                    <p className="text-base font-bold text-amber-950">Thiết bị đang yêu cầu kết nối:</p>
                    {pendingPeers.map((peer) => (
                      <div key={peer.id} className="flex items-center justify-between gap-2 rounded-lg bg-white p-2.5 border border-amber-200">
                        <span className="font-semibold text-slate-800">{peer.deviceName}</span>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => remoteClientRef.current?.approvePeer(peer.id)}
                            className="rounded-lg bg-emerald-600 px-3 py-1 text-sm font-bold text-white hover:bg-emerald-700"
                          >
                            Chấp nhận
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              remoteClientRef.current?.rejectPeer(peer.id);
                              setPendingPeers((prev) => prev.filter((p) => p.id !== peer.id));
                            }}
                            className="rounded-lg bg-red-100 px-3 py-1 text-sm font-semibold text-red-700 hover:bg-red-200"
                          >
                            Từ chối
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Active Approved Devices */}
                <div className="rounded-xl border border-slate-200 p-3.5">
                  <p className="text-base font-bold text-[#162C53]">Thiết bị đang điều khiển ({approvedPeers.length})</p>
                  {approvedPeers.length === 0 ? (
                    <p className="mt-1 text-sm text-slate-500">Chưa có điện thoại nào được kết nối.</p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {approvedPeers.map((peer) => (
                        <div key={peer.id} className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2">
                          <span className="font-semibold text-emerald-900">{peer.deviceName}</span>
                          <button
                            type="button"
                            onClick={() => {
                              remoteClientRef.current?.revokePeer(peer.id);
                              setApprovedPeers((prev) => prev.filter((p) => p.id !== peer.id));
                            }}
                            className="rounded bg-red-600 px-2.5 py-1 text-sm font-semibold text-white hover:bg-red-700"
                          >
                            Ngắt quyền
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Method 2: Manual WebRTC SDP Offer/Answer Pairing (Copy or QR when size fits) */}
                <div className="border-t border-slate-200 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowManualFallback((v) => !v)}
                    className="text-sm font-bold text-teal-700 hover:underline"
                  >
                    {showManualFallback
                      ? 'Thu gọn ghép nối WebRTC thủ công (Offer/Answer)'
                      : 'Phương thức 2: Ghép nối WebRTC thủ công (Offer/Answer không cần signaling)'}
                  </button>
                  {showManualFallback && (
                    <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
                      <p className="text-xs text-slate-600">
                        Dùng STUN mặc định <code>{DEFAULT_PUBLIC_STUN_SERVER}</code>. STUN chỉ hỗ trợ vượt NAT và không thay thế bước trao đổi Offer/Answer thủ công.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              if (!remoteClientRef.current) startRemoteHost();
                              const offer = await remoteClientRef.current!.createManualOffer();
                              setManualOffer(offer);
                              if (offer.length <= MAX_SDP_QR_LENGTH) {
                                const qrUrl = await QRCode.toDataURL(offer, { width: 200, margin: 1 });
                                setManualOfferQr(qrUrl);
                                setManualNotice('Đã tạo mã Offer! Có thể quét mã QR hoặc sao chép gửi sang điện thoại.');
                              } else {
                                setManualOfferQr('');
                                setManualNotice('Đã tạo mã Offer! Do mã SDP dài hơn giới hạn QR dễ quét, vui lòng bấm Sao chép gửi sang điện thoại.');
                              }
                            } catch {
                              setManualNotice('Không thể khởi tạo WebRTC trên trình duyệt này. Bạn vẫn có thể trình chiếu trực tiếp trên máy tính.');
                            }
                          }}
                          className="rounded-lg bg-[#162C53] px-3 py-1.5 font-semibold text-white hover:bg-slate-800"
                        >
                          1. Tạo mã Offer (Máy tính)
                        </button>
                        {manualOffer && (
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(manualOffer);
                              setManualNotice('Đã sao chép mã Offer vào bộ nhớ tạm!');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-800 hover:bg-slate-100"
                          >
                            <Copy className="h-3.5 w-3.5" /> Sao chép Offer
                          </button>
                        )}
                      </div>
                      {manualNotice && <p className="text-xs font-medium text-teal-800">{manualNotice}</p>}
                      {manualOfferQr && (
                        <div className="flex justify-center">
                          <img src={manualOfferQr} alt="QR mã Offer WebRTC" className="h-44 w-44 rounded-lg border border-slate-200 bg-white p-1.5" />
                        </div>
                      )}
                      {manualOffer && (
                        <textarea
                          readOnly
                          rows={2}
                          value={manualOffer}
                          className="w-full rounded border border-slate-300 bg-white p-2 font-mono text-xs"
                        />
                      )}
                      <textarea
                        rows={2}
                        value={manualAnswerInput}
                        onChange={(e) => setManualAnswerInput(e.target.value)}
                        placeholder="2. Dán mã Answer từ điện thoại vào đây..."
                        className="w-full rounded border border-slate-300 bg-white p-2 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await remoteClientRef.current?.acceptManualAnswer(manualAnswerInput);
                            setManualNotice('Đã nạp mã Answer! Đang mở kênh WebRTC DataChannel trực tiếp...');
                          } catch {
                            setManualNotice('Mã Answer không hợp lệ. Vui lòng sao chép đầy đủ từ điện thoại.');
                          }
                        }}
                        className="rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white hover:bg-teal-700"
                      >
                        3. Hoàn tất ghép nối trực tiếp
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-2.5 text-sm text-indigo-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold">
                  Chế độ Kiểm thử điều khiển trên máy tính (Cùng thiết bị – BroadcastChannel)
                </p>
                <button
                  type="button"
                  onClick={() => setLaptopTestEnabled((v) => !v)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    laptopTestEnabled ? 'bg-emerald-600 text-white' : 'bg-indigo-700 text-white hover:bg-indigo-800'
                  }`}
                >
                  {laptopTestEnabled
                    ? laptopTestConnected
                      ? 'Đang bật (Tab Remote đã kết nối)'
                      : 'Đang bật (Chờ tab kiểm thử)'
                    : 'Bật kiểm thử cùng máy tính'}
                </button>
              </div>
              <p className="text-xs text-indigo-900/90">
                Dùng khi giáo viên chưa cầm điện thoại: bật chế độ này rồi sao chép liên kết kiểm thử mở ở một tab trình duyệt khác trên cùng máy tính.
                <strong> Lưu ý minh bạch:</strong> BroadcastChannel chỉ đồng bộ giữa hai tab trên cùng một máy tính, không thay thế việc kiểm thử kết nối 2 thiết bị thật (Điện thoại ↔ Máy tính qua WebRTC / Signaling).
              </p>
              {laptopTestEnabled && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <code className="flex-1 rounded-lg bg-white px-2.5 py-1.5 text-xs text-slate-800 border border-indigo-200 truncate">
                    {`${window.location.origin}/?remote=1&laptopTest=1`}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(`${window.location.origin}/?remote=1&laptopTest=1`);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-indigo-300 px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
                  >
                    <Copy className="w-3.5 h-3.5" /> Sao chép link mở tab thứ 2
                  </button>
                </div>
              )}
            </div>

            <div className="mt-3 rounded-xl border border-slate-200 bg-[#FAF9F6] px-4 py-2.5 text-sm text-slate-700">
              <strong>Phương thức 4 (Không cần điện thoại):</strong> Mọi công cụ trình chiếu, viết vẽ, phóng to, gọi học sinh và chữa bài đều hoạt động ngay trực tiếp trên máy tính này.
            </div>

            <div className="mt-5 flex justify-between border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => {
                  remoteClientRef.current?.endSession();
                  setRoomCode('');
                  setQrDataUrl('');
                  setApprovedPeers([]);
                  setPendingPeers([]);
                }}
                className="rounded-lg border border-red-300 px-4 py-2 text-base font-semibold text-red-700 hover:bg-red-50"
              >
                Kết thúc phiên phòng
              </button>
              <button
                type="button"
                onClick={() => setShowRemoteModal(false)}
                className="rounded-lg bg-[#162C53] px-5 py-2 text-base font-bold text-white hover:bg-slate-800"
              >
                Tiếp tục trình chiếu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Smart Camera Drawer */}
      {showSmartCameraDrawer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl bg-[#FAF9F6] p-6 text-slate-900 shadow-2xl">
            <SmartCameraStudio
              onClose={() => setShowSmartCameraDrawer(false)}
              onProjectToScreen={(dataUrl, studentName, hideName) => {
                setProjectedPhoto({ dataUrl, studentName, hideName });
                setActiveOverlayMode('student-photo');
                setShowSmartCameraDrawer(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
