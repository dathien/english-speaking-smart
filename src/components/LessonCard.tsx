import React from 'react';
import { BookOpen, CheckCircle2, Heart, MonitorPlay, Pencil } from 'lucide-react';
import type { LessonIllustrationSpec } from '../types';
import { SceneIllustration } from '../engines/IllustrationEngine';

export interface LessonCardProps {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  gradeLabel: string;
  unitLabel: string;
  skillLabel: string;
  durationMinutes: number;
  imageUrl?: string;
  illustrationSpec?: LessonIllustrationSpec;
  isCompleted?: boolean;
  isFavorite?: boolean;
  canEdit?: boolean;
  onOpen: () => void;
  onPresent?: () => void;
  onEdit?: () => void;
  onToggleFavorite?: () => void;
}

/**
 * Unified 16:9 Lesson Card across Tiểu học, THCS, THPT, and Cambridge.
 * - Rounded 16px, crisp 16:9 top artwork
 * - Readable typography (>= 17px title, >= 15px description)
 * - Clean unboxed metadata line separated by middots (zero pill clutter)
 * - Equal-height flex layout with aligned action buttons
 */
export const LessonCard: React.FC<LessonCardProps> = ({
  code,
  title,
  subtitle,
  gradeLabel,
  unitLabel,
  skillLabel,
  durationMinutes,
  imageUrl,
  illustrationSpec,
  isCompleted = false,
  isFavorite = false,
  canEdit = false,
  onOpen,
  onPresent,
  onEdit,
  onToggleFavorite,
}) => {
  return (
    <article className="group flex flex-col h-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all overflow-hidden">
      {/* Crisp 16:9 Visual Stage */}
      <button
        type="button"
        onClick={onOpen}
        className="relative w-full aspect-video overflow-hidden bg-slate-100 dark:bg-slate-800 text-left focus:outline-none"
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : illustrationSpec ? (
          <SceneIllustration
            spec={illustrationSpec}
            compact
            preferGeneratedPhoto
            className="rounded-none"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-indigo-900 to-slate-900" />
        )}

        {/* Top-left crisp code overlay */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-xs font-bold tracking-wide">
          {code}
        </span>

        {/* Completed indicator */}
        {isCompleted && (
          <span className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold shadow-sm">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Đã học
          </span>
        )}
      </button>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-5">
        {/* Unboxed semantic metadata */}
        <p className="text-xs font-semibold tracking-wide text-indigo-700 dark:text-indigo-400">
          {gradeLabel} · {unitLabel} · {skillLabel} · {durationMinutes} phút
        </p>

        {/* Title >= 17px */}
        <h3 className="mt-2 text-[17.5px] leading-snug font-bold text-slate-900 dark:text-white line-clamp-2">
          {title}
        </h3>

        {/* Description >= 15px */}
        <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-2 flex-1">
          {subtitle}
        </p>

        {/* Uniform bottom action row */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
          <button
            type="button"
            onClick={onOpen}
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white font-semibold text-sm whitespace-nowrap transition-colors"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            Mở bài học
          </button>

          {onPresent && (
            <button
              type="button"
              onClick={onPresent}
              title="Trình chiếu trên lớp"
              className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm whitespace-nowrap transition-colors"
            >
              <MonitorPlay className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Trình chiếu</span>
            </button>
          )}

          {canEdit && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              title="Chỉnh sửa bài học"
              aria-label="Chỉnh sửa bài học"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shrink-0"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}

          {onToggleFavorite && (
            <button
              type="button"
              onClick={onToggleFavorite}
              title={isFavorite ? 'Bỏ yêu thích' : 'Lưu yêu thích'}
              aria-label={isFavorite ? 'Bỏ yêu thích' : 'Lưu yêu thích'}
              className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-colors shrink-0 ${
                isFavorite
                  ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-400'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-rose-600 dark:text-slate-400'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
