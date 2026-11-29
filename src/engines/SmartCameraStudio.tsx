import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Columns2,
  Crop,
  Download,
  Eraser,
  Eye,
  EyeOff,
  FileDown,
  Highlighter,
  ImagePlus,
  Layers,
  Minus,
  PenTool,
  Plus,
  RotateCw,
  Save,
  Send,
  Sliders,
  Trash2,
  Type,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import type { AnnotationStroke, AnnotationTool, ImageEditSettings, StudentWorkPhoto } from '../types';
import { AnnotationCanvas } from './AnnotationCanvas';
import { db } from './StorageEngine';

const DEFAULT_EDITS: ImageEditSettings = {
  rotation: 0,
  brightness: 100,
  contrast: 100,
  grayscale: false,
  sharpen: 0,
  perspectiveTiltX: 0,
  perspectiveTiltY: 0,
  crop: { x: 0, y: 0, w: 1, h: 1 },
};

interface SmartCameraStudioProps {
  onProjectToScreen?: (dataUrl: string, studentName: string, hideName: boolean) => void;
  onClose?: () => void;
  initialPhoto?: StudentWorkPhoto | null;
}

/**
 * Renders non-destructive processed image onto an offscreen canvas (original stays untouched)
 */
async function renderProcessedImage(originalDataUrl: string, edits: ImageEditSettings): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const sx = Math.round(edits.crop.x * img.width);
      const sy = Math.round(edits.crop.y * img.height);
      const sw = Math.max(20, Math.round(edits.crop.w * img.width));
      const sh = Math.max(20, Math.round(edits.crop.h * img.height));

      const rad = ((edits.rotation % 360) * Math.PI) / 180;
      const sin = Math.abs(Math.sin(rad));
      const cos = Math.abs(Math.cos(rad));
      const outW = Math.min(1600, Math.round(sw * cos + sh * sin));
      const outH = Math.min(1600, Math.round(sw * sin + sh * cos));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(originalDataUrl);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);

      ctx.save();
      ctx.filter = `brightness(${edits.brightness}%) contrast(${edits.contrast}%) ${edits.grayscale ? 'grayscale(100%)' : ''}`;
      ctx.translate(outW / 2, outH / 2);
      ctx.rotate(rad);
      // Mild perspective correction transform (skew compensation for angled notebook shots)
      const skewX = (edits.perspectiveTiltX / 100) * 0.4;
      const skewY = (edits.perspectiveTiltY / 100) * 0.4;
      ctx.transform(1, skewY, skewX, 1, 0, 0);
      const scale = Math.min(outW / Math.max(1, sw * cos + sh * sin), outH / Math.max(1, sw * sin + sh * cos));
      ctx.drawImage(img, sx, sy, sw, sh, (-sw * scale) / 2, (-sh * scale) / 2, sw * scale, sh * scale);
      ctx.restore();

      // Optional sharpen convolution pass for crisp student handwriting
      if (edits.sharpen > 10 && outW <= 1400 && outH <= 1400) {
        try {
          const imgData = ctx.getImageData(0, 0, outW, outH);
          const d = imgData.data;
          const copy = new Uint8ClampedArray(d);
          const amount = (edits.sharpen / 100) * 0.85;
          for (let y = 1; y < outH - 1; y++) {
            for (let x = 1; x < outW - 1; x++) {
              const idx = (y * outW + x) * 4;
              for (let c = 0; c < 3; c++) {
                const center = copy[idx + c] * (1 + 4 * amount);
                const neighbors =
                  (copy[idx - 4 + c] + copy[idx + 4 + c] + copy[idx - outW * 4 + c] + copy[idx + outW * 4 + c]) *
                  amount;
                d[idx + c] = Math.max(0, Math.min(255, center - neighbors));
              }
            }
          }
          ctx.putImageData(imgData, 0, 0);
        } catch {
          // ignore security or memory bounds
        }
      }

      resolve(canvas.toDataURL('image/jpeg', 0.88));
    };
    img.onerror = () => reject(new Error('Không thể đọc ảnh.'));
    img.src = originalDataUrl;
  });
}

