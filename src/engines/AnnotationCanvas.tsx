import React, { useEffect, useRef, useState } from 'react';
import type { AnnotationStroke, AnnotationTool, NormalizedPoint } from '../types';

interface AnnotationCanvasProps {
  strokes: AnnotationStroke[];
  activeTool: AnnotationTool;
  color: string;
  strokeWidth: number;
  interactive?: boolean;
  onStrokeComplete?: (stroke: AnnotationStroke) => void;
  onEraseStroke?: (strokeId: string) => void;
  onLaserMove?: (point: NormalizedPoint | null) => void;
  remoteLaserPoint?: NormalizedPoint | null;
  className?: string;
}

function distToSegment(p: NormalizedPoint, a: NormalizedPoint, b: NormalizedPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(p.x - a.x, p.y - a.y);
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function drawStrokeOnCtx(
  ctx: CanvasRenderingContext2D,
  stroke: AnnotationStroke,
  w: number,
  h: number
) {
  if (!stroke.points.length) return;
  const scale = Math.max(w, h) / 1000;
  const lineW = Math.max(2, stroke.width * scale);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = stroke.color;
  ctx.fillStyle = stroke.color;
  ctx.lineWidth = lineW;

  const p0 = stroke.points[0];
  const pLast = stroke.points[stroke.points.length - 1];

  if (stroke.tool === 'highlighter') {
    ctx.globalAlpha = 0.32;
    ctx.lineWidth = lineW * 3.4;
    ctx.beginPath();
    ctx.moveTo(p0.x * w, p0.y * h);
    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
    }
    ctx.stroke();
  } else if (stroke.tool === 'pen') {
    ctx.beginPath();
    ctx.moveTo(p0.x * w, p0.y * h);
    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x * w, stroke.points[i].y * h);
    }
    if (stroke.points.length === 1) {
      ctx.arc(p0.x * w, p0.y * h, lineW / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.stroke();
    }
  } else if (stroke.tool === 'underline') {
    ctx.beginPath();
    ctx.moveTo(p0.x * w, p0.y * h);
    ctx.lineTo(pLast.x * w, p0.y * h);
    ctx.stroke();
  } else if (stroke.tool === 'circle') {
    const cx = ((p0.x + pLast.x) / 2) * w;
    const cy = ((p0.y + pLast.y) / 2) * h;
    const rx = Math.abs(pLast.x - p0.x) * w * 0.5;
    const ry = Math.abs(pLast.y - p0.y) * h * 0.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(4, rx), Math.max(4, ry), 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (stroke.tool === 'rect') {
    const x = Math.min(p0.x, pLast.x) * w;
    const y = Math.min(p0.y, pLast.y) * h;
    const rw = Math.abs(pLast.x - p0.x) * w;
    const rh = Math.abs(pLast.y - p0.y) * h;
    ctx.strokeRect(x, y, rw, rh);
  } else if (stroke.tool === 'arrow') {
    const x1 = p0.x * w;
    const y1 = p0.y * h;
    const x2 = pLast.x * w;
    const y2 = pLast.y * h;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = Math.max(12, lineW * 3.5);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
  } else if (stroke.tool === 'check') {
    const x = p0.x * w;
    const y = p0.y * h;
    const s = Math.max(16, 26 * scale);
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = Math.max(4, lineW * 1.3);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.6, y);
    ctx.lineTo(x - s * 0.15, y + s * 0.55);
    ctx.lineTo(x + s * 0.75, y - s * 0.55);
    ctx.stroke();
  } else if (stroke.tool === 'cross') {
    const x = p0.x * w;
    const y = p0.y * h;
    const s = Math.max(14, 22 * scale);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = Math.max(4, lineW * 1.3);
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55, y - s * 0.55);
    ctx.lineTo(x + s * 0.55, y + s * 0.55);
    ctx.moveTo(x + s * 0.55, y - s * 0.55);
    ctx.lineTo(x - s * 0.55, y + s * 0.55);
    ctx.stroke();
  } else if (stroke.tool === 'text' && stroke.text) {
    const fontSize = Math.max(16, Math.round(24 * scale));
    ctx.font = `700 ${fontSize}px "Be Vietnam Pro", sans-serif`;
    const metrics = ctx.measureText(stroke.text);
    const padX = 8;
    const padY = 5;
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillRect(p0.x * w - padX, p0.y * h - fontSize, metrics.width + padX * 2, fontSize + padY * 2);
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = 2;
    ctx.strokeRect(p0.x * w - padX, p0.y * h - fontSize, metrics.width + padX * 2, fontSize + padY * 2);
    ctx.fillStyle = stroke.color;
    ctx.fillText(stroke.text, p0.x * w, p0.y * h);
  }

  ctx.restore();
}

