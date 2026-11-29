import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Download,
  Flashlight,
  Pause,
  Play,
  RefreshCw,
  RotateCw,
  Trash2,
  Video,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AnnotationStroke, AnnotationTool } from '../types';
import { AnnotationCanvas } from './AnnotationCanvas';

interface LiveCameraStudioProps {
  remoteVideoStream?: MediaStream | null;
  onStreamStarted?: (stream: MediaStream) => void;
  onStreamStopped?: (stream: MediaStream | null) => void;
  onSnapshotToSmartCamera?: (dataUrl: string) => void;
  onClose?: () => void;
}

export const LiveCameraStudio: React.FC<LiveCameraStudioProps> = ({
  remoteVideoStream,
  onStreamStarted,
  onStreamStopped,
  onSnapshotToSmartCamera,
  onClose,
}) => {
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isActive, setIsActive] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const [frozenDataUrl, setFrozenDataUrl] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [strokes, setStrokes] = useState<AnnotationStroke[]>([]);
  const [tool, setTool] = useState<AnnotationTool>('circle');
  const [color, setColor] = useState('#DC2626');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (remoteVideoStream && videoRef.current) {
      videoRef.current.srcObject = remoteVideoStream;
      void videoRef.current.play();
      setIsActive(true);
    }
  }, [remoteVideoStream]);

  useEffect(() => {
    return () => {
      stopLocalCamera();
    };
  }, []);

  const stopLocalCamera = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      onStreamStopped?.(localStreamRef.current);
      localStreamRef.current = null;
    }
    setIsActive(false);
    setTorchOn(false);
    setTorchSupported(false);
  };

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    setErrorMsg('');
    stopLocalCamera();
    try {
      // Microphone strictly disabled by default to prevent classroom audio feedback
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      localStreamRef.current = stream;
      setFacingMode(mode);
      setIsActive(true);
      setIsFrozen(false);
      setFrozenDataUrl(null);

      // Check torch capability cleanly
      const track = stream.getVideoTracks()[0];
      if (track && typeof track.getCapabilities === 'function') {
        const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
        setTorchSupported(Boolean(caps.torch));
      }

      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 50);

      onStreamStarted?.(stream);
    } catch {
      setErrorMsg('Không thể truy cập camera thiết bị. Vui lòng kiểm tra quyền truy cập camera của trình duyệt (HTTPS).');
    }
  };

  const toggleTorch = async () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    try {
      const next = !torchOn;
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
      setTorchOn(next);
    } catch {
      setErrorMsg('Thiết bị không hỗ trợ bật đèn flash trực tiếp từ trình duyệt.');
    }
  };

  const captureCurrentFrame = (): string | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.92);
  };

  const handleFreezeToggle = () => {
    if (!isFrozen) {
      const snap = captureCurrentFrame();
      if (snap) {
        setFrozenDataUrl(snap);
        setIsFrozen(true);
      }
    } else {
      setIsFrozen(false);
      setFrozenDataUrl(null);
      setStrokes([]);
    }
  };

  const handleDownloadSnap = () => {
    const dataUrl = frozenDataUrl || captureCurrentFrame();
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `live-camera-${Date.now()}.jpg`;
    a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-2xl font-bold text-[#162C53]">Live Camera – Camera vật thể trực tuyến</h2>
          <p className="text-base text-slate-600">
            Biến điện thoại hoặc webcam thành máy soi vở trực tiếp. Micro mặc định tắt để tránh vọng âm trong lớp học.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isActive && !remoteVideoStream ? (
            <button
              type="button"
              onClick={() => void startCamera(facingMode)}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-base font-bold text-white hover:bg-orange-700"
            >
              <Video className="h-5 w-5" /> Bật Camera vật thể
            </button>
          ) : (
            <button
              type="button"
              onClick={stopLocalCamera}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-base font-bold text-white hover:bg-red-700"
            >
              <CameraOff className="h-5 w-5" /> Kết thúc truyền camera
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={() => {
                stopLocalCamera();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-100"
            >
              <X className="h-5 w-5" /> Quay lại bài giảng
            </button>
          )}
        </div>
      </div>

      {isActive && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-base font-semibold text-red-800">
          <span>
            {remoteVideoStream
              ? 'ĐANG NHẬN CAMERA TRỰC TIẾP TỪ ĐIỆN THOẠI (Micro tắt)'
              : 'LIVE CAMERA ĐANG HOẠT ĐỘNG (Micro mặc định tắt — Tự động giải phóng khi đóng)'}
          </span>
          <span className="text-sm font-medium">{isFrozen ? 'Đang đóng băng khung hình để viết vẽ' : 'Đang truyền trực tiếp'}</span>
        </div>
      )}

      {errorMsg && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">{errorMsg}</div>}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
        <button
          type="button"
          onClick={() => void startCamera(facingMode === 'environment' ? 'user' : 'environment')}
          disabled={!isActive || Boolean(remoteVideoStream)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
        >
          <RefreshCw className="h-4 w-4" /> Đổi cam ({facingMode === 'environment' ? 'Sau' : 'Trước'})
        </button>

        <button
          type="button"
          onClick={() => void toggleTorch()}
          disabled={!torchSupported}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-40 ${
            torchOn ? 'border-amber-500 bg-amber-100 text-amber-900' : 'border-slate-300 text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Flashlight className="h-4 w-4" /> Đèn flash
        </button>

        <button
          type="button"
          onClick={() => setRotation((r) => (r + 90) % 360)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          <RotateCw className="h-4 w-4" /> Xoay ({rotation}°)
        </button>

        <div className="flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1">
          <button type="button" onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))} className="p-1">
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-sm font-semibold tabular-nums">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))} className="p-1">
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleFreezeToggle}
          disabled={!isActive}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-bold text-white disabled:opacity-40 ${
            isFrozen ? 'bg-teal-600 hover:bg-teal-700' : 'bg-[#162C53] hover:bg-slate-800'
          }`}
        >
          {isFrozen ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          {isFrozen ? 'Về camera trực tiếp' : 'Đóng băng để khoanh bài'}
        </button>

        <button
          type="button"
          onClick={handleDownloadSnap}
          disabled={!isActive}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40"
        >
          <Download className="h-4 w-4" /> Chụp ảnh
        </button>

        {onSnapshotToSmartCamera && (
          <button
            type="button"
            onClick={() => {
              const snap = frozenDataUrl || captureCurrentFrame();
              if (snap) onSnapshotToSmartCamera(snap);
            }}
            disabled={!isActive}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-40"
          >
            <Camera className="h-4 w-4" /> Mở ở Smart Camera
          </button>
        )}
      </div>

      {/* Freeze-frame annotation mini bar */}
      {isFrozen && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 p-2.5">
          <span className="text-sm font-semibold text-teal-900">Viết vẽ trên khung hình đóng băng:</span>
          {(['pen', 'circle', 'arrow', 'underline', 'eraser'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTool(t)}
              className={`rounded px-2.5 py-1 text-sm font-semibold ${
                tool === t ? 'bg-[#162C53] text-white' : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              {t === 'pen' ? 'Bút' : t === 'circle' ? 'Khoanh tròn' : t === 'arrow' ? 'Mũi tên' : t === 'underline' ? 'Gạch chân' : 'Tẩy'}
            </button>
          ))}
          {['#DC2626', '#1D4ED8', '#15803D', '#EAB308'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              style={{ backgroundColor: c }}
              className={`h-6 w-6 rounded-full border-2 ${color === c ? 'border-slate-900' : 'border-white'}`}
            />
          ))}
          <button
            type="button"
            onClick={() => setStrokes([])}
            className="ml-auto inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-sm font-medium text-red-700 border border-red-200"
          >
            <Trash2 className="h-4 w-4" /> Xóa nét
          </button>
        </div>
      )}

      {/* Stage */}
      <div className="relative mx-auto aspect-video w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-950">
        {!isActive ? (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center text-slate-300">
            <Video className="mb-3 h-12 w-12 text-slate-500" />
            <p className="text-lg font-semibold text-white">Camera vật thể đang tắt</p>
            <p className="mt-1 max-w-md text-base text-slate-400">
              Bấm “Bật Camera vật thể” để soi vở học sinh, phiếu luyện tập hoặc tranh ảnh thật lên màn chiếu.
            </p>
          </div>
        ) : (
          <div
            className="relative h-full w-full"
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transition: 'transform 150ms ease',
            }}
          >
            <video
              ref={videoRef}
              playsInline
              muted
              className={`h-full w-full object-contain ${isFrozen ? 'hidden' : 'block'}`}
            />
            {isFrozen && frozenDataUrl && (
              <>
                <img src={frozenDataUrl} alt="Khung hình đóng băng" className="h-full w-full object-contain" />
                <AnnotationCanvas
                  strokes={strokes}
                  activeTool={tool}
                  color={color}
                  strokeWidth={5}
                  onStrokeComplete={(s) => setStrokes((prev) => [...prev, s])}
                  onEraseStroke={(id) => setStrokes((prev) => prev.filter((s) => s.id !== id))}
                />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
