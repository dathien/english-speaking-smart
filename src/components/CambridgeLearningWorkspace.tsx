import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Box,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  Headphones,
  Heart,
  Layers,
  Mic,
  Pause,
  PenTool,
  RotateCcw,
  Sparkles,
  Upload,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type { CambridgeSkillTab, CambridgeThematicUnit, UserRole } from '../types';
import { useCambridge } from '../context/CambridgeContext';
import { LEVEL_META } from '../data/assets';
import { isTTSSupported, speakText, stopSpeaking } from '../engines/SpeakingEngine';
import { SpeakingRecorder } from './SpeakingRecorder';

interface CambridgeLearningWorkspaceProps {
  unit: CambridgeThematicUnit;
  role: UserRole;
  initialTab?: CambridgeSkillTab;
  onBack: () => void;
  onOpenVirtualWorld: (envId?: string) => void;
  ttsAccent: 'en-GB' | 'en-US';
  ttsRate: number;
}

type InnerTab = 'vocabulary' | 'pronunciation' | 'grammar' | 'use-of-english' | 'listening' | 'speaking' | 'reading' | 'writing';

function mapSkillToTab(skill?: CambridgeSkillTab, hasUoE?: boolean): InnerTab {
  if (skill === 'listening') return 'listening';
  if (skill === 'speaking') return 'speaking';
  if (skill === 'reading') return 'reading';
  if (skill === 'writing') return 'writing';
  if (skill === 'grammar') return 'grammar';
  if (skill === 'pronunciation') return 'pronunciation';
  if (skill === 'use-of-english' && hasUoE) return 'use-of-english';
  return 'vocabulary';
}

