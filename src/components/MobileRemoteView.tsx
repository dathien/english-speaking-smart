import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CameraOff,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Copy,
  Crosshair,
  Eye,
  EyeOff,
  HelpCircle,
  PenTool,
  RotateCcw,
  Send,
  Smartphone,
  Star,
  Trash2,
  Undo2,
  Users,
  Video,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AnnotationStroke, AnnotationTool, PresentationSyncState } from '../types';
import { AnnotationCanvas } from '../engines/AnnotationCanvas';
import {
  ClassroomRemoteClient,
  LaptopTestBroadcastBridge,
  MAX_SDP_QR_LENGTH,
  type RemoteConnectionStatus,
} from '../engines/RemoteSyncEngine';

interface MobileRemoteViewProps {
  initialRoomCode?: string;
  initialLaptopTest?: boolean;
  customSignalingUrl?: string;
  onExit?: () => void;
}

export const MobileRemoteView: React.FC<MobileRemoteViewProps> = ({
  initialRoomCode = '',
  initialLaptopTest = false,
  customSignalingUrl,
  onExit,
}) => {
  const [laptopTestMode, setLaptopTestMode] = useState(initialLaptopTest);
  const laptopBridgeRef = useRef<LaptopTestBroadcastBridge | null>(null);
  const [roomInput, setRoomInput] = useState(initialRoomCode);
  const [deviceName, setDeviceName] = useState(initialLaptopTest ? 'Tab Kiểm thử Máy tính' : 'Điện thoại Giáo viên');
  const [status, setStatus] = useState<RemoteConnectionStatus>('disconnected');
  const [statusMsg, setStatusMsg] = useState(
    initialLaptopTest
      ? 'Đang mở Chế độ Kiểm thử cùng máy tính (BroadcastChannel). Hãy đảm bảo đã bật chế độ này ở tab Trình chiếu.'
      : 'Nhập mã phòng 6 số trên màn hình máy tính để bắt đầu điều khiển.',
  );
  const [snapshot, setSnapshot] = useState<Partial<PresentationSyncState>>({
    zoom: 1,
    panX: 0,
    panY: 0,
    showAnswers: false,
    showHints: true,
    annotations: [],
  });
  const [activeTab, setActiveTab] = useState<'controls' | 'draw' | 'camera' | 'live'>('controls');

  // Drawing controls on mobile preview
  const [drawTool, setDrawTool] = useState<AnnotationTool>('pen');
  const [drawColor, setDrawColor] = useState('#DC2626');
  const [localStrokes, setLocalStrokes] = useState<AnnotationStroke[]>([]);

  // Smart Camera chunk transfer state
  const [studentName, setStudentName] = useState('Học sinh');
  const [hideName, setHideName] = useState(false);
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState('');
  const [sendProgress, setSendProgress] = useState<number | null>(null);
  const [photoStatus, setPhotoStatus] = useState('');

  // Live Camera streaming state
  const [liveActive, setLiveActive] = useState(false);
  const [liveFacing, setLiveFacing] = useState<'environment' | 'user'>('environment');
  const [liveError, setLiveError] = useState('');
  const liveVideoRef = useRef<HTMLVideoElement | null>(null);
  const liveStreamRef = useRef<MediaStream | null>(null);

  // Manual SDP fallback
  const [showManual, setShowManual] = useState(false);
  const [manualOfferIn, setManualOfferIn] = useState('');
  const [manualAnswerOut, setManualAnswerOut] = useState('');
  const [manualAnswerQr, setManualAnswerQr] = useState('');
  const [manualMsg, setManualMsg] = useState('');

  const clientRef = useRef<ClassroomRemoteClient | null>(null);

  const ensureClient = () => {
    if (!clientRef.current) {
      clientRef.current = new ClassroomRemoteClient(
        {
          onStatusChange: (nextStatus, detail) => {
            setStatus(nextStatus);
            if (detail) setStatusMsg(detail);
            if (nextStatus === 'signaling-unavailable') {
              setShowManual(true);
            }
          },
          onSnapshot: (snap) => {
            setSnapshot((prev) => ({ ...prev, ...snap }));
            if (Array.isArray(snap.annotations)) {
              setLocalStrokes(snap.annotations);
            }
          },
          onError: (msg) => setStatusMsg(msg),
        },
        customSignalingUrl
      );
    }
    return clientRef.current;
  };

  useEffect(() => {
    if (laptopTestMode) {
      const bridge = new LaptopTestBroadcastBridge('remote', {
        onSnapshot: (snap) => {
          setSnapshot((prev) => ({ ...prev, ...snap }));
          if (Array.isArray(snap.annotations)) {
            setLocalStrokes(snap.annotations);
          }
        },
      });
      laptopBridgeRef.current = bridge;
      bridge.sendPing();
      return () => {
        bridge.close();
        laptopBridgeRef.current = null;
      };
    }

    if (initialRoomCode && /^\d{6}$/.test(initialRoomCode)) {
      const c = ensureClient();
      c.joinAsRemote(initialRoomCode, deviceName);
    }
    return () => {
      stopLiveStream();
      clientRef.current?.endSession();
    };
  }, [laptopTestMode]);

  const connectByRoomCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(roomInput.trim())) {
      setStatusMsg('Mã phòng phải gồm đúng 6 chữ số.');
      return;
    }
    ensureClient().joinAsRemote(roomInput.trim(), deviceName.trim() || 'Điện thoại Giáo viên');
  };

  const sendAction = (action: string, payload: Record<string, unknown> = {}) => {
    if (laptopTestMode && laptopBridgeRef.current) {
      laptopBridgeRef.current.sendSyncEvent(action, payload);
      return;
    }
    ensureClient().sendEvent(action, payload);
  };

  const handlePhotoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // Compress slightly for fast reliable classroom chunked transfer
        const maxDim = 1280;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * ratio);
        canvas.height = Math.round(img.height * ratio);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setCapturedPhotoUrl(canvas.toDataURL('image/jpeg', 0.82));
        setPhotoStatus('Ảnh đã sẵn sàng. Bấm "Gửi lên máy chiếu" để hiển thị ngay cho cả lớp.');
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const sendPhotoToHost = async () => {
    if (!capturedPhotoUrl) return;
    setSendProgress(0);
    setPhotoStatus('Đang truyền ảnh theo gói có kiểm tra toàn vẹn...');
    await ensureClient().sendPhotoChunked(capturedPhotoUrl, studentName, hideName, (pct) => {
      setSendProgress(pct);
    });
    setPhotoStatus('Đã gửi ảnh bài làm lên màn hình trình chiếu thành công!');
  };

  const stopLiveStream = () => {
    if (liveStreamRef.current) {
      ensureClient().stopLiveVideoStream(liveStreamRef.current);
      liveStreamRef.current = null;
    }
    setLiveActive(false);
  };

  const startLiveStream = async (facing: 'environment' | 'user' = liveFacing) => {
    setLiveError('');
    stopLiveStream();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false, // Microphone muted by default to avoid classroom feedback
      });
      liveStreamRef.current = stream;
      setLiveFacing(facing);
      setLiveActive(true);
      window.setTimeout(() => {
        if (liveVideoRef.current) {
          liveVideoRef.current.srcObject = stream;
          void liveVideoRef.current.play();
        }
      }, 60);
      await ensureClient().startLiveVideoStream(stream);
    } catch {
      setLiveError('Không mở được camera điện thoại. Hãy cấp quyền camera và đảm bảo đang chạy trên HTTPS.');
    }
  };

  const isConnected = laptopTestMode || status === 'connected-ws' || status === 'connected-webrtc';

  return (
    <div className="min-h-screen bg-[#0F1B33] text-white flex flex-col">
      {laptopTestMode && (
        <div className="bg-amber-400 text-slate-950 px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
          <span>
            CHẾ ĐỘ KIỂM THỬ CÙNG MÁY TÍNH (BroadcastChannel) — Chỉ đồng bộ hai tab trên cùng máy tính, không thay thế kiểm thử 2 thiết bị thật (Điện thoại ↔ Máy tính).
          </span>
          <button
            type="button"
            onClick={() => setLaptopTestMode(false)}
            className="underline font-extrabold"
          >
            Chuyển sang kết nối điện thoại thật
          </button>
        </div>
      )}
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/15 bg-[#162C53] px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <Smartphone className="h-6 w-6 shrink-0 text-orange-400" />
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold">Smart Classroom Remote</h1>
            <p className="truncate text-xs text-slate-300">
              {laptopTestMode
                ? 'Đang kiểm thử cùng máy tính (BroadcastChannel)'
                : isConnected
                  ? status === 'connected-webrtc'
                    ? 'Đã kết nối trực tiếp (WebRTC)'
                    : 'Đã kết nối lớp học (WebSocket)'
                  : status === 'waiting-approval'
                  ? 'Đang chờ giáo viên xác nhận trên máy tính...'
                  : 'Chưa kết nối máy chiếu'}
            </p>
          </div>
        </div>
        {onExit && (
          <button
            type="button"
            onClick={() => {
              stopLiveStream();
              clientRef.current?.endSession();
              onExit();
            }}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20"
          >
            Thoát
          </button>
        )}
      </header>

      {/* Connection Form when not connected */}
      {!isConnected ? (
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-5 space-y-5">
          <div className="rounded-2xl border border-white/15 bg-[#162C53] p-5 space-y-4">
            <h2 className="text-xl font-bold text-white">Kết nối màn hình máy chiếu</h2>
            <p className="text-base text-slate-300">{statusMsg}</p>

            <form onSubmit={connectByRoomCode} className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-slate-200">Mã phòng (6 chữ số)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="VD: 482910"
                  className="mt-1 w-full rounded-xl border border-white/20 bg-[#0F1B33] px-4 py-3 text-center font-mono text-3xl font-bold tracking-widest text-white focus:border-orange-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-200">Tên thiết bị hiển thị cho chủ phòng</label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/20 bg-[#0F1B33] px-4 py-2.5 text-base text-white focus:border-teal-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-orange-600 py-3.5 text-lg font-bold text-white hover:bg-orange-500 active:scale-[0.99]"
              >
                Kết nối ngay
              </button>
            </form>

            <div className="border-t border-white/10 pt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setLaptopTestMode(true)}
                className="w-full rounded-xl border border-amber-400/50 bg-amber-500/15 py-2.5 text-sm font-bold text-amber-200 hover:bg-amber-500/25"
              >
                Kiểm thử điều khiển trên cùng máy tính (BroadcastChannel)
              </button>
              <button
                type="button"
                onClick={() => setShowManual((v) => !v)}
                className="text-sm font-semibold text-teal-300 hover:underline text-left"
              >
                {showManual ? 'Ẩn ghép nối WebRTC thủ công' : 'Phương thức 2: Ghép nối WebRTC thủ công (Offer/Answer)'}
              </button>
              {showManual && (
                <div className="mt-3 space-y-2.5">
                  <textarea
                    rows={3}
                    value={manualOfferIn}
                    onChange={(e) => setManualOfferIn(e.target.value)}
                    placeholder="1. Dán mã Offer từ máy tính vào đây..."
                    className="w-full rounded-lg bg-[#0F1B33] p-2 font-mono text-xs text-white border border-white/20"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const ans = await ensureClient().acceptManualOfferAndCreateAnswer(manualOfferIn);
                        setManualAnswerOut(ans);
                        if (ans.length <= MAX_SDP_QR_LENGTH) {
                          const qr = await QRCode.toDataURL(ans, { width: 200, margin: 1 });
                          setManualAnswerQr(qr);
                          setManualMsg('Đã tạo mã Answer! Sao chép hoặc đưa mã QR cho máy tính.');
                        } else {
                          setManualAnswerQr('');
                          setManualMsg('Đã tạo mã Answer! Bấm Sao chép và dán lại vào máy tính.');
                        }
                      } catch {
                        setManualMsg('Mã Offer chưa đúng định dạng. Vui lòng sao chép đầy đủ từ máy tính.');
                      }
                    }}
                    className="w-full rounded-lg bg-teal-600 py-2.5 text-sm font-bold text-white"
                  >
                    2. Tạo mã Answer phản hồi
                  </button>
                  {manualMsg && <p className="text-xs text-teal-200">{manualMsg}</p>}
                  {manualAnswerQr && (
                    <div className="flex justify-center">
                      <img src={manualAnswerQr} alt="QR mã Answer" className="h-44 w-44 rounded-lg bg-white p-1.5" />
                    </div>
                  )}
                  {manualAnswerOut && (
                    <div className="space-y-2">
                      <textarea
                        readOnly
                        rows={3}
                        value={manualAnswerOut}
                        className="w-full rounded-lg bg-slate-900 p-2 font-mono text-xs text-emerald-300 border border-emerald-500/40"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(manualAnswerOut);
                          setManualMsg('Đã sao chép mã Answer!');
                        }}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/15 py-2 text-sm font-bold text-white"
                      >
                        <Copy className="h-4 w-4" /> Sao chép mã Answer
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      ) : (
        /* Connected Thumb-Friendly Classroom Controller */
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col p-4 space-y-4 pb-24">
          {/* Sync Status Card */}
          <div className="rounded-xl border border-white/15 bg-[#162C53] p-3.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-teal-300">Bài đang chiếu: {snapshot.lessonId || 'Đang đồng bộ'}</span>
              <span className="font-semibold text-amber-300">Zoom {Math.round((snapshot.zoom || 1) * 100)}%</span>
            </div>
            <p className="mt-1 text-slate-300">
              Giai đoạn: <strong>{snapshot.stage || 'speaking'}</strong> · Slide #{(snapshot.slideIndex || 0) + 1}
              {snapshot.selectedStudentName ? ` · HS: ${snapshot.selectedStudentName}` : ''}
            </p>
          </div>

          {activeTab === 'controls' && (
            <div className="space-y-4">
              {/* Primary Slide & Stage Navigation */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => sendAction('nav:prev-slide')}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-[#162C53] border border-white/15 py-5 text-lg font-bold active:bg-white/20"
                >
                  <ChevronLeft className="h-8 w-8" /> Slide trước
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('nav:next-slide')}
                  className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-orange-600 py-5 text-lg font-bold active:bg-orange-500"
                >
                  <ChevronRight className="h-8 w-8" /> Slide tiếp theo
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => sendAction('nav:prev-stage')}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-3 text-base font-semibold active:bg-white/20"
                >
                  <ArrowLeft className="h-5 w-5" /> Bước trước
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('nav:next-stage')}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-3 text-base font-semibold active:bg-white/20"
                >
                  Bước tiếp <ArrowRight className="h-5 w-5" />
                </button>
              </div>

              {/* Teaching Actions Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => sendAction('toggle:answers')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-3.5 text-base font-bold ${
                    snapshot.showAnswers ? 'bg-emerald-600' : 'bg-[#162C53] border border-white/15'
                  }`}
                >
                  {snapshot.showAnswers ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  {snapshot.showAnswers ? 'Ẩn đáp án' : 'Hiện đáp án'}
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('toggle:hints')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#162C53] border border-white/15 py-3.5 text-base font-bold"
                >
                  <HelpCircle className="h-5 w-5 text-amber-300" /> Bật/Tắt gợi ý
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('audio:play')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 py-3.5 text-base font-bold"
                >
                  <Volume2 className="h-5 w-5" /> Phát âm thanh
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('audio:stop')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#162C53] border border-white/15 py-3.5 text-base font-bold"
                >
                  <VolumeX className="h-5 w-5" /> Dừng âm thanh
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('timer:toggle')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#162C53] border border-white/15 py-3.5 text-base font-bold"
                >
                  <Clock className="h-5 w-5 text-teal-300" /> Bật/Dừng giờ
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('student:pick')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 text-base font-bold text-slate-950"
                >
                  <Users className="h-5 w-5" /> Gọi học sinh
                </button>
              </div>

              {/* Star Reward & Zoom Quick Bar */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => sendAction('student:star', { amount: 1 })}
                  className="flex items-center justify-center gap-1 rounded-xl bg-amber-500/20 border border-amber-400/40 py-3 text-base font-bold text-amber-300"
                >
                  <Star className="h-5 w-5" /> +1 Sao
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('student:star', { amount: 2 })}
                  className="flex items-center justify-center gap-1 rounded-xl bg-orange-500/25 border border-orange-400/40 py-3 text-base font-bold text-orange-200"
                >
                  <Star className="h-5 w-5" /> +2 Sao
                </button>
                <button
                  type="button"
                  onClick={() => sendAction('overlay:lesson')}
                  className="flex items-center justify-center gap-1 rounded-xl bg-white/10 py-3 text-base font-semibold"
                >
                  <RotateCcw className="h-4 w-4" /> Về bài học
                </button>
              </div>
            </div>
          )}

          {activeTab === 'draw' && (
            <div className="space-y-3">
              {/* Synced Zoom Slider (50% - 400%) */}
              <div className="rounded-xl bg-[#162C53] p-3 space-y-2">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span className="flex items-center gap-1">
                    <ZoomIn className="h-4 w-4 text-teal-300" /> Phóng to / Thu nhỏ máy chiếu
                  </span>
                  <span className="tabular-nums text-amber-300">{Math.round((snapshot.zoom || 1) * 100)}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <ZoomOut className="h-4 w-4 text-slate-300" />
                  <input
                    type="range"
                    min={50}
                    max={400}
                    step={10}
                    value={Math.round((snapshot.zoom || 1) * 100)}
                    onChange={(e) => {
                      const z = Number(e.target.value) / 100;
                      setSnapshot((p) => ({ ...p, zoom: z }));
                      sendAction('view:zoom', { zoom: z });
                    }}
                    className="flex-1 accent-orange-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSnapshot((p) => ({ ...p, zoom: 1, panX: 0, panY: 0 }));
                      sendAction('view:reset');
                    }}
                    className="rounded bg-white/15 px-2.5 py-1 text-xs font-bold"
                  >
                    100%
                  </button>
                </div>
              </div>

              {/* Drawing Tools */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#162C53] p-2.5">
                {(
                  [
                    ['pen', 'Bút', PenTool],
                    ['circle', 'Khoanh', Circle],
                    ['arrow', 'Mũi tên', ArrowRight],
                    ['laser', 'Laser', Crosshair],
                  ] as const
                ).map(([tId, label, Icon]) => (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => setDrawTool(tId)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold ${
                      drawTool === tId ? 'bg-orange-600 text-white' : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4" /> {label}
                  </button>
                ))}
                {['#DC2626', '#EAB308', '#15803D', '#2563EB'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setDrawColor(c)}
                    style={{ backgroundColor: c }}
                    className={`h-7 w-7 rounded-full border-2 ${drawColor === c ? 'border-white scale-110' : 'border-transparent'}`}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setLocalStrokes((p) => p.slice(0, -1));
                    sendAction('draw:undo');
                  }}
                  className="ml-auto rounded-lg bg-white/10 p-2"
                >
                  <Undo2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLocalStrokes([]);
                    sendAction('draw:clear');
                  }}
                  className="rounded-lg bg-red-600/30 p-2 text-red-200"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {/* Normalized 16:9 Touchpad synced 1-to-1 with Projector */}
              <div className="relative aspect-video w-full overflow-hidden rounded-xl border-2 border-teal-400/50 bg-[#FAF9F6]">
                <div className="pointer-events-none flex h-full w-full items-center justify-center text-center text-slate-400 p-4">
                  <p className="text-sm font-semibold">
                    Bảng vẽ đồng bộ tỷ lệ 16:9 với máy chiếu — Vẽ hoặc chiếu laser trực tiếp bằng ngón tay
                  </p>
                </div>
                <AnnotationCanvas
                  strokes={localStrokes}
                  activeTool={drawTool}
                  color={drawColor}
                  strokeWidth={5}
                  onStrokeComplete={(stroke) => {
                    setLocalStrokes((prev) => [...prev, stroke]);
                    sendAction('draw:stroke', { stroke });
                  }}
                  onLaserMove={(point) => sendAction('draw:laser', { point })}
                />
              </div>
            </div>
          )}

          {activeTab === 'camera' && (
            <div className="space-y-4 rounded-2xl bg-[#162C53] p-4">
              <h2 className="text-lg font-bold">Smart Camera — Chụp bài học sinh chiếu lên bảng</h2>
              <div className="space-y-2">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Tên học sinh..."
                  className="w-full rounded-xl border border-white/20 bg-[#0F1B33] px-3.5 py-2.5 text-base text-white"
                />
                <label className="flex items-center gap-2 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={hideName}
                    onChange={(e) => setHideName(e.target.checked)}
                    className="h-4 w-4 accent-orange-500"
                  />
                  Ẩn tên học sinh khi chiếu lên màn hình lớp
                </label>
              </div>

              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-orange-600 py-3.5 text-base font-bold text-white">
                <Camera className="h-5 w-5" /> Chụp ảnh vở / Chọn ảnh
                <input type="file" accept="image/*" capture="environment" onChange={handlePhotoFile} className="hidden" />
              </label>

              {capturedPhotoUrl && (
                <div className="space-y-3">
                  <img src={capturedPhotoUrl} alt="Ảnh vừa chụp" className="max-h-56 w-full rounded-xl object-contain bg-black" />
                  {sendProgress !== null && (
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div className="h-full bg-teal-400 transition-all" style={{ width: `${sendProgress}%` }} />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => void sendPhotoToHost()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3.5 text-base font-bold text-white"
                  >
                    <Send className="h-5 w-5" /> Gửi lên màn hình máy chiếu
                  </button>
                </div>
              )}
              {photoStatus && <p className="text-sm text-teal-200">{photoStatus}</p>}
            </div>
          )}

          {activeTab === 'live' && (
            <div className="space-y-4 rounded-2xl bg-[#162C53] p-4">
              <h2 className="text-lg font-bold">Live Camera — Soi vở trực tiếp lên máy chiếu</h2>
              <p className="text-sm text-slate-300">
                Truyền hình ảnh camera điện thoại trực tiếp qua WebRTC MediaStream. Micro mặc định tắt để tránh hú/vọng âm trong lớp.
              </p>
              {liveError && <p className="rounded-lg bg-red-500/20 p-3 text-sm text-red-200">{liveError}</p>}

              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <video ref={liveVideoRef} playsInline muted className="h-full w-full object-contain" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {!liveActive ? (
                  <button
                    type="button"
                    onClick={() => void startLiveStream('environment')}
                    className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-3.5 text-base font-bold text-white"
                  >
                    <Video className="h-5 w-5" /> Bật Live Camera (Cam sau)
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => void startLiveStream(liveFacing === 'environment' ? 'user' : 'environment')}
                      className="rounded-xl bg-white/15 py-3 text-base font-semibold"
                    >
                      Đổi cam ({liveFacing === 'environment' ? 'Sau' : 'Trước'})
                    </button>
                    <button
                      type="button"
                      onClick={stopLiveStream}
                      className="flex items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-base font-bold text-white"
                    >
                      <CameraOff className="h-5 w-5" /> Tắt Live Camera
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </main>
      )}

      {/* Bottom Thumb Navigation Bar */}
      {isConnected && (
        <nav className="fixed bottom-0 inset-x-0 z-20 grid grid-cols-4 border-t border-white/15 bg-[#162C53]">
          {(
            [
              ['controls', 'Điều khiển', Smartphone],
              ['draw', 'Vẽ & Zoom', PenTool],
              ['camera', 'Chụp bài', Camera],
              ['live', 'Live Cam', Video],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-bold ${
                activeTab === id ? 'text-orange-400 bg-white/10' : 'text-slate-300'
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};