export const AnnotationCanvas: React.FC<AnnotationCanvasProps> = ({
  strokes,
  activeTool,
  color,
  strokeWidth,
  interactive = true,
  onStrokeComplete,
  onEraseStroke,
  onLaserMove,
  remoteLaserPoint,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draftStrokeRef = useRef<AnnotationStroke | null>(null);
  const localLaserRef = useRef<NormalizedPoint | null>(null);
  const isDrawingRef = useRef(false);
  const [textInputState, setTextInputState] = useState<{ pt: NormalizedPoint; value: string } | null>(null);

  const renderAll = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, targetW, targetH);

    for (const s of strokes) {
      drawStrokeOnCtx(ctx, s, targetW, targetH);
    }

    if (draftStrokeRef.current) {
      drawStrokeOnCtx(ctx, draftStrokeRef.current, targetW, targetH);
    }

    const laser = localLaserRef.current || remoteLaserPoint;
    if (laser) {
      const lx = laser.x * targetW;
      const ly = laser.y * targetH;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, 16 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lx, ly, 7 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = '#EF4444';
      ctx.fill();
      ctx.restore();
    }
  };

  useEffect(() => {
    renderAll();
  }, [strokes, remoteLaserPoint]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => renderAll());
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [strokes, remoteLaserPoint]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>): NormalizedPoint => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedPoint(e);

    if (activeTool === 'laser') {
      isDrawingRef.current = true;
      localLaserRef.current = pt;
      onLaserMove?.(pt);
      renderAll();
      return;
    }

    if (activeTool === 'eraser') {
      for (let i = strokes.length - 1; i >= 0; i--) {
        const s = strokes[i];
        const hit = s.points.some((sp, idx) => {
          if (idx === 0) return Math.hypot(pt.x - sp.x, pt.y - sp.y) < 0.035;
          return distToSegment(pt, s.points[idx - 1], sp) < 0.03;
        });
        if (hit) {
          onEraseStroke?.(s.id);
          break;
        }
      }
      return;
    }

    if (activeTool === 'check' || activeTool === 'cross') {
      onStrokeComplete?.({
        id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        tool: activeTool,
        color,
        width: strokeWidth,
        points: [pt],
        createdAt: Date.now(),
      });
      return;
    }

    if (activeTool === 'text') {
      setTextInputState({ pt, value: '' });
      return;
    }

    isDrawingRef.current = true;
    draftStrokeRef.current = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tool: activeTool,
      color,
      width: strokeWidth,
      points: [pt],
      createdAt: Date.now(),
    };
    renderAll();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive || !isDrawingRef.current) return;
    const pt = getNormalizedPoint(e);

    if (activeTool === 'laser') {
      localLaserRef.current = pt;
      onLaserMove?.(pt);
      renderAll();
      return;
    }

    if (!draftStrokeRef.current) return;
    if (activeTool === 'pen' || activeTool === 'highlighter') {
      const prev = draftStrokeRef.current.points[draftStrokeRef.current.points.length - 1];
      if (!prev || Math.hypot(pt.x - prev.x, pt.y - prev.y) > 0.004) {
        draftStrokeRef.current.points.push(pt);
      }
    } else {
      draftStrokeRef.current.points = [draftStrokeRef.current.points[0], pt];
    }
    renderAll();
  };

  const handlePointerUp = () => {
    if (!interactive || !isDrawingRef.current) return;
    isDrawingRef.current = false;

    if (activeTool === 'laser') {
      localLaserRef.current = null;
      onLaserMove?.(null);
      renderAll();
      return;
    }

    if (draftStrokeRef.current) {
      const completed = draftStrokeRef.current;
      draftStrokeRef.current = null;
      onStrokeComplete?.(completed);
      renderAll();
    }
  };

  const commitTextStamp = () => {
    if (!textInputState) return;
    const trimmed = textInputState.value.trim();
    if (trimmed) {
      onStrokeComplete?.({
        id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        tool: 'text',
        color,
        width: strokeWidth,
        points: [textInputState.pt],
        text: trimmed,
        createdAt: Date.now(),
      });
    }
    setTextInputState(null);
  };

  return (
    <div className={`absolute inset-0 ${interactive ? 'touch-none' : 'pointer-events-none'} ${className}`}>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`h-full w-full block ${interactive ? 'cursor-crosshair' : 'pointer-events-none'}`}
      />
      {textInputState && (
        <div
          style={{ left: `${Math.min(72, textInputState.pt.x * 100)}%`, top: `${Math.min(82, textInputState.pt.y * 100)}%` }}
          className="absolute z-30 flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white p-1.5 shadow-lg"
        >
          <input
            type="text"
            autoFocus
            value={textInputState.value}
            onChange={(e) => setTextInputState({ ...textInputState, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTextStamp();
              if (e.key === 'Escape') setTextInputState(null);
            }}
            placeholder="Nhập ghi chú..."
            className="w-44 rounded border border-slate-200 px-2 py-1 text-base text-slate-900 focus:border-teal-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={commitTextStamp}
            className="rounded bg-[#162C53] px-2.5 py-1 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Chèn
          </button>
          <button
            type="button"
            onClick={() => setTextInputState(null)}
            className="rounded border border-slate-300 px-2 py-1 text-sm text-slate-700 hover:bg-slate-100"
          >
            Hủy
          </button>
        </div>
      )}
    </div>
  );
};
