import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Box,
  CheckCircle2,
  Eye,
  Headphones,
  Heart,
  Mic,
  PenTool,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { CurriculumUnit } from '../types';
import { useGrade } from '../context/GradeContext';
import { speakText } from '../engines/SpeakingEngine';
import { ObjectIcon } from '../engines/IllustrationEngine';
import { SpeakingRecorder } from './SpeakingRecorder';

interface CurriculumWorkspaceProps {
  unit: CurriculumUnit;
  onBack: () => void;
  onOpenVirtualWorld: (envId?: string) => void;
  ttsAccent: 'en-GB' | 'en-US';
  ttsRate: number;
}

type WorkspaceTab = 'vocab' | 'language' | 'listening' | 'speaking' | 'reading' | 'writing';

export const CurriculumWorkspace: React.FC<CurriculumWorkspaceProps> = ({
  unit,
  onBack,
  onOpenVirtualWorld,
  ttsAccent,
  ttsRate,
}) => {
  const { progress, markLessonVisited, toggleLessonCompleted, toggleLessonFavorite } = useGrade();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('vocab');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [checkedQuiz, setCheckedQuiz] = useState<Record<string, boolean>>({});
  const [rewriteInputs, setRewriteInputs] = useState<Record<string, string>>({});
  const [rewriteChecked, setRewriteChecked] = useState<Record<string, boolean>>({});
  const [writingDraft, setWritingDraft] = useState('');
  const [showModelWriting, setShowModelWriting] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const isCompleted = progress.completedLessonIds.includes(unit.id);
  const isFavorite = progress.favoriteLessonIds.includes(unit.id);

  useEffect(() => {
    markLessonVisited(unit.id, `${unit.title} – ${unit.titleVi}`, unit.id);
    setActiveTab('vocab');
    setSelectedAnswers({});
    setCheckedQuiz({});
    setRewriteInputs({});
    setRewriteChecked({});
    setWritingDraft('');
    setShowModelWriting(false);
    setShowTranscript(false);
  }, [unit.id, unit.title, unit.titleVi, markLessonVisited]);

  const tabs: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode }> = [
    { id: 'vocab', label: 'Từ vựng', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'language', label: 'Phát âm & Ngữ pháp', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'listening', label: 'Listening', icon: <Headphones className="w-4 h-4" /> },
    { id: 'speaking', label: 'Speaking', icon: <Mic className="w-4 h-4" /> },
    { id: 'reading', label: 'Reading', icon: <Eye className="w-4 h-4" /> },
    { id: 'writing', label: 'Writing & Viết lại câu', icon: <PenTool className="w-4 h-4" /> },
  ];

  const normalizeSentence = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/[.,!?’']/g, '')
      .replace(/\s+/g, ' ');

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại danh sách bài học
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {unit.virtualWorldEnvId && (
            <button
              type="button"
              onClick={() => onOpenVirtualWorld(unit.virtualWorldEnvId)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm whitespace-nowrap"
            >
              <Box className="w-4 h-4" />
              Thực hành mô phỏng 2D/3D
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleLessonFavorite(unit.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-semibold text-sm whitespace-nowrap ${
              isFavorite
                ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            {isFavorite ? 'Đã lưu' : 'Yêu thích'}
          </button>

          <button
            type="button"
            onClick={() => toggleLessonCompleted(unit.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap ${
              isCompleted
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-indigo-700 hover:bg-indigo-800 text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isCompleted ? 'Đã hoàn thành bài học' : 'Đánh dấu hoàn thành'}
          </button>
        </div>
      </div>

      {/* Unit Hero Banner */}
      <section className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative aspect-video lg:aspect-auto">
          <img src={unit.heroImage} alt={unit.title} className="w-full h-full object-cover" />
        </div>
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
              {unit.code} · Lớp {unit.gradeNumber} · CEFR {unit.cefrTarget} · {unit.durationMinutes} phút
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {unit.title}
            </h1>
            <p className="mt-1 text-lg font-medium text-slate-600 dark:text-slate-300">{unit.titleVi}</p>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{unit.textbookAlignment}</p>

            <ul className="mt-4 space-y-1.5 text-[15px] text-slate-700 dark:text-slate-300">
              {unit.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Skill Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-colors ${
                active
                  ? 'bg-indigo-700 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: VOCABULARY */}
      {activeTab === 'vocab' && (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {unit.vocabulary.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center shrink-0">
                  <ObjectIcon objectKey={item.objectKey} size={46} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.word}</h3>
                    <button
                      type="button"
                      onClick={() => speakText(item.word, { lang: ttsAccent, rate: ttsRate })}
                      className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
                      title="Nghe phát âm"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm font-mono text-indigo-600 dark:text-indigo-400">{item.phonetic}</p>
                  <p className="mt-1 text-[15px] font-semibold text-slate-700 dark:text-slate-200">{item.meaningVi}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <p className="text-sm text-slate-600 dark:text-slate-300 italic">“{item.example}”</p>
                <button
                  type="button"
                  onClick={() => speakText(item.example, { lang: ttsAccent, rate: ttsRate })}
                  className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                >
                  Đọc câu
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TAB 2: PRONUNCIATION & GRAMMAR */}
      {activeTab === 'language' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Phát âm: {unit.pronunciation.focus}
            </h2>
            <p className="text-[16px] text-slate-700 dark:text-slate-300 leading-relaxed">
              {unit.pronunciation.ruleVi}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              {unit.pronunciation.practiceWords.map((pw) => (
                <button
                  key={pw.word}
                  type="button"
                  onClick={() => speakText(pw.word, { lang: ttsAccent, rate: Math.max(0.75, ttsRate - 0.1) })}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-indigo-400 text-left transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">{pw.word}</span>
                    <Volume2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400 mt-1">{pw.phonetic}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Trọng tâm: {pw.highlight}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            {unit.grammar.map((g, idx) => (
              <div key={idx} className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Ngữ pháp: {g.title}</h2>
                <div className="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100 font-mono text-sm font-semibold">
                  {g.formula}
                </div>
                <p className="text-[16px] text-slate-700 dark:text-slate-300 leading-relaxed">{g.explanationVi}</p>
                <div className="space-y-1.5">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Ví dụ chuẩn:</p>
                  {g.examples.map((ex, i) => (
                    <p key={i} className="text-[15px] text-slate-700 dark:text-slate-300 pl-3 border-l-2 border-indigo-400">
                      {ex}
                    </p>
                  ))}
                </div>
                {g.commonMistake && (
                  <p className="text-sm text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-3 rounded-xl">
                    Lưu ý tránh lỗi sai: {g.commonMistake}
                  </p>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TAB 3: LISTENING */}
      {activeTab === 'listening' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{unit.listening.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Nghe đoạn hội thoại/bài nói mẫu rồi chọn đáp án đúng bên dưới.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakText(unit.listening.script, { lang: ttsAccent, rate: ttsRate })}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-sm"
              >
                <Volume2 className="w-4 h-4" />
                Phát bài nghe
              </button>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm"
              >
                {showTranscript ? 'Ẩn lời thoại' : 'Xem lời thoại'}
              </button>
            </div>
          </div>

          {showTranscript && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-[16px] leading-relaxed text-slate-800 dark:text-slate-200">
              {unit.listening.script}
            </div>
          )}

          {unit.listening.questions.map((q) => {
            const chosen = selectedAnswers[q.id];
            const isChecked = checkedQuiz[q.id];
            const correct = chosen === q.answer;
            return (
              <div key={q.id} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[17px] font-bold text-slate-900 dark:text-white">{q.prompt}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options?.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`p-4 rounded-xl border text-left text-[15px] font-medium transition-colors ${
                        chosen === opt
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={!chosen}
                    onClick={() => setCheckedQuiz((prev) => ({ ...prev, [q.id]: true }))}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-semibold text-sm"
                  >
                    Kiểm tra đáp án
                  </button>
                  {isChecked && (
                    <p className={`text-sm font-semibold ${correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {correct ? 'Chính xác! ' : `Chưa đúng (Đáp án: ${q.answer}). `}
                      {q.explanationVi}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 4: SPEAKING */}
      {activeTab === 'speaking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-4">
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Tình huống giao tiếp & Đóng vai</h2>
              <p className="text-[16px] text-slate-700 dark:text-slate-300">{unit.speaking.scenario}</p>
              <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-400">
                Vai 1: {unit.speaking.roleplayRoles[0]} · Vai 2: {unit.speaking.roleplayRoles[1]}
              </p>
            </section>

            {unit.speaking.prompts.map((sp, i) => (
              <div
                key={sp.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[17px] font-bold text-slate-900 dark:text-white">
                    Câu hỏi {i + 1}: {sp.prompt}
                  </h3>
                  <button
                    type="button"
                    onClick={() => speakText(sp.prompt, { lang: ttsAccent, rate: ttsRate })}
                    className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">Gợi ý: {sp.hint}</p>
                <p className="text-sm font-mono bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg text-slate-800 dark:text-slate-200">
                  Mẫu câu: {sp.sentencePattern}
                </p>
                <div className="pt-1 flex items-center justify-between gap-2">
                  <p className="text-sm text-emerald-700 dark:text-emerald-400">
                    Đáp án tham khảo: {sp.modelAnswer}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakText(sp.modelAnswer, { lang: ttsAccent, rate: ttsRate })}
                    className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    Nghe mẫu
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-6">
            <SpeakingRecorder
              lessonId={unit.id}
              lessonTitle={`${unit.code} – ${unit.title}`}
              promptText={unit.speaking.prompts[0]?.prompt || unit.title}
              modelAnswer={unit.speaking.prompts[0]?.modelAnswer}
              accent={ttsAccent}
              rate={ttsRate}
            />
          </div>
        </div>
      )}

      {/* TAB 5: READING */}
      {activeTab === 'reading' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{unit.reading.title}</h2>
            <button
              type="button"
              onClick={() => speakText(unit.reading.passage, { lang: ttsAccent, rate: ttsRate })}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold"
            >
              <Volume2 className="w-4 h-4" />
              Nghe đọc bài
            </button>
          </div>
          <p className="text-[17px] leading-8 text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-xl">
            {unit.reading.passage}
          </p>

          {unit.reading.questions.map((q) => {
            const chosen = selectedAnswers[q.id];
            const isChecked = checkedQuiz[q.id];
            const correct = chosen === q.answer;
            return (
              <div key={q.id} className="space-y-3 pt-2">
                <p className="text-[17px] font-bold text-slate-900 dark:text-white">{q.prompt}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options?.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      className={`p-4 rounded-xl border text-left text-[15px] font-medium ${
                        chosen === opt
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-950 dark:text-indigo-100'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={!chosen}
                    onClick={() => setCheckedQuiz((prev) => ({ ...prev, [q.id]: true }))}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-semibold text-sm"
                  >
                    Kiểm tra đáp án
                  </button>
                  {isChecked && (
                    <p className={`text-sm font-semibold ${correct ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {correct ? 'Chính xác! ' : `Đáp án đúng: ${q.answer}. `}
                      {q.explanationVi}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 6: WRITING & SENTENCE TRANSFORMATION */}
      {activeTab === 'writing' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Viết lại câu (Sentence Transformation)</h2>
            {unit.writing.sentenceTransformations.map((st) => {
              const val = rewriteInputs[st.id] || '';
              const checked = rewriteChecked[st.id];
              const isMatch = normalizeSentence(val) === normalizeSentence(st.answer);
              return (
                <div key={st.id} className="space-y-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70">
                  <p className="text-[16px] font-semibold text-slate-900 dark:text-white">Câu gốc: {st.original}</p>
                  <p className="text-sm font-medium text-indigo-700 dark:text-indigo-400">Gợi ý mở đầu: {st.cue}</p>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => setRewriteInputs((prev) => ({ ...prev, [st.id]: e.target.value }))}
                    placeholder="Nhập câu viết lại của em..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setRewriteChecked((prev) => ({ ...prev, [st.id]: true }))}
                    className="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold text-sm"
                  >
                    Kiểm tra câu viết lại
                  </button>
                  {checked && (
                    <div className={`text-sm font-medium ${isMatch ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-300'}`}>
                      <p>{isMatch ? 'Tuyệt vời! Câu viết lại hoàn toàn chính xác.' : `Đáp án chuẩn: ${st.answer}`}</p>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">{st.explanationVi}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </section>

          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Luyện viết đoạn văn / bài luận</h2>
            <p className="text-[16px] text-slate-700 dark:text-slate-300">{unit.writing.taskPrompt}</p>
            <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
              {unit.writing.outlineHints.map((h, i) => (
                <li key={i}>• {h}</li>
              ))}
            </ul>
            <textarea
              rows={6}
              value={writingDraft}
              onChange={(e) => setWritingDraft(e.target.value)}
              placeholder="Viết đoạn văn tiếng Anh của em tại đây..."
              className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                Số từ: {writingDraft.trim() ? writingDraft.trim().split(/\s+/).length : 0} từ
              </span>
              <button
                type="button"
                onClick={() => setShowModelWriting((v) => !v)}
                className="px-4 py-2 rounded-xl border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 font-semibold text-sm"
              >
                {showModelWriting ? 'Ẩn bài mẫu' : 'Xem bài mẫu tham khảo'}
              </button>
            </div>
            {showModelWriting && (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[15px] leading-relaxed text-emerald-950 dark:text-emerald-100">
                {unit.writing.modelParagraph}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
