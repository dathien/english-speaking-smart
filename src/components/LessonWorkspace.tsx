import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Presentation,
  RotateCcw,
  Save,
  Star,
  Volume2,
  ZoomIn,
} from 'lucide-react';
import type {
  Lesson,
  LessonStage,
  RubricRating,
  SpeakingAssessment,
  UserRole,
} from '../types';
import { LEVEL_META, RUBRIC_LEVELS, RUBRIC_VI_MAP } from '../data/assets';
import { IllustratedObject, SceneIllustration } from '../engines/IllustrationEngine';
import { speakText } from '../engines/SpeakingEngine';
import { SpeakingRecorder } from './SpeakingRecorder';
import { PictureStoryStudio } from './PictureStoryStudio';
import { ExitTicketGame } from './ExitTicketGame';
import { db } from '../engines/StorageEngine';

const STAGES: Array<{ id: LessonStage; num: number; label: string; labelVi: string }> = [
  { id: 'home', num: 1, label: 'Home', labelVi: 'Giới thiệu' },
  { id: 'warmup', num: 2, label: 'Warm-up', labelVi: 'Khởi động' },
  { id: 'pre-vocab', num: 3, label: 'Pre-Vocabulary', labelVi: 'Từ vựng' },
  { id: 'picture-walk', num: 4, label: 'Picture Walk', labelVi: 'Khai thác tranh' },
  { id: 'speaking', num: 5, label: 'Speaking Practice', labelVi: 'Luyện nói' },
  { id: 'recap', num: 6, label: 'Recap', labelVi: 'Củng cố' },
  { id: 'exit-ticket', num: 7, label: 'Exit Ticket', labelVi: 'Trò chơi cuối tiết' },
  { id: 'assessment', num: 8, label: 'Assessment', labelVi: 'Đánh giá' },
];

interface LessonWorkspaceProps {
  lesson: Lesson;
  role: UserRole;
  studentName?: string;
  onBack: () => void;
  onOpenPresentation: (lesson: Lesson, stage: LessonStage) => void;
  onDuplicateToEditor?: (lesson: Lesson) => void;
}