export const CambridgeLearningWorkspace: React.FC<CambridgeLearningWorkspaceProps> = ({
  unit,
  role,
  initialTab,
  onBack,
  onOpenVirtualWorld,
  ttsAccent,
  ttsRate,
}) => {
  const { progress, markLessonVisited, toggleLessonCompleted, toggleLessonFavorite } = useCambridge();
  const levelMeta = LEVEL_META[unit.cambridgeLevel];

  const [activeTab, setActiveTab] = useState<InnerTab>(() =>
    mapSkillToTab(initialTab, Boolean(unit.useOfEnglish)),
  );
  const [accent, setAccent] = useState<'en-GB' | 'en-US'>(ttsAccent);
  const [rate, setRate] = useState<number>(ttsRate);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [teacherAudioUrl, setTeacherAudioUrl] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);

  // Interactive Question States
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedQuiz, setCheckedQuiz] = useState<Record<string, boolean>>({});
  const [rewriteInputs, setRewriteInputs] = useState<Record<string, string>>({});
  const [rewriteChecked, setRewriteChecked] = useState<Record<string, boolean>>({});

  // Writing Studio States (direct editor, word count, teacher comment, error highlight, before/after comparison)
  const [writingDraft, setWritingDraft] = useState('');
  const [beforeDraftSnapshot, setBeforeDraftSnapshot] = useState('');
  const [teacherComment, setTeacherComment] = useState('');
  const [markedErrors, setMarkedErrors] = useState<string[]>([]);
  const [newErrorNote, setNewErrorNote] = useState('');
  const [showModelWriting, setShowModelWriting] = useState(false);
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);

  // Inline Reading Editor for Teacher
  const [editingReading, setEditingReading] = useState(false);
  const [customReadingPassage, setCustomReadingPassage] = useState(unit.reading.passage);

  const isCompleted = progress.completedLessonIds.includes(unit.id);
  const isFavorite = progress.favoriteLessonIds.includes(unit.id);
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

  useEffect(() => {
    markLessonVisited(unit.id, `${unit.title} — ${unit.titleVi} (${levelMeta.shortName})`, unit.cambridgeLevel);
    setActiveTab(mapSkillToTab(initialTab, Boolean(unit.useOfEnglish)));
    setSelectedAnswers({});
    setCheckedQuiz({});
    setRewriteInputs({});
    setRewriteChecked({});
    setWritingDraft('');
    setBeforeDraftSnapshot('');
    setTeacherComment('');
    setMarkedErrors([]);
    setShowModelWriting(false);
    setShowBeforeAfter(false);
    setShowTranscript(false);
    setTeacherAudioUrl(null);
    setCustomReadingPassage(unit.reading.passage);
    setEditingReading(false);
    return () => stopSpeaking();
  }, [unit.id, unit.title, unit.titleVi, unit.cambridgeLevel, unit.reading.passage, unit.useOfEnglish, initialTab, levelMeta.shortName, markLessonVisited]);

  const wordCount = writingDraft
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const playAudio = (text: string) => {
    setIsSpeakingAudio(true);
    speakText(text, {
      accent,
      rate,
      onEnd: () => setIsSpeakingAudio(false),
      onError: () => setIsSpeakingAudio(false),
    });
  };

  const pauseOrStopAudio = () => {
    stopSpeaking();
    setIsSpeakingAudio(false);
  };

  const handleTeacherAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setTeacherAudioUrl(url);
  };

  const exportWritingTxt = () => {
    const content = [
      `ENGLISH SMART – CAMBRIDGE ${levelMeta.fullName.toUpperCase()}`,
      `Topic: ${unit.title} (${unit.titleVi})`,
      `Task: ${unit.writing.examPart}`,
      `Word count: ${wordCount}`,
      '',
      '--- STUDENT DRAFT ---',
      writingDraft || '(Trống)',
      beforeDraftSnapshot ? `\n--- FIRST VERSION (BEFORE EDIT) ---\n${beforeDraftSnapshot}` : '',
      teacherComment ? `\n--- TEACHER COMMENT ---\n${teacherComment}` : '',
      markedErrors.length ? `\n--- MARKED NOTES ---\n- ${markedErrors.join('\n- ')}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${unit.code.toLowerCase()}-writing.txt`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const tabs: Array<{ id: InnerTab; label: string; icon: React.ReactNode }> = [
    { id: 'vocabulary', label: 'Vocabulary', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'pronunciation', label: 'Pronunciation', icon: <Volume2 className="w-4 h-4" /> },
    { id: 'grammar', label: 'Grammar', icon: <Sparkles className="w-4 h-4" /> },
    ...(unit.useOfEnglish
      ? [{ id: 'use-of-english' as const, label: 'Use of English', icon: <Layers className="w-4 h-4" /> }]
      : []),
    { id: 'listening', label: 'Listening', icon: <Headphones className="w-4 h-4" /> },
    { id: 'speaking', label: 'Speaking', icon: <Mic className="w-4 h-4" /> },
    { id: 'reading', label: 'Reading', icon: <Eye className="w-4 h-4" /> },
    { id: 'writing', label: 'Writing', icon: <PenTool className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-[15px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách {levelMeta.shortName}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleLessonFavorite(unit.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-bold ${
              isFavorite
                ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? 'Đã yêu thích' : 'Yêu thích'}
          </button>

          <button
            type="button"
            onClick={() => toggleLessonCompleted(unit.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold ${
              isCompleted
                ? 'bg-emerald-600 text-white'
                : 'border border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900 hover:bg-emerald-50'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isCompleted ? 'Đã hoàn thành' : 'Đánh dấu hoàn thành'}
          </button>

          {unit.virtualWorldEnvId && (
            <button
              type="button"
              onClick={() => onOpenVirtualWorld(unit.virtualWorldEnvId)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:opacity-90"
            >
              <Box className="h-4 w-4 text-teal-300" /> Thực hành 2D/3D
            </button>
          )}
        </div>
      </div>

      {/* Unit Header Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-slate-100 dark:bg-slate-800">
            <img
              src={unit.heroImage}
              alt={unit.titleVi}
              className="aspect-video lg:h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="lg:col-span-7 p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {unit.code} · {levelMeta.fullName} ({unit.cefrLevel}) · {unit.durationMinutes} phút · Học liệu luyện tập tự biên soạn
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {unit.title} — {unit.titleVi}
              </h1>
              <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {unit.instructions}
              </p>
            </div>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-3">
              {unit.learningObjectives.map((obj, idx) => (
                <li key={idx}>• {obj}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Skill Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[15px] font-bold whitespace-nowrap shrink-0 transition-colors ${
              activeTab === t.id
                ? `${levelMeta.buttonBg} text-white shadow-xs`
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: VOCABULARY */}
      {activeTab === 'vocabulary' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Ngân hàng Từ vựng — {levelMeta.shortName} ({unit.cefrLevel})
            </h2>
            <div className="flex items-center gap-2 text-sm">
              <button
                type="button"
                onClick={() => setAccent(accent === 'en-GB' ? 'en-US' : 'en-GB')}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 font-bold bg-white dark:bg-slate-900"
              >
                Giọng: {accent === 'en-GB' ? 'Anh – Anh (UK)' : 'Anh – Mỹ (US)'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {unit.vocabulary.map((v) => (
              <div
                key={v.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {v.word}{' '}
                      {v.partOfSpeech && (
                        <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                          ({v.partOfSpeech})
                        </span>
                      )}
                    </p>
                    <p className="text-sm font-mono text-slate-500 dark:text-slate-400">
                      {v.phonetic} · <span className="font-sans font-semibold text-slate-800 dark:text-slate-200">{v.meaningVi}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playAudio(`${v.word}. ${v.example}`)}
                    className="rounded-xl bg-indigo-50 dark:bg-indigo-950/60 p-2.5 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
                    title="Nghe phát âm"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>
                <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
                  Ví dụ: <em>{v.example}</em>
                </p>
                {v.collocations && v.collocations.length > 0 && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    <strong>Collocation:</strong> {v.collocations.join(', ')}
                  </p>
                )}
                {v.wordFamily && v.wordFamily.length > 0 && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    <strong>Word Family:</strong> {v.wordFamily.join(' · ')}
                  </p>
                )}
                {v.phrasalVerbOrIdiom && (
                  <p className="text-sm text-teal-700 dark:text-teal-400 font-semibold">
                    <strong>Phrasal Verb / Idiom:</strong> {v.phrasalVerbOrIdiom}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: PRONUNCIATION */}
      {activeTab === 'pronunciation' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Trọng tâm phát âm · {unit.pronunciation.category}
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {unit.pronunciation.focus}
            </h2>
            <p className="mt-2 text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {unit.pronunciation.ruleVi}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {unit.pronunciation.practiceWords.map((pw, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => playAudio(pw.word)}
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-4 text-left hover:border-indigo-400"
              >
                <div>
                  <p className="text-base font-extrabold text-slate-900 dark:text-white">{pw.word}</p>
                  <p className="text-sm font-mono text-slate-500 dark:text-slate-400">{pw.phonetic}</p>
                </div>
                <Volume2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              </button>
            ))}
          </div>

          <SpeakingRecorder
            lessonId={`${unit.id}-pron`}
            lessonTitle={`${unit.title} – Pronunciation`}
            promptText={`Nghe mẫu và đọc to rõ ràng các từ trọng tâm: ${unit.pronunciation.practiceWords.map((p) => p.word).join(', ')}`}
            modelAnswer={unit.vocabulary[0]?.example || unit.pronunciation.focus}
            accent={accent}
            rate={rate}
          />
        </section>
      )}

      {/* TAB 3: GRAMMAR */}
      {activeTab === 'grammar' && (
        <section className="space-y-5">
          {unit.grammar.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3"
            >
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{g.title}</h2>
              <p className="rounded-xl bg-slate-100 dark:bg-slate-800 px-4 py-3 font-mono text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                {g.formula}
              </p>
              <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">{g.explanationVi}</p>
              <div className="space-y-1.5 pt-1">
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Ví dụ minh họa:</p>
                {g.examples.map((ex, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 px-3 py-2">
                    <p className="text-[15px] text-slate-800 dark:text-slate-100">{ex}</p>
                    <button
                      type="button"
                      onClick={() => playAudio(ex)}
                      className="text-indigo-600 dark:text-indigo-400 p-1"
                      title="Nghe câu ví dụ"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              {g.commonMistake && (
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-xl p-3">
                  Phân tích lỗi sai thường gặp: {g.commonMistake}
                </p>
              )}
            </div>
          ))}

          {/* Sentence Transformation Practice */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Thực hành Sentence Transformation / Error Correction
            </h3>
            {unit.writing.sentenceTransformations.map((st) => {
              const userVal = rewriteInputs[st.id] || '';
              const checked = rewriteChecked[st.id];
              const isRight =
                userVal.trim().toLowerCase().replace(/[.?!]+$/, '') ===
                st.answer.trim().toLowerCase().replace(/[.?!]+$/, '');
              return (
                <div key={st.id} className="space-y-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4">
                  <p className="text-[15px] font-bold text-slate-900 dark:text-white">{st.original}</p>
                  <p className="text-sm text-indigo-700 dark:text-indigo-300 font-semibold">{st.cue}</p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={userVal}
                      onChange={(e) => setRewriteInputs({ ...rewriteInputs, [st.id]: e.target.value })}
                      placeholder="Nhập câu trả lời của bạn..."
                      className="flex-1 min-w-[240px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-[15px]"
                    />
                    <button
                      type="button"
                      onClick={() => setRewriteChecked({ ...rewriteChecked, [st.id]: true })}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
                    >
                      Kiểm tra
                    </button>
                  </div>
                  {checked && (
                    <div
                      className={`rounded-xl p-3 text-sm font-medium ${
                        isRight
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                      }`}
                    >
                      <p className="font-bold">
                        {isRight ? 'Chính xác!' : `Đáp án gợi ý: ${st.answer}`}
                      </p>
                      <p className="mt-1">{st.explanationVi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: USE OF ENGLISH (FCE & CAE) */}
      {activeTab === 'use-of-english' && unit.useOfEnglish && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {levelMeta.fullName} · Reading & Use of English (Học liệu luyện tập mô phỏng)
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              {unit.useOfEnglish.taskLabel}
            </h2>
            <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-300">{unit.useOfEnglish.instructions}</p>
          </div>

          <div className="space-y-4">
            {unit.useOfEnglish.questions.map((q) => {
              const chosen = selectedAnswers[q.id] || '';
              const checked = checkedQuiz[q.id];
              const isCorrect =
                chosen.trim().toLowerCase() === q.answer.trim().toLowerCase();
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{q.examPart}</p>
                  <p className="text-[16px] font-bold text-slate-900 dark:text-white">{q.prompt}</p>
                  {q.options ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: opt })}
                          className={`rounded-xl border px-4 py-2.5 text-left text-[15px] font-semibold transition-colors ${
                            chosen === opt
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={chosen}
                      onChange={(e) => setSelectedAnswers({ ...selectedAnswers, [q.id]: e.target.value })}
                      placeholder="Nhập cụm từ biến đổi..."
                      className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-[15px]"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setCheckedQuiz({ ...checkedQuiz, [q.id]: true })}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    Kiểm tra đáp án
                  </button>
                  {checked && (
                    <div
                      className={`rounded-xl p-3 text-sm ${
                        isCorrect
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                      }`}
                    >
                      <p className="font-bold">
                        {isCorrect ? 'Chính xác!' : `Đáp án chuẩn: ${q.answer}`}
                      </p>
                      <p className="mt-1">{q.explanationVi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 5: LISTENING */}
      {activeTab === 'listening' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                {unit.listening.examPart} · {unit.listening.taskType}
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {unit.listening.title}
              </h2>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800">
              <Upload className="h-4 w-4 text-indigo-600" /> Giáo viên tải tệp âm thanh
              <input type="file" accept="audio/*" onChange={handleTeacherAudioUpload} className="hidden" />
            </label>
          </div>

          {!isOnline && (
            <div className="flex items-center gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-3 text-sm text-amber-900 dark:text-amber-200">
              <WifiOff className="h-4 w-4 shrink-0" />
              <span>
                Đang ngoại tuyến: Nếu giọng đọc thiết bị không khả dụng offline, giáo viên có thể tải tệp âm thanh cục bộ (.mp3/.wav) ngay phía trên để phát ổn định.
              </span>
            </div>
          )}

          {/* Audio Player Controls */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-3">
            {teacherAudioUrl ? (
              <div className="space-y-2">
                <p className="text-xs font-bold text-teal-700 dark:text-teal-400">Đang dùng âm thanh cục bộ do giáo viên tải lên:</p>
                <audio controls src={teacherAudioUrl} className="w-full" />
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => (isSpeakingAudio ? pauseOrStopAudio() : playAudio(unit.listening.script))}
                  disabled={!isTTSSupported()}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {isSpeakingAudio ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  {isSpeakingAudio ? 'Tạm dừng' : 'Phát bài nghe'}
                </button>
                <button
                  type="button"
                  onClick={() => playAudio(unit.listening.script)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm font-bold"
                >
                  <RotateCcw className="h-4 w-4" /> Phát lại
                </button>
                <select
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-bold"
                >
                  <option value={0.75}>Tốc độ 0.75x (Chậm)</option>
                  <option value={0.95}>Tốc độ 0.95x (Chuẩn)</option>
                  <option value={1.15}>Tốc độ 1.15x (Nhanh)</option>
                </select>
                <button
                  type="button"
                  onClick={() => setAccent(accent === 'en-GB' ? 'en-US' : 'en-GB')}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-bold"
                >
                  {accent === 'en-GB' ? 'Anh – Anh' : 'Anh – Mỹ'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowTranscript((v) => !v)}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-bold"
                >
                  {showTranscript ? 'Ẩn Transcript' : 'Hiện Transcript'}
                </button>
              </div>
            )}

            {showTranscript && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                <p className="text-xs font-bold uppercase text-slate-400 mb-1">Audio Transcript</p>
                {unit.listening.script}
              </div>
            )}
          </div>

          {/* Listening Comprehension Questions */}
          <div className="space-y-4">
            {unit.listening.questions.map((q) => {
              const chosen = selectedAnswers[q.id];
              const checked = checkedQuiz[q.id];
              const isCorrect = chosen === q.answer;
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <p className="text-[16px] font-bold text-slate-900 dark:text-white">{q.prompt}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(q.options || []).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: opt })}
                        className={`rounded-xl border px-4 py-2.5 text-left text-[15px] font-semibold ${
                          chosen === opt
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckedQuiz({ ...checkedQuiz, [q.id]: true })}
                    className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700"
                  >
                    Hiển thị đáp án & giải thích
                  </button>
                  {checked && (
                    <div
                      className={`rounded-xl p-3 text-sm ${
                        isCorrect
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                      }`}
                    >
                      <p className="font-bold">
                        {isCorrect ? 'Chính xác!' : `Đáp án đúng: ${q.answer}`}
                      </p>
                      <p className="mt-1">{q.explanationVi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 6: SPEAKING */}
      {activeTab === 'speaking' && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {unit.speaking.examPart} · Role Play ({unit.speaking.roleplayRoles.join(' & ')})
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{unit.speaking.scenario}</h2>
            <div className="rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/40 px-4 py-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
              <strong className="font-bold text-[#162C53] dark:text-indigo-200">Hướng dẫn luyện nói:</strong>{' '}
              Hãy nói tự nhiên, sử dụng từ vựng phù hợp, diễn đạt ý rõ ràng, phát âm dễ hiểu và tích cực tương tác trong hội thoại. Sau mỗi lượt luyện tập, xem nhận xét để cải thiện kỹ năng Speaking.
            </div>

            {unit.speaking.prompts.map((sp) => (
              <div key={sp.id} className="space-y-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[16px] font-bold text-slate-900 dark:text-white">{sp.prompt}</p>
                    {sp.vietnameseHint && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">Gợi ý: {sp.vietnameseHint}</p>
                    )}
                    {sp.pattern && (
                      <p className="text-sm font-mono text-indigo-700 dark:text-indigo-300 mt-1">Khung câu: {sp.pattern}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => playAudio(sp.prompt)}
                    className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2 text-indigo-600"
                    title="Nghe câu hỏi giám khảo"
                  >
                    <Volume2 className="h-5 w-5" />
                  </button>
                </div>

                <SpeakingRecorder
                  lessonId={`${unit.id}-${sp.id}`}
                  lessonTitle={`${unit.title} – Speaking`}
                  promptText={sp.prompt}
                  modelAnswer={sp.modelAnswer}
                  accent={accent}
                  rate={rate}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 7: READING */}
      {activeTab === 'reading' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {unit.reading.examPart} · {unit.reading.taskType} · CEFR {unit.cefrLevel}
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{unit.reading.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playAudio(customReadingPassage)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm font-bold"
              >
                <Volume2 className="h-4 w-4 text-indigo-600" /> Nghe bài đọc
              </button>
              {role === 'teacher' && (
                <button
                  type="button"
                  onClick={() => setEditingReading((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 px-3.5 py-2 text-sm font-bold text-indigo-800 dark:text-indigo-200"
                >
                  <Edit3 className="h-4 w-4" /> {editingReading ? 'Lưu đoạn đọc' : 'Giáo viên chỉnh sửa'}
                </button>
              )}
            </div>
          </div>

          {editingReading ? (
            <textarea
              rows={6}
              value={customReadingPassage}
              onChange={(e) => setCustomReadingPassage(e.target.value)}
              className="w-full rounded-xl border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-950 p-4 text-[16px] leading-relaxed"
            />
          ) : (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-5 text-[16px] leading-[1.75] text-slate-800 dark:text-slate-100">
              {customReadingPassage}
            </div>
          )}

          <div className="space-y-4">
            {unit.reading.questions.map((q) => {
              const chosen = selectedAnswers[q.id];
              const checked = checkedQuiz[q.id];
              const isCorrect = chosen === q.answer;
              return (
                <div key={q.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                  <p className="text-[16px] font-bold text-slate-900 dark:text-white">{q.prompt}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(q.options || []).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedAnswers({ ...selectedAnswers, [q.id]: opt })}
                        className={`rounded-xl border px-4 py-2.5 text-left text-[15px] font-semibold ${
                          chosen === opt
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCheckedQuiz({ ...checkedQuiz, [q.id]: true })}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700"
                  >
                    Kiểm tra & xem giải thích
                  </button>
                  {checked && (
                    <div
                      className={`rounded-xl p-3 text-sm ${
                        isCorrect
                          ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                      }`}
                    >
                      <p className="font-bold">{isCorrect ? 'Chính xác!' : `Đáp án đúng: ${q.answer}`}</p>
                      <p className="mt-1">{q.explanationVi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 8: WRITING STUDIO */}
      {activeTab === 'writing' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {unit.writing.examPart} · Thể loại: {unit.writing.writingGenre} · Mục tiêu {unit.writing.wordTarget.min}–{unit.writing.wordTarget.max} từ
              </p>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {unit.writing.taskPrompt}
              </h2>
            </div>
            <button
              type="button"
              onClick={exportWritingTxt}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4 text-indigo-600" /> Xuất bài làm (.txt)
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Writing Editor */}
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                  Bộ đếm từ: <strong className="text-indigo-600 dark:text-indigo-400">{wordCount}</strong> / {unit.writing.wordTarget.min}–{unit.writing.wordTarget.max} từ
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBeforeDraftSnapshot(writingDraft);
                      setShowBeforeAfter(true);
                    }}
                    disabled={!writingDraft.trim()}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-bold disabled:opacity-40"
                  >
                    Lưu bản trước khi sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModelWriting((v) => !v)}
                    className="rounded-lg border border-indigo-300 dark:border-indigo-700 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300"
                  >
                    {showModelWriting ? 'Ẩn bài tham khảo' : 'Xem bài tham khảo'}
                  </button>
                </div>
              </div>

              <textarea
                rows={9}
                value={writingDraft}
                onChange={(e) => setWritingDraft(e.target.value)}
                placeholder="Viết bài làm tiếng Anh của bạn tại đây..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-[16px] leading-relaxed"
              />

              {/* Before / After Revision Comparison */}
              {showBeforeAfter && beforeDraftSnapshot && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-4">
                  <div>
                    <p className="text-xs font-bold uppercase text-slate-500 mb-1">Bản trước khi sửa</p>
                    <p className="text-sm whitespace-pre-wrap text-slate-700 dark:text-slate-300">{beforeDraftSnapshot}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400 mb-1">Bản sau khi chỉnh sửa</p>
                    <p className="text-sm whitespace-pre-wrap text-slate-900 dark:text-white">{writingDraft}</p>
                  </div>
                </div>
              )}

              {/* Teacher Feedback & Error Notes */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Nhận xét giáo viên & Đánh dấu lỗi (Không chấm điểm Cambridge tự động giả lập)
                </p>
                <textarea
                  rows={2}
                  value={teacherComment}
                  onChange={(e) => setTeacherComment(e.target.value)}
                  placeholder="Nhận xét về Content, Communicative Achievement, Organisation, Language..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newErrorNote}
                    onChange={(e) => setNewErrorNote(e.target.value)}
                    placeholder="Ghi chú lỗi cần sửa (VD: Đoạn 2 - chia thì quá khứ)..."
                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newErrorNote.trim()) return;
                      setMarkedErrors([...markedErrors, newErrorNote.trim()]);
                      setNewErrorNote('');
                    }}
                    className="rounded-xl bg-slate-900 dark:bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white"
                  >
                    Đánh dấu lỗi
                  </button>
                </div>
                {markedErrors.length > 0 && (
                  <ul className="space-y-1 text-sm text-rose-700 dark:text-rose-300">
                    {markedErrors.map((err, i) => (
                      <li key={i}>• {err}</li>
                    ))}
                  </ul>
                )}
              </div>

              {showModelWriting && (
                <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/50 dark:bg-teal-950/40 p-4 space-y-2">
                  <p className="text-xs font-bold uppercase text-teal-800 dark:text-teal-300">Bài viết tham khảo (Original Practice Model)</p>
                  <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-100">
                    {unit.writing.modelParagraph}
                  </p>
                </div>
              )}
            </div>

            {/* Outline Hints, Useful Phrases & Rubric Sidebar */}
            <aside className="lg:col-span-4 space-y-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Dàn ý gợi ý</h3>
                <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                  {unit.writing.outlineHints.map((h, i) => (
                    <li key={i}>• {h}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Cấu trúc & cụm từ hỗ trợ</h3>
                <div className="space-y-1.5">
                  {unit.writing.usefulPhrases.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setWritingDraft((prev) => (prev ? `${prev} ${p}` : p))}
                      className="block w-full text-left rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm font-medium hover:border-indigo-400"
                    >
                      + {p}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Tiêu chí Rubric tham khảo</h3>
                <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                  {unit.writing.rubricCriteria.map((r, i) => (
                    <li key={i}>✓ {r}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </section>
      )}
    </div>
  );
};