export const SmartCameraStudio: React.FC<SmartCameraStudioProps> = ({
  onProjectToScreen,
  onClose,
  initialPhoto,
}) => {
  const [savedWorks, setSavedWorks] = useState<StudentWorkPhoto[]>([]);
  const [activeWork, setActiveWork] = useState<StudentWorkPhoto | null>(initialPhoto || null);
  const [processedUrl, setProcessedUrl] = useState<string>('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [studentName, setStudentName] = useState(initialPhoto?.studentName || 'Học sinh 1');
  const [hideNames, setHideNames] = useState(initialPhoto?.hideName || false);
  const [compareCount, setCompareCount] = useState<1 | 2 | 3 | 4>(1);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareZooms, setCompareZooms] = useState<Record<string, number>>({});
  const [zoom, setZoom] = useState(1);
  const [activeTool, setActiveTool] = useState<AnnotationTool>('pen');
  const [penColor, setPenColor] = useState('#DC2626');
  const [penWidth, setPenWidth] = useState(5);
  const [statusMsg, setStatusMsg] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    void db.studentWorks
      .orderBy('createdAt')
      .reverse()
      .toArray()
      .then((list) => {
        setSavedWorks(list);
        if (!activeWork && list.length > 0) {
          setActiveWork(list[0]);
          setStudentName(list[0].studentName);
          setHideNames(list[0].hideName);
        }
      });
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (!activeWork) {
      setProcessedUrl('');
      return;
    }
    let cancelled = false;
    void renderProcessedImage(activeWork.originalDataUrl, activeWork.edits).then((url) => {
      if (!cancelled) setProcessedUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [activeWork?.originalDataUrl, activeWork?.edits]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const openRearCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      }, 60);
    } catch {
      setCameraError('Không mở được camera sau. Bạn có thể chọn ảnh từ thư viện thiết bị bằng nút "Chọn ảnh từ máy".');
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    stopCamera();
    createWorkFromDataUrl(dataUrl);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        createWorkFromDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const createWorkFromDataUrl = (dataUrl: string) => {
    const work: StudentWorkPhoto = {
      id: `work-${Date.now()}`,
      studentName: studentName.trim() || 'Bài làm học sinh',
      hideName: hideNames,
      originalDataUrl: dataUrl,
      edits: { ...DEFAULT_EDITS, crop: { ...DEFAULT_EDITS.crop } },
      annotations: [],
      createdAt: Date.now(),
    };
    setActiveWork(work);
    setZoom(1);
    setStatusMsg('Đã chụp/tải ảnh bài làm. Ảnh gốc luôn được giữ nguyên, lớp chỉnh sửa và nét chữa bài tách riêng.');
  };

  const updateEdits = (patch: Partial<ImageEditSettings>) => {
    if (!activeWork) return;
    setActiveWork({
      ...activeWork,
      edits: { ...activeWork.edits, ...patch },
    });
  };

  const addStroke = (stroke: AnnotationStroke) => {
    if (!activeWork) return;
    setActiveWork({ ...activeWork, annotations: [...activeWork.annotations, stroke] });
  };

  const eraseStroke = (strokeId: string) => {
    if (!activeWork) return;
    setActiveWork({ ...activeWork, annotations: activeWork.annotations.filter((s) => s.id !== strokeId) });
  };

  const undoStroke = () => {
    if (!activeWork || activeWork.annotations.length === 0) return;
    setActiveWork({ ...activeWork, annotations: activeWork.annotations.slice(0, -1) });
  };

  const saveToIndexedDB = async () => {
    if (!activeWork) return;
    const updated: StudentWorkPhoto = {
      ...activeWork,
      studentName,
      hideName: hideNames,
      annotatedDataUrl: processedUrl || activeWork.originalDataUrl,
    };
    await db.studentWorks.put(updated);
    const list = await db.studentWorks.orderBy('createdAt').reverse().toArray();
    setSavedWorks(list);
    setActiveWork(updated);
    setStatusMsg('Đã lưu bài làm & nét chữa bài vào bộ nhớ cục bộ (IndexedDB), không tải lên máy chủ ngoài.');
  };

  const exportImage = (format: 'png' | 'jpg' | 'pdf') => {
    const src = processedUrl || activeWork?.originalDataUrl;
    if (!src || !activeWork) return;
    const label = hideNames ? 'bai-lam-an-ten' : studentName.replace(/\s+/g, '-');
    if (format === 'pdf') {
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      pdf.setFontSize(16);
      pdf.text(`ENGLISH SPEAKING SMART - ${hideNames ? 'Student Work (Hidden Name)' : studentName}`, 32, 34);
      pdf.addImage(src, 'JPEG', 32, 48, 778, 510);
      pdf.save(`${label}.pdf`);
      return;
    }
    const a = document.createElement('a');
    a.href = src;
    a.download = `${label}.${format}`;
    a.click();
  };

  const toggleCompareItem = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev.slice(-(compareCount - 1)), id]
    );
  };

  const comparedWorks =
    compareCount === 1
      ? activeWork
        ? [activeWork]
        : []
      : savedWorks.filter((w) => compareIds.includes(w.id)).slice(0, compareCount);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-[#162C53]">Smart Camera – Chụp & Chữa bài học sinh</h2>
          <p className="text-base text-slate-600">
            Chụp vở/phiếu bài tập, cân chỉnh sáng rõ, khoanh lỗi trực tiếp và so sánh 1–4 bài làm. Ảnh được lưu cục bộ để bảo vệ quyền riêng tư học sinh.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void openRearCamera()}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-base font-semibold text-white hover:bg-orange-700"
          >
            <Camera className="h-5 w-5" /> Chụp bằng Camera sau
          </button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-800 hover:bg-slate-50">
            <ImagePlus className="h-5 w-5 text-teal-700" /> Chọn ảnh từ máy
            <input type="file" accept="image/*" capture="environment" onChange={handleFileUpload} className="hidden" />
          </label>
          {onClose && (
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-100"
            >
              <X className="h-5 w-5" /> Đóng
            </button>
          )}
        </div>
      </div>

      {cameraError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-base text-red-800">{cameraError}</div>
      )}
      {statusMsg && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-base text-teal-900">{statusMsg}</div>
      )}

      {/* Live Camera Capture View */}
      {cameraOpen && (
        <div className="rounded-xl border border-slate-300 bg-slate-950 p-4 text-white">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-base font-semibold text-amber-300">CAMERA ĐANG BẬT – Căn thẳng vở học sinh vào khung hình</span>
            <button
              type="button"
              onClick={stopCamera}
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-base text-white hover:bg-slate-700"
            >
              Tắt Camera
            </button>
          </div>
          <video ref={videoRef} playsInline muted className="mx-auto max-h-[420px] w-full rounded-lg object-contain" />
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={captureFromCamera}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-6 py-3 text-base font-bold text-white hover:bg-orange-700"
            >
              <Camera className="h-5 w-5" /> Chụp bài làm ngay
            </button>
          </div>
        </div>
      )}

      {/* Comparison Mode & Privacy Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-base font-medium text-slate-700">Tên học sinh:</label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-base text-slate-900"
            placeholder="Nhập tên học sinh..."
          />
          <button
            type="button"
            onClick={() => setHideNames((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-base font-medium ${
              hideNames
                ? 'border-amber-400 bg-amber-50 text-amber-900'
                : 'border-slate-300 bg-slate-50 text-slate-700'
            }`}
          >
            {hideNames ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {hideNames ? 'Đang ẩn tên khi trình chiếu' : 'Ẩn tên học sinh'}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <Columns2 className="h-5 w-5 text-slate-500" />
          <span className="text-base text-slate-600">So sánh:</span>
          {([1, 2, 3, 4] as const).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setCompareCount(n);
                if (n > 1 && compareIds.length === 0) {
                  setCompareIds(savedWorks.slice(0, n).map((w) => w.id));
                }
              }}
              className={`rounded-lg px-3 py-1.5 text-base font-semibold ${
                compareCount === n ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {n} bài
            </button>
          ))}
        </div>
      </div>

      {/* Main Editor or Multi-Work Comparison */}
      {compareCount > 1 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {savedWorks.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => toggleCompareItem(w.id)}
                className={`rounded-lg border px-3 py-1.5 text-base font-medium ${
                  compareIds.includes(w.id)
                    ? 'border-teal-600 bg-teal-50 text-teal-900'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                {hideNames ? `Bài #${w.id.slice(-3)}` : w.studentName}
              </button>
            ))}
          </div>
          <div className={`grid gap-4 ${compareCount === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-2'}`}>
            {comparedWorks.length === 0 ? (
              <p className="col-span-full rounded-xl border border-dashed border-slate-300 p-8 text-center text-base text-slate-600">
                Hãy chụp và bấm "Lưu bài làm" ít nhất 2 bài để so sánh cạnh nhau.
              </p>
            ) : (
              comparedWorks.map((work, idx) => {
                const wz = compareZooms[work.id] || 1;
                return (
                  <div key={work.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2">
                      <span className="font-semibold text-[#162C53]">
                        {hideNames ? `Bài làm ẩn tên #${idx + 1}` : work.studentName}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setCompareZooms((p) => ({ ...p, [work.id]: Math.max(0.5, wz - 0.25) }))}
                          className="rounded border border-slate-200 p-1 hover:bg-slate-100"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-12 text-center text-sm tabular-nums">{Math.round(wz * 100)}%</span>
                        <button
                          type="button"
                          onClick={() => setCompareZooms((p) => ({ ...p, [work.id]: Math.min(3, wz + 0.25) }))}
                          className="rounded border border-slate-200 p-1 hover:bg-slate-100"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="relative h-72 overflow-auto bg-slate-100">
                      <div style={{ transform: `scale(${wz})`, transformOrigin: 'top left' }} className="relative inline-block w-full">
                        <img
                          src={work.annotatedDataUrl || work.originalDataUrl}
                          alt="Bài làm học sinh"
                          className="w-full object-contain"
                        />
                        <AnnotationCanvas
                          strokes={work.annotations}
                          activeTool="pen"
                          color="#DC2626"
                          strokeWidth={4}
                          interactive={false}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : activeWork ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Stage: Image + Annotation Layer */}
          <div className="space-y-3 lg:col-span-8">
            {/* Grading Toolbar */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5">
              {(
                [
                  ['pen', 'Bút viết', PenTool],
                  ['circle', 'Khoanh lỗi', Crop],
                  ['underline', 'Gạch chân', Minus],
                  ['highlighter', 'Tô sáng', Highlighter],
                  ['check', 'Đúng ✓', Check],
                  ['cross', 'Sai ✗', X],
                  ['text', 'Chèn chữ', Type],
                  ['eraser', 'Tẩy nét', Eraser],
                ] as const
              ).map(([toolId, label, Icon]) => (
                <button
                  key={toolId}
                  type="button"
                  onClick={() => setActiveTool(toolId)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold ${
                    activeTool === toolId ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" /> {label}
                </button>
              ))}
              <div className="mx-1 h-6 w-px bg-slate-200" />
              {['#DC2626', '#1D4ED8', '#15803D', '#EAB308', '#0F172A'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setPenColor(c)}
                  style={{ backgroundColor: c }}
                  aria-label={`Chọn màu ${c}`}
                  className={`h-7 w-7 rounded-full border-2 ${penColor === c ? 'border-slate-900 scale-110' : 'border-white'}`}
                />
              ))}
              <button
                type="button"
                onClick={undoStroke}
                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Undo2 className="h-4 w-4" /> Hoàn tác
              </button>
              <button
                type="button"
                onClick={() => setActiveWork({ ...activeWork, annotations: [] })}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" /> Xóa nét
              </button>
            </div>

            {/* Canvas Viewer */}
            <div className="relative overflow-auto rounded-xl border border-slate-300 bg-slate-900 p-3">
              <div className="mb-2 flex items-center justify-between text-white">
                <span className="text-base font-semibold">
                  {hideNames ? 'Bài làm học sinh (Đang ẩn tên)' : studentName}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                    className="rounded bg-slate-800 p-1.5 hover:bg-slate-700"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="w-14 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(4, Number((z + 0.25).toFixed(2))))}
                    className="rounded bg-slate-800 p-1.5 hover:bg-slate-700"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom(1)}
                    className="rounded bg-slate-800 px-2.5 py-1 text-sm hover:bg-slate-700"
                  >
                    Vừa màn hình
                  </button>
                </div>
              </div>

              <div className="mx-auto overflow-hidden rounded-lg bg-white" style={{ width: `${Math.round(zoom * 100)}%`, maxWidth: 'none' }}>
                <div className="relative aspect-[4/3] w-full">
                  <img
                    src={processedUrl || activeWork.originalDataUrl}
                    alt="Bài làm đang chữa"
                    className="h-full w-full object-contain"
                  />
                  <AnnotationCanvas
                    strokes={activeWork.annotations}
                    activeTool={activeTool}
                    color={penColor}
                    strokeWidth={penWidth}
                    onStrokeComplete={addStroke}
                    onEraseStroke={eraseStroke}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Controls: Non-Destructive Image Processing + Actions */}
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Sliders className="h-5 w-5 text-[#162C53]" />
              <h3 className="text-lg font-bold text-[#162C53]">Xử lý ảnh (Giữ nguyên ảnh gốc)</h3>
            </div>

            <div className="space-y-3 text-base">
              <div className="flex items-center justify-between">
                <span>Xoay ảnh ({activeWork.edits.rotation}°)</span>
                <button
                  type="button"
                  onClick={() => updateEdits({ rotation: (activeWork.edits.rotation + 90) % 360 })}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold hover:bg-slate-50"
                >
                  <RotateCw className="h-4 w-4" /> Xoay 90°
                </button>
              </div>

              <label className="block">
                <span className="flex justify-between text-sm font-medium text-slate-700">
                  <span>Độ sáng (Brightness)</span>
                  <span className="tabular-nums">{activeWork.edits.brightness}%</span>
                </span>
                <input
                  type="range"
                  min={50}
                  max={160}
                  value={activeWork.edits.brightness}
                  onChange={(e) => updateEdits({ brightness: Number(e.target.value) })}
                  className="mt-1 w-full accent-teal-600"
                />
              </label>

              <label className="block">
                <span className="flex justify-between text-sm font-medium text-slate-700">
                  <span>Độ tương phản (Contrast)</span>
                  <span className="tabular-nums">{activeWork.edits.contrast}%</span>
                </span>
                <input
                  type="range"
                  min={50}
                  max={180}
                  value={activeWork.edits.contrast}
                  onChange={(e) => updateEdits({ contrast: Number(e.target.value) })}
                  className="mt-1 w-full accent-teal-600"
                />
              </label>

              <label className="block">
                <span className="flex justify-between text-sm font-medium text-slate-700">
                  <span>Làm rõ chữ (Sharpen)</span>
                  <span className="tabular-nums">{activeWork.edits.sharpen}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={activeWork.edits.sharpen}
                  onChange={(e) => updateEdits({ sharpen: Number(e.target.value) })}
                  className="mt-1 w-full accent-teal-600"
                />
              </label>

              <label className="block">
                <span className="flex justify-between text-sm font-medium text-slate-700">
                  <span>Cân chỉnh góc nghiêng (Perspective)</span>
                  <span className="tabular-nums">{activeWork.edits.perspectiveTiltX}°</span>
                </span>
                <input
                  type="range"
                  min={-25}
                  max={25}
                  value={activeWork.edits.perspectiveTiltX}
                  onChange={(e) => updateEdits({ perspectiveTiltX: Number(e.target.value) })}
                  className="mt-1 w-full accent-teal-600"
                />
              </label>

              <label className="block">
                <span className="flex justify-between text-sm font-medium text-slate-700">
                  <span>Cắt viền (Crop Margin)</span>
                  <span className="tabular-nums">{Math.round(activeWork.edits.crop.x * 100)}%</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={Math.round(activeWork.edits.crop.x * 100)}
                  onChange={(e) => {
                    const m = Number(e.target.value) / 100;
                    updateEdits({ crop: { x: m, y: m, w: 1 - m * 2, h: 1 - m * 2 } });
                  }}
                  className="mt-1 w-full accent-teal-600"
                />
              </label>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex items-center gap-2 text-base font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={activeWork.edits.grayscale}
                    onChange={(e) => updateEdits({ grayscale: e.target.checked })}
                    className="h-4 w-4 accent-teal-600"
                  />
                  Chế độ đen trắng rõ chữ (Grayscale)
                </label>
                <button
                  type="button"
                  onClick={() => updateEdits({ ...DEFAULT_EDITS, crop: { ...DEFAULT_EDITS.crop } })}
                  className="text-sm font-semibold text-orange-700 hover:underline"
                >
                  Khôi phục gốc
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              {onProjectToScreen && (
                <button
                  type="button"
                  onClick={() => onProjectToScreen(processedUrl || activeWork.originalDataUrl, studentName, hideNames)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-base font-bold text-white hover:bg-orange-700"
                >
                  <Send className="h-5 w-5" /> Chiếu lên màn hình lớp học
                </button>
              )}
              <button
                type="button"
                onClick={() => void saveToIndexedDB()}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#162C53] px-4 py-2.5 text-base font-semibold text-white hover:bg-slate-800"
              >
                <Save className="h-5 w-5" /> Lưu ảnh & lớp chữa bài
              </button>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => exportImage('png')}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" /> PNG
                </button>
                <button
                  type="button"
                  onClick={() => exportImage('jpg')}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-4 w-4" /> JPG
                </button>
                <button
                  type="button"
                  onClick={() => exportImage('pdf')}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FileDown className="h-4 w-4" /> PDF
                </button>
              </div>
            </div>

            {/* Saved History Strip */}
            {savedWorks.length > 0 && (
              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <Layers className="h-4 w-4" /> Bài đã lưu cục bộ ({savedWorks.length})
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {savedWorks.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        setActiveWork(w);
                        setStudentName(w.studentName);
                        setHideNames(w.hideName);
                      }}
                      className={`shrink-0 overflow-hidden rounded-lg border-2 ${
                        activeWork.id === w.id ? 'border-orange-500' : 'border-slate-200'
                      }`}
                    >
                      <img src={w.annotatedDataUrl || w.originalDataUrl} alt={w.studentName} className="h-14 w-20 object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
          <Camera className="mx-auto mb-3 h-12 w-12 text-slate-400" />
          <h3 className="text-xl font-bold text-[#162C53]">Chưa có bài làm nào được mở</h3>
          <p className="mx-auto mt-2 max-w-xl text-base text-slate-600">
            Bấm <strong>Chụp bằng Camera sau</strong> để chụp vở học sinh ngay trên lớp, hoặc chọn ảnh có sẵn từ thiết bị để phóng to, cân chỉnh và chữa bài trực tiếp.
          </p>
        </div>
      )}
    </div>
  );
};