export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  lesson,
  role,
  studentName = 'Nguyễn Minh Anh',
  onBack,
  onOpenPresentation,
  onDuplicateToEditor,
}) => {
  const [stage, setStage] = useState<LessonStage>('home');
  const [showViMeaning, setShowViMeaning] = useState(true);
  const [matchedVocabIds, setMatchedVocabIds] = useState<string[]>([]);
  const [selectedMatchWord, setSelectedMatchWord] = useState<string | null>(null);
  const [enabledWalkQs, setEnabledWalkQs] = useState<boolean[]>(() => lesson.pictureWalkQuestions.map(() => true));

  // Speaking Practice sub-states
  const [practiceGroupMode, setPracticeGroupMode] = useState<'individual' | 'pair' | 'group' | 'roleplay'>('individual');
  const [placedDragIds, setPlacedDragIds] = useState<string[]>([]);
  const [selectedDragId, setSelectedDragId] = useState<string | null>(null);
  const [foundDiffIds, setFoundDiffIds] = useState<string[]>([]);
  const [showDiffAnswers, setShowDiffAnswers] = useState(false);
  const [zoomedDiffPic, setZoomedDiffPic] = useState<'A' | 'B' | null>(null);
  const [flyersStudentOnlyMode, setFlyersStudentOnlyMode] = useState(false);
  const [oddChoices, setOddChoices] = useState<Record<string, { itemId: string; reason: string }>>({});
  const [infoCardView, setInfoCardView] = useState<'both' | 'student' | 'teacher'>('both');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [selectedObjectCardIdx, setSelectedObjectCardIdx] = useState(0);

  // Stage 8 Assessment state
  const [rubric, setRubric] = useState<SpeakingAssessment['criteria']>({
    vocabulary: 'Good',
    grammar: 'Good',
    pronunciation: 'Good',
    fluency: 'Good',
    interaction: 'Good',
    taskCompletion: 'Good',
  });
  const [comment, setComment] = useState('');
  const [followUp, setFollowUp] = useState('Luyện nói lại 3 câu mẫu và ghi âm tại nhà.');
  const [savedAsmMsg, setSavedAsmMsg] = useState('');

  const meta = LEVEL_META[lesson.level];

  useEffect(() => {
    setStage('home');
    setPlacedDragIds([]);
    setFoundDiffIds([]);
    setShowDiffAnswers(false);
    setRevealedAnswers({});
    setMatchedVocabIds([]);
    setEnabledWalkQs(lesson.pictureWalkQuestions.map(() => true));
    setSavedAsmMsg('');
  }, [lesson.id]);

  const handleVocabMatchClick = (vocabId: string) => {
    if (!selectedMatchWord) return;
    if (selectedMatchWord === vocabId && !matchedVocabIds.includes(vocabId)) {
      setMatchedVocabIds((prev) => [...prev, vocabId]);
      setSelectedMatchWord(null);
    } else {
      setSelectedMatchWord(null);
    }
  };

  const handleSaveAssessment = async () => {
    const record: SpeakingAssessment = {
      id: `asm-${Date.now()}`,
      studentId: 'stu-1',
      studentName,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      level: lesson.level,
      mode: 'practice',
      createdAt: Date.now(),
      criteria: rubric,
      teacherComment: comment.trim() || 'Học sinh hoàn thành tốt các bước luyện nói.',
      followUpTask: followUp.trim(),
      durationSeconds: lesson.durationMinutes * 60,
    };
    await db.assessments.put(record);
    setSavedAsmMsg('Đã lưu kết quả đánh giá Speaking và nhận xét vào hồ sơ cục bộ!');
  };

  const isPictureStoryLesson =
    (lesson.level === 'movers' && lesson.part === 2) || (lesson.level === 'flyers' && lesson.part === 3);
  const isDifferencesLesson =
    (lesson.level === 'movers' && lesson.part === 1) || (lesson.level === 'flyers' && lesson.part === 1);

  return (
    <div className="space-y-6">
      {/* Top Lesson Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onBack}
            className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-5 w-5" /> Thư viện
          </button>
          <div>
            <p className="text-sm font-semibold text-slate-600">
              <span className={meta.textAccent}>{meta.fullName}</span> · {lesson.partLabel} · Chủ đề {lesson.topic} · {lesson.code}
            </p>
            <h1 className="text-2xl font-bold text-[#162C53] sm:text-3xl">{lesson.title}</h1>
            <p className="text-base text-slate-600">{lesson.titleVi}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenPresentation(lesson, stage)}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 text-base font-bold text-white hover:bg-orange-700"
          >
            <Presentation className="h-5 w-5" /> Trình chiếu 16:9
          </button>
          {role === 'teacher' && onDuplicateToEditor && (
            <button
              type="button"
              onClick={() => onDuplicateToEditor(lesson)}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base font-semibold text-[#162C53] hover:bg-slate-50"
            >
              Chỉnh sửa / Tạo bản sao
            </button>
          )}
        </div>
      </div>

      {/* 8-Stage Numbered Teaching Flow Bar */}
      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-max items-center gap-2">
          {STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStage(st.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-base font-semibold transition whitespace-nowrap ${
                stage === st.id
                  ? 'bg-[#162C53] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold ${
                  stage === st.id ? 'bg-orange-500 text-white' : 'bg-slate-100 text-[#162C53]'
                }`}
              >
                {st.num}
              </span>
              <span>{st.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* STAGE 1: HOME */}
      {stage === 'home' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <SceneIllustration spec={lesson.illustration} preferGeneratedHero />
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-bold text-[#162C53]">Mục tiêu bài học ({lesson.durationMinutes} phút)</h2>
              <ul className="mt-3 space-y-2 text-base text-slate-700">
                {lesson.objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-bold text-[#162C53]">Từ vựng trọng tâm ({lesson.vocabulary.length} từ)</h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {lesson.vocabulary.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => speakText(v.word)}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-left hover:bg-teal-50"
                  >
                    <IllustratedObject objectKey={v.objectKey} size={40} className="shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate text-base font-bold text-[#162C53]">{v.word}</p>
                      <p className="truncate text-sm text-slate-600">{v.meaningVi}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {role === 'teacher' && (
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h3 className="text-lg font-bold text-[#162C53]">Hướng dẫn tổ chức cho Giáo viên</h3>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-base text-slate-700">
                  {lesson.teacherGuide.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ol>
              </div>
            )}

            <button
              type="button"
              onClick={() => setStage('warmup')}
              className="w-full rounded-lg bg-orange-600 py-3 text-base font-bold text-white hover:bg-orange-700"
            >
              Bắt đầu Bước 2: Warm-up →
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2: WARM-UP */}
      {stage === 'warmup' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SceneIllustration spec={lesson.illustration} preferGeneratedHero />
          </div>
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <h2 className="text-2xl font-bold text-[#162C53]">Khởi động nhanh (Warm-up)</h2>
            <p className="rounded-lg bg-teal-50 p-4 text-base font-medium text-teal-950">{lesson.warmupPrompt}</p>
            <div className="space-y-2.5">
              <p className="text-base font-bold text-slate-800">Câu hỏi kích hoạt kiến thức:</p>
              {lesson.warmupQuestions.map((q, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3">
                  <span className="text-base font-medium text-slate-900">
                    {idx + 1}. {q}
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(q)}
                    className="shrink-0 rounded-lg bg-slate-100 p-2 text-teal-700 hover:bg-teal-100"
                    aria-label="Nghe câu hỏi"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStage('pre-vocab')}
              className="w-full rounded-lg bg-[#162C53] py-3 text-base font-bold text-white hover:bg-slate-800"
            >
              Tiếp tục Bước 3: Pre-Vocabulary →
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: PRE-VOCABULARY */}
      {stage === 'pre-vocab' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#162C53]">Flashcard Từ vựng & Ghép từ với hình</h2>
              <p className="text-base text-slate-600">Bấm vào từng thẻ để nghe phát âm tiếng Anh chuẩn và ví dụ trong ngữ cảnh.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowViMeaning((v) => !v)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-slate-800 hover:bg-slate-50"
            >
              {showViMeaning ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              {showViMeaning ? 'Ẩn nghĩa tiếng Việt' : 'Hiện nghĩa tiếng Việt'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lesson.vocabulary.map((v) => (
              <div key={v.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                    <IllustratedObject objectKey={v.objectKey} size={68} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-[#162C53]">{v.word}</h3>
                      <button
                        type="button"
                        onClick={() => speakText(`${v.word}. ${v.example}`)}
                        className="rounded-lg bg-teal-50 p-2 text-teal-800 hover:bg-teal-100"
                        aria-label={`Đọc từ ${v.word}`}
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>
                    <p className="font-mono text-sm text-slate-500">{v.phonetic}</p>
                    {showViMeaning && <p className="mt-1 text-base font-semibold text-teal-800">{v.meaningVi}</p>}
                  </div>
                </div>
                <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-base text-slate-700">“{v.example}”</p>
              </div>
            ))}
          </div>

          {/* Mini Word-to-Picture Match Drill */}
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#162C53]">
                Hoạt động nhanh: Ghép từ với hình ({matchedVocabIds.length}/{lesson.vocabulary.length})
              </h3>
              <button
                type="button"
                onClick={() => {
                  setMatchedVocabIds([]);
                  setSelectedMatchWord(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700"
              >
                <RotateCcw className="h-4 w-4" /> Làm lại
              </button>
            </div>
            <p className="mt-1 text-base text-slate-600">Bước 1: Bấm chọn 1 từ ở hàng trên. Bước 2: Bấm vào hình minh họa tương ứng ở hàng dưới.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {lesson.vocabulary.map((v) => {
                const done = matchedVocabIds.includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={done}
                    onClick={() => setSelectedMatchWord(v.id)}
                    className={`rounded-lg px-4 py-2 text-base font-bold transition ${
                      done
                        ? 'bg-emerald-100 text-emerald-800 line-through'
                        : selectedMatchWord === v.id
                          ? 'bg-orange-600 text-white'
                          : 'border border-slate-300 bg-slate-50 text-[#162C53] hover:bg-slate-100'
                    }`}
                  >
                    {v.word}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {[...lesson.vocabulary].reverse().map((v) => {
                const done = matchedVocabIds.includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleVocabMatchClick(v.id)}
                    className={`flex flex-col items-center rounded-xl border-2 p-3 transition ${
                      done
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-slate-200 bg-white hover:border-teal-500'
                    }`}
                  >
                    <IllustratedObject objectKey={v.objectKey} size={60} />
                    <span className="mt-1 text-sm font-semibold text-emerald-800">{done ? v.word : '?'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 4: PICTURE WALK */}
      {stage === 'picture-walk' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SceneIllustration spec={lesson.illustration} hotspots={lesson.hotspots} preferGeneratedHero />
          </div>
          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
            <h2 className="text-2xl font-bold text-[#162C53]">Picture Walk – Khai thác tranh</h2>
            <p className="text-base text-slate-600">Giáo viên có thể bật/tắt từng câu hỏi gợi ý khi hướng dẫn học sinh quan sát tranh.</p>
            <div className="space-y-2.5">
              {lesson.pictureWalkQuestions.map((q, i) => (
                <div key={i} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-3">
                  <label className="flex items-center gap-2.5 text-base font-medium text-slate-900">
                    <input
                      type="checkbox"
                      checked={enabledWalkQs[i] ?? true}
                      onChange={(e) => {
                        const next = [...enabledWalkQs];
                        next[i] = e.target.checked;
                        setEnabledWalkQs(next);
                      }}
                      className="h-4 w-4 accent-teal-600"
                    />
                    <span className={enabledWalkQs[i] ? '' : 'text-slate-400 line-through'}>{q}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => speakText(q)}
                    className="rounded-lg bg-slate-100 p-2 text-teal-700 hover:bg-teal-100"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setStage('speaking')}
              className="mt-2 w-full rounded-lg bg-orange-600 py-3 text-base font-bold text-white hover:bg-orange-700"
            >
              Chuyển sang Bước 5: Speaking Practice →
            </button>
          </div>
        </div>
      )}

      {/* STAGE 5: SPEAKING PRACTICE (Authentic Cambridge Part-Specific Interaction!) */}
      {stage === 'speaking' && (
        <div className="space-y-6">
          {/* Practice Organization Mode */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
            <span className="text-base font-bold text-[#162C53]">Hình thức luyện nói trên lớp:</span>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['individual', 'Cá nhân (Individual)'],
                  ['pair', 'Theo cặp (Pair Work)'],
                  ['group', 'Theo nhóm (Group)'],
                  ['roleplay', 'Đóng vai (Role Play)'],
                ] as const
              ).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPracticeGroupMode(m)}
                  className={`rounded-lg px-3.5 py-1.5 text-base font-semibold ${
                    practiceGroupMode === m ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 5A. STARTERS PART 1: Interactive Drag & Click Object Placement */}
          {lesson.level === 'starters' && lesson.part === 1 && lesson.dragTasks && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="relative lg:col-span-8">
                <SceneIllustration spec={lesson.illustration} preferGeneratedHero />
                {/* Interactive Target Drop Zones */}
                {lesson.dragTasks.map((task) => {
                  const placed = placedDragIds.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const droppedId = e.dataTransfer.getData('text/plain');
                        if (droppedId === task.id && !placedDragIds.includes(task.id)) {
                          setPlacedDragIds((p) => [...p, task.id]);
                          speakText(`Great! Put ${task.label} ${task.targetZoneLabel}.`);
                        }
                      }}
                      onClick={() => {
                        if (selectedDragId === task.id && !placedDragIds.includes(task.id)) {
                          setPlacedDragIds((p) => [...p, task.id]);
                          setSelectedDragId(null);
                          speakText(`Great! ${task.label} is ${task.targetZoneLabel}.`);
                        }
                      }}
                      style={{ left: `${task.targetX}%`, top: `${task.targetY}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-xl border-2 border-dashed p-1.5 transition ${
                        placed
                          ? 'border-emerald-600 bg-white/95 shadow-md'
                          : 'border-orange-500 bg-orange-50/85 hover:bg-orange-100'
                      }`}
                    >
                      {placed ? (
                        <div className="flex items-center gap-1">
                          <IllustratedObject objectKey={task.objectKey} size={42} />
                          <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                        </div>
                      ) : (
                        <span className="block max-w-[115px] text-center text-xs font-bold text-orange-950">
                          {task.targetZoneLabel}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
                <h3 className="text-lg font-bold text-[#162C53]">Thẻ đồ vật (Kéo thả hoặc bấm chọn)</h3>
                <p className="text-sm text-slate-600">
                  Nghe câu lệnh giới từ rồi kéo thẻ vào đúng khung nét đứt trên tranh ({placedDragIds.length}/{lesson.dragTasks.length}).
                </p>
                {lesson.dragTasks.map((task) => {
                  const placed = placedDragIds.includes(task.id);
                  return (
                    <div
                      key={task.id}
                      draggable={!placed}
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', task.id)}
                      onClick={() => !placed && setSelectedDragId(task.id)}
                      className={`flex items-center gap-3 rounded-xl border-2 p-3 transition ${
                        placed
                          ? 'border-emerald-300 bg-emerald-50 opacity-80'
                          : selectedDragId === task.id
                            ? 'border-orange-500 bg-orange-50 cursor-pointer'
                            : 'border-slate-200 bg-slate-50 cursor-grab hover:border-teal-500'
                      }`}
                    >
                      <IllustratedObject objectKey={task.objectKey} size={52} className="shrink-0" />
                      <div className="flex-1">
                        <p className="text-base font-bold text-[#162C53]">{task.instruction}</p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            speakText(task.instruction);
                          }}
                          className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-teal-800 hover:underline"
                        >
                          <Volume2 className="h-4 w-4" /> Nghe lệnh
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5B. STARTERS PART 3: Object Cards Interactive Deck */}
          {lesson.level === 'starters' && lesson.part === 3 && lesson.objectCards && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="grid grid-cols-2 gap-3 lg:col-span-6">
                {lesson.objectCards.map((card, i) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setSelectedObjectCardIdx(i);
                      speakText(card.label);
                    }}
                    className={`flex flex-col items-center rounded-xl border-2 bg-white p-5 transition ${
                      selectedObjectCardIdx === i ? 'border-orange-500 bg-orange-50' : 'border-slate-200 hover:border-teal-400'
                    }`}
                  >
                    <IllustratedObject objectKey={card.objectKey} size={96} />
                    <span className="mt-2 text-lg font-bold text-[#162C53]">{card.label}</span>
                  </button>
                ))}
              </div>
              <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
                <h3 className="text-xl font-bold text-[#162C53]">
                  Object Card: {lesson.objectCards[selectedObjectCardIdx]?.label}
                </h3>
                {lesson.objectCards[selectedObjectCardIdx]?.followUpQuestions.map((fq, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-lg bg-slate-50 p-3.5">
                    <span className="text-lg font-semibold text-slate-900">{fq}</span>
                    <button
                      type="button"
                      onClick={() => speakText(fq)}
                      className="rounded-lg bg-teal-600 p-2 text-white hover:bg-teal-700"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                  </div>
                ))}
                <SpeakingRecorder
                  lessonId={lesson.id}
                  lessonTitle={lesson.title}
                  promptText={lesson.objectCards[selectedObjectCardIdx]?.followUpQuestions.join(' ') || lesson.title}
                  modelAnswer={`It is a ${lesson.objectCards[selectedObjectCardIdx]?.label.toLowerCase()}. Yes, I like it!`}
                  studentName={studentName}
                />
              </div>
            </div>
          )}

          {/* 5C. MOVERS PART 1 & FLYERS PART 1: Find the Differences (Visual A/B + Click to Circle) */}
          {isDifferencesLesson && lesson.differences && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-base font-bold text-[#162C53]">
                  Đã khoanh: {foundDiffIds.length} / {lesson.differences.length} điểm khác biệt
                </p>
                <div className="flex flex-wrap gap-2">
                  {lesson.level === 'flyers' && (
                    <button
                      type="button"
                      onClick={() => setFlyersStudentOnlyMode((v) => !v)}
                      className={`rounded-lg px-3.5 py-2 text-base font-semibold ${
                        flyersStudentOnlyMode
                          ? 'bg-orange-600 text-white'
                          : 'border border-orange-300 bg-orange-50 text-orange-900'
                      }`}
                    >
                      {flyersStudentOnlyMode ? 'Chế độ thi Flyers: Chỉ hiện Tranh Thí sinh (B)' : 'Bật chế độ chỉ hiện Tranh Thí sinh'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowDiffAnswers((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#162C53] px-4 py-2 text-base font-semibold text-white"
                  >
                    {showDiffAnswers ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    {showDiffAnswers ? 'Ẩn đáp án' : 'Hiện đáp án & câu mẫu'}
                  </button>
                </div>
              </div>

              <div className={`grid gap-4 ${flyersStudentOnlyMode ? 'grid-cols-1 max-w-3xl mx-auto' : 'grid-cols-1 lg:grid-cols-2'}`}>
                {!flyersStudentOnlyMode && (
                  <div className="relative space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-[#162C53]">
                        {lesson.level === 'flyers' ? 'Picture A (Examiner’s Picture)' : 'Picture A'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setZoomedDiffPic(zoomedDiffPic === 'A' ? null : 'A')}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-sm font-semibold text-slate-700"
                      >
                        <ZoomIn className="h-4 w-4" /> {zoomedDiffPic === 'A' ? 'Thu nhỏ' : 'Phóng to'}
                      </button>
                    </div>
                    <div className={zoomedDiffPic === 'A' ? 'scale-105 transition-transform' : ''}>
                      <SceneIllustration spec={lesson.illustration} variant="diffA" differences={lesson.differences} />
                    </div>
                  </div>
                )}

                <div className="relative space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-orange-700">
                      {lesson.level === 'flyers' ? 'Picture B (Candidate’s Picture – Bấm để khoanh khác biệt)' : 'Picture B (Bấm để khoanh điểm khác biệt)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomedDiffPic(zoomedDiffPic === 'B' ? null : 'B')}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-sm font-semibold text-slate-700"
                    >
                      <ZoomIn className="h-4 w-4" /> {zoomedDiffPic === 'B' ? 'Thu nhỏ' : 'Phóng to'}
                    </button>
                  </div>
                  <div className="relative">
                    <SceneIllustration spec={lesson.illustration} variant="diffB" differences={lesson.differences} />
                    {lesson.differences.map((d, idx) => {
                      const found = foundDiffIds.includes(d.id) || showDiffAnswers;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            if (!foundDiffIds.includes(d.id)) {
                              setFoundDiffIds((p) => [...p, d.id]);
                            }
                            speakText(d.modelSentence);
                          }}
                          style={{ left: `${d.x}%`, top: `${d.y}%` }}
                          className={`absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 transition ${
                            found
                              ? 'border-red-600 bg-red-500/20 text-red-900 font-extrabold'
                              : 'border-transparent hover:border-amber-400/70 hover:bg-amber-300/20'
                          }`}
                          aria-label={`Điểm khác biệt ${idx + 1}`}
                        >
                          {found ? idx + 1 : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {(showDiffAnswers || foundDiffIds.length > 0) && (
                <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
                  <h4 className="text-lg font-bold text-[#162C53]">Câu mẫu mô tả điểm khác biệt:</h4>
                  {lesson.differences
                    .filter((d) => showDiffAnswers || foundDiffIds.includes(d.id))
                    .map((d, idx) => (
                      <div key={d.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 p-3">
                        <p className="text-base text-slate-900">
                          <strong>{idx + 1}. {d.label}:</strong> {d.modelSentence}
                        </p>
                        <button
                          type="button"
                          onClick={() => speakText(d.modelSentence)}
                          className="shrink-0 rounded-lg bg-teal-600 p-2 text-white hover:bg-teal-700"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 5D. MOVERS PART 2 & FLYERS PART 3: Picture Story Interactive Studio */}
          {isPictureStoryLesson && <PictureStoryStudio lesson={lesson} studentName={studentName} />}

          {/* 5E. MOVERS PART 3: Odd One Out Interactive Board */}
          {lesson.level === 'movers' && lesson.part === 3 && lesson.oddOneOutGroups && (
            <div className="space-y-4">
              <p className="rounded-lg border border-blue-200 bg-blue-50 p-3.5 text-base text-blue-950">
                <strong>Chuẩn A1 Movers Part 3:</strong> Chấp nhận nhiều cách chọn và giải thích hợp lý khác nhau — quan trọng nhất là học sinh nêu được lý do rõ ràng bằng tiếng Anh!
              </p>
              {lesson.oddOneOutGroups.map((group, gIdx) => {
                const userChoice = oddChoices[group.id];
                const isRevealed = revealedAnswers[group.id];
                return (
                  <div key={group.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-lg font-bold text-[#162C53]">Bộ hình #{gIdx + 1}</h4>
                      <button
                        type="button"
                        onClick={() => setRevealedAnswers((p) => ({ ...p, [group.id]: !p[group.id] }))}
                        className="rounded-lg border border-teal-300 bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-900"
                      >
                        {isRevealed ? 'Ẩn gợi ý mẫu' : 'Hiện câu trả lời tham khảo'}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {group.items.map((item) => {
                        const selected = userChoice?.itemId === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setOddChoices((prev) => ({
                                ...prev,
                                [group.id]: { itemId: item.id, reason: prev[group.id]?.reason || '' },
                              }));
                              speakText(item.label);
                            }}
                            className={`flex flex-col items-center rounded-xl border-2 p-4 transition ${
                              selected ? 'border-orange-500 bg-orange-50' : 'border-slate-200 bg-slate-50 hover:border-teal-400'
                            }`}
                          >
                            <IllustratedObject objectKey={item.objectKey} size={76} />
                            <span className="mt-2 text-base font-bold text-[#162C53]">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={userChoice?.reason || ''}
                      onChange={(e) =>
                        setOddChoices((prev) => ({
                          ...prev,
                          [group.id]: { itemId: prev[group.id]?.itemId || group.items[0].id, reason: e.target.value },
                        }))
                      }
                      placeholder='Nói hoặc ghi lý do: "The ... is different because ..."'
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-base text-slate-900"
                    />
                    {isRevealed && (
                      <div className="rounded-lg bg-emerald-50 p-3 text-base text-emerald-950">
                        <p>
                          <strong>Câu mẫu tham khảo:</strong> {group.modelAnswer}
                        </p>
                        <p className="mt-1 text-sm text-emerald-800">
                          Các lý do hợp lệ khác: {group.acceptableReasons.join(' / ')}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 5F. FLYERS PART 2: Information Exchange Teacher & Student Cards */}
          {lesson.level === 'flyers' && lesson.part === 2 && lesson.infoExchange && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-base font-bold text-[#162C53]">{lesson.infoExchange.subjectTitle}</p>
                <div className="flex gap-1.5">
                  {(
                    [
                      ['both', 'Luyện tập (Cả 2 phiếu)'],
                      ['student', 'Chỉ Phiếu Học sinh'],
                      ['teacher', 'Chỉ Phiếu Giáo viên'],
                    ] as const
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setInfoCardView(mode)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
                        infoCardView === mode ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={`grid gap-4 ${infoCardView === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 max-w-2xl mx-auto'}`}>
                {(infoCardView === 'both' || infoCardView === 'teacher') && (
                  <div className="rounded-xl border-2 border-[#162C53] bg-white p-5">
                    <h4 className="text-xl font-bold text-[#162C53]">Examiner / Teacher’s Card</h4>
                    <table className="mt-3 w-full border-collapse text-left text-base">
                      <tbody>
                        {lesson.infoExchange.rows.map((r, i) => (
                          <tr key={i} className="border-t border-slate-200">
                            <td className="py-2.5 pr-3 font-semibold text-slate-700">{r.field}</td>
                            <td className="py-2.5 font-bold text-teal-900">
                              {r.studentKnows ? <span className="text-orange-700">? (Hỏi học sinh: {r.questionPrompt})</span> : r.teacherValue}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {(infoCardView === 'both' || infoCardView === 'student') && (
                  <div className="rounded-xl border-2 border-orange-500 bg-white p-5">
                    <h4 className="text-xl font-bold text-orange-700">Candidate / Student’s Card</h4>
                    <table className="mt-3 w-full border-collapse text-left text-base">
                      <tbody>
                        {lesson.infoExchange.rows.map((r, i) => (
                          <tr key={i} className="border-t border-slate-200">
                            <td className="py-2.5 pr-3 font-semibold text-slate-700">{r.field}</td>
                            <td className="py-2.5 font-bold text-[#162C53]">
                              {r.studentKnows ? (
                                r.teacherValue
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => speakText(r.studentQuestionHint)}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1 text-sm font-bold text-orange-800 hover:bg-orange-100"
                                >
                                  <HelpCircle className="h-4 w-4" /> ? (Đặt câu hỏi — Bấm nghe gợi ý)
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Universal Speaking Questions & Audio Recording Deck */}
          {!isPictureStoryLesson && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-[#162C53]">Câu hỏi luyện nói & Ghi âm bài trả lời</h3>
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-[15px] leading-relaxed text-slate-700">
                <strong className="font-bold text-[#162C53]">Hướng dẫn luyện nói:</strong>{' '}
                Hãy nói tự nhiên, sử dụng từ vựng phù hợp, diễn đạt ý rõ ràng, phát âm dễ hiểu và tích cực tương tác trong hội thoại. Sau mỗi lượt luyện tập, xem nhận xét để cải thiện kỹ năng Speaking.
              </div>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {lesson.questions.map((q, idx) => (
                  <div key={q.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-lg font-bold text-[#162C53]">
                        Q{idx + 1}. {q.prompt}
                      </p>
                      <button
                        type="button"
                        onClick={() => speakText(q.prompt)}
                        className="shrink-0 rounded-lg bg-teal-50 p-2 text-teal-800 hover:bg-teal-100"
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>

                    {q.whPrompts && q.whPrompts.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-sm font-semibold text-slate-600">Mở rộng ý:</span>
                        {q.whPrompts.map((wh) => (
                          <span key={wh} className="rounded bg-amber-50 px-2 py-0.5 text-sm font-semibold text-amber-900">
                            {wh}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="text-sm text-slate-600">
                      <strong>Mẫu câu:</strong> {q.sentencePattern}
                    </p>

                    <button
                      type="button"
                      onClick={() => setRevealedAnswers((p) => ({ ...p, [q.id]: !p[q.id] }))}
                      className="text-sm font-semibold text-teal-800 hover:underline"
                    >
                      {revealedAnswers[q.id] ? 'Ẩn câu trả lời tham khảo' : 'Xem gợi ý & câu trả lời tham khảo'}
                    </button>

                    {revealedAnswers[q.id] && (
                      <div className="rounded-lg bg-emerald-50 p-3 text-base text-emerald-950">
                        <p className="text-sm text-emerald-800">Gợi ý: {q.hint}</p>
                        <p className="mt-1 font-medium">{q.modelAnswer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <SpeakingRecorder
                lessonId={lesson.id}
                lessonTitle={lesson.title}
                promptText={lesson.questions[0]?.prompt || lesson.title}
                modelAnswer={lesson.questions[0]?.modelAnswer}
                studentName={studentName}
              />
            </div>
          )}
        </div>
      )}

      {/* STAGE 6: RECAP */}
      {stage === 'recap' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-2xl font-bold text-[#162C53]">Ôn tập mẫu câu trọng tâm</h2>
            <div className="space-y-2.5">
              {lesson.sentencePatterns.map((pat, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg bg-slate-50 p-3.5">
                  <span className="text-base font-semibold text-[#162C53]">{pat}</span>
                  <button
                    type="button"
                    onClick={() => speakText(pat.replace(/\[|\]/g, ''))}
                    className="rounded-lg bg-white p-2 text-teal-700 border border-slate-200"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-2xl font-bold text-[#162C53]">Hoạt động củng cố cuối bài</h2>
            <ul className="space-y-2.5 text-base text-slate-700">
              {lesson.recapTasks.map((t, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Star className="mt-1 h-5 w-5 shrink-0 fill-amber-400 text-amber-500" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setStage('exit-ticket')}
              className="w-full rounded-lg bg-orange-600 py-3 text-base font-bold text-white hover:bg-orange-700"
            >
              Mở Bước 7: Exit Ticket Game →
            </button>
          </div>
        </div>
      )}

      {/* STAGE 7: EXIT TICKET GAME */}
      {stage === 'exit-ticket' && <ExitTicketGame lesson={lesson} />}

      {/* STAGE 8: ASSESSMENT */}
      {stage === 'assessment' && (
        <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-2xl font-bold text-[#162C53]">Đánh giá năng lực Speaking (Luyện tập nội bộ)</h2>
            <p className="mt-1 text-base text-slate-600">
              Thang đánh giá luyện tập 6 tiêu chí dành cho giáo viên (phân biệt rõ với thang chấm khiên Cambridge chính thức; không tự quy đổi điểm sang số khiên).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {(
              [
                ['vocabulary', 'Vocabulary (Từ vựng)'],
                ['grammar', 'Grammar (Ngữ pháp)'],
                ['pronunciation', 'Pronunciation (Phát âm)'],
                ['fluency', 'Fluency (Độ trôi chảy)'],
                ['interaction', 'Interaction (Tương tác)'],
                ['taskCompletion', 'Task Completion (Hoàn thành nhiệm vụ)'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <p className="mb-2 text-base font-bold text-[#162C53]">{label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {RUBRIC_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setRubric((prev) => ({ ...prev, [key]: lvl as RubricRating }))}
                      className={`rounded-md px-2.5 py-1 text-sm font-semibold ${
                        rubric[key] === lvl
                          ? 'bg-[#162C53] text-white'
                          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {lvl} ({RUBRIC_VI_MAP[lvl]})
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-base font-bold text-[#162C53]">Nhận xét giáo viên</label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ghi nhận điểm mạnh và điểm cần luyện thêm..."
                className="w-full rounded-lg border border-slate-300 p-3 text-base"
              />
            </div>
            <div>
              <label className="mb-1 block text-base font-bold text-[#162C53]">Nhiệm vụ luyện tập tiếp theo</label>
              <textarea
                rows={3}
                value={followUp}
                onChange={(e) => setFollowUp(e.target.value)}
                className="w-full rounded-lg border border-slate-300 p-3 text-base"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleSaveAssessment()}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-base font-bold text-white hover:bg-emerald-800"
            >
              <Save className="h-5 w-5" /> Lưu kết quả đánh giá
            </button>
            {savedAsmMsg && <span className="text-base font-semibold text-emerald-800">{savedAsmMsg}</span>}
          </div>
        </div>
      )}
    </div>
  );
};
