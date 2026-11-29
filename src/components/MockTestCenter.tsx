import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Save,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import type { CambridgeLevel, CambridgePart, Lesson, RubricRating, SpeakingAssessment, Student } from '../types';
import { LEVEL_META, RUBRIC_LEVELS, RUBRIC_VI_MAP } from '../data/assets';
import { IllustratedObject, SceneIllustration } from '../engines/IllustrationEngine';
import { speakText } from '../engines/SpeakingEngine';
import { SpeakingRecorder } from './SpeakingRecorder';
import { db } from '../engines/StorageEngine';

interface MockTestCenterProps {
  allLessons: Lesson[];
  initialLevel?: CambridgeLevel;
}

export const MockTestCenter: React.FC<MockTestCenterProps> = ({ allLessons, initialLevel = 'starters' }) => {
  const [level, setLevel] = useState<CambridgeLevel>(initialLevel);
  const [mode, setMode] = useState<'practice' | 'mock-test'>('mock-test');
  const [testStarted, setTestStarted] = useState(false);
  const [currentPart, setCurrentPart] = useState<CambridgePart>(1);
  const [setIndex, setSetIndex] = useState(0);
  const [showExaminerScript, setShowExaminerScript] = useState(true);
  const [flyersStudentOnlyView, setFlyersStudentOnlyView] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [testFinished, setTestFinished] = useState(false);

  // Rubric evaluation after finishing
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [criteria, setCriteria] = useState<SpeakingAssessment['criteria']>({
    vocabulary: 'Good',
    grammar: 'Good',
    pronunciation: 'Good',
    fluency: 'Good',
    interaction: 'Good',
    taskCompletion: 'Good',
  });
  const [teacherComment, setTeacherComment] = useState('');
  const [followUpTask, setFollowUpTask] = useState('');
  const [saveNotice, setSaveNotice] = useState('');

  useEffect(() => {
    void db.students.toArray().then((list) => {
      setStudents(list);
      if (list[0]) setSelectedStudentId(list[0].id);
    });
  }, []);

  // Gentle non-forcing elapsed timer (never cuts off the student mid-sentence)
  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  // Build 4-part authentic exam set for the chosen level & setIndex
  const partLessons = useMemo(() => {
    const byPart: Record<CambridgePart, Lesson | undefined> = { 1: undefined, 2: undefined, 3: undefined, 4: undefined };
    ([1, 2, 3, 4] as CambridgePart[]).forEach((p) => {
      const candidates = allLessons.filter((l) => l.level === level && l.part === p);
      byPart[p] = candidates[setIndex % Math.max(1, candidates.length)];
    });
    return byPart;
  }, [allLessons, level, setIndex]);

  const activeLesson = partLessons[currentPart];
  const meta = LEVEL_META[level];
  const formattedTime = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(elapsedSeconds % 60).padStart(2, '0')}`;

  const startMockTest = () => {
    setTestStarted(true);
    setTestFinished(false);
    setCurrentPart(1);
    setElapsedSeconds(0);
    setTimerActive(true);
    setSaveNotice('');
  };

  const handleSaveResult = async () => {
    const stu = students.find((s) => s.id === selectedStudentId);
    const assessment: SpeakingAssessment = {
      id: `mock-${Date.now()}`,
      studentId: stu?.id || 'local-student',
      studentName: stu?.name || 'Học sinh luyện tập',
      lessonId: activeLesson?.id || `${level}-mock-${setIndex + 1}`,
      lessonTitle: `Thi thử ${meta.fullName} — Bộ đề #${setIndex + 1}`,
      level,
      mode,
      createdAt: Date.now(),
      criteria,
      teacherComment: teacherComment.trim() || 'Học sinh đã hoàn thành đủ 4 phần nói theo đúng trình tự Cambridge.',
      followUpTask: followUpTask.trim() || 'Luyện thêm phản xạ mở rộng câu ở Part 4.',
      durationSeconds: elapsedSeconds,
    };
    await db.assessments.put(assessment);
    if (stu) {
      await db.students.update(stu.id, {
        lessonsCompleted: stu.lessonsCompleted + 1,
        practiceMinutes: stu.practiceMinutes + Math.max(1, Math.round(elapsedSeconds / 60)),
      });
    }
    setSaveNotice('Đã lưu kết quả đánh giá thi thử vào hồ sơ lớp học (IndexedDB)!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#162C53]">Phòng Thi Thử Cambridge Speaking</h1>
          <p className="mt-1 text-base text-slate-600">
            Mô phỏng đầy đủ 4 phần thi nói thực tế bằng tranh và tương tác trực tiếp (không biến tướng thành trắc nghiệm).
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5">
          <button
            type="button"
            onClick={() => setMode('practice')}
            className={`rounded-lg px-4 py-2 text-base font-semibold ${
              mode === 'practice' ? 'bg-teal-600 text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Chế độ Luyện tập (Có gợi ý)
          </button>
          <button
            type="button"
            onClick={() => setMode('mock-test')}
            className={`rounded-lg px-4 py-2 text-base font-semibold ${
              mode === 'mock-test' ? 'bg-[#162C53] text-white' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            Chế độ Thi thử (Đề sạch)
          </button>
        </div>
      </div>

      {/* Setup Cards when not started */}
      {!testStarted ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {(['starters', 'movers', 'flyers'] as CambridgeLevel[]).map((lv) => {
              const info = LEVEL_META[lv];
              const selected = level === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`overflow-hidden rounded-2xl border-2 text-left transition-all bg-white ${
                    selected ? 'border-[#162C53] shadow-md' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="h-36 w-full overflow-hidden bg-slate-100">
                    <img src={info.heroImage} alt={info.fullName} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-4 space-y-2">
                    <p className={`text-sm font-bold uppercase ${info.textAccent}`}>
                      {info.cefr} · Thời lượng chuẩn {info.durationRange}
                    </p>
                    <h2 className="text-xl font-extrabold text-[#162C53]">{info.fullName}</h2>
                    <ul className="space-y-1 text-sm text-slate-600">
                      <li>• Part 1: {info.parts[1].titleVi}</li>
                      <li>• Part 2: {info.parts[2].titleVi}</li>
                      <li>• Part 3: {info.parts[3].titleVi}</li>
                      <li>• Part 4: {info.parts[4].titleVi}</li>
                    </ul>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-base font-bold text-[#162C53]">Chọn bộ đề thi thử (12 bộ chuẩn):</label>
              <select
                value={setIndex}
                onChange={(e) => setSetIndex(Number(e.target.value))}
                className="rounded-xl border border-slate-300 px-4 py-2 text-base font-semibold text-slate-800"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i} value={i}>
                    Bộ đề #{i + 1} — {meta.fullName} (Đủ 4 Parts)
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={startMockTest}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-lg font-bold text-white hover:bg-orange-700"
            >
              <Play className="h-5 w-5" /> Bắt đầu {mode === 'mock-test' ? 'Thi thử' : 'Luyện thi'} {meta.name}
            </button>
          </div>
        </div>
      ) : testFinished ? (
        /* Assessment & Save Result View */
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#162C53]">
                Hoàn thành {meta.fullName} — Bộ đề #{setIndex + 1}
              </h2>
              <p className="text-base text-slate-600">
                Tổng thời gian thực hiện: <strong className="tabular-nums">{formattedTime}</strong> (Tham khảo chuẩn {meta.durationRange})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTestStarted(false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-base font-semibold hover:bg-slate-50"
            >
              <RotateCcw className="h-5 w-5" /> Chọn đề khác
            </button>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-base text-amber-950 flex items-start gap-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-amber-700" />
            <span>
              <strong>Lưu ý học thuật:</strong> Bảng đánh giá 6 tiêu chí dưới đây phục vụ luyện tập tại lớp và theo dõi tiến bộ, <strong>không phải điểm khiên (Shields) chính thức của Cambridge Assessment English</strong>.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-slate-700">Chọn học sinh được đánh giá</label>
              <select
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ['vocabulary', 'Từ vựng (Vocabulary)'],
                ['grammar', 'Ngữ pháp & Mẫu câu (Grammar)'],
                ['pronunciation', 'Phát âm (Pronunciation)'],
                ['fluency', 'Độ trôi chảy (Fluency)'],
                ['interaction', 'Tương tác (Interaction)'],
                ['taskCompletion', 'Hoàn thành nhiệm vụ'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-3.5">
                <p className="text-base font-bold text-[#162C53]">{label}</p>
                <select
                  value={criteria[key]}
                  onChange={(e) => setCriteria({ ...criteria, [key]: e.target.value as RubricRating })}
                  className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base"
                >
                  {RUBRIC_LEVELS.map((r) => (
                    <option key={r} value={r}>
                      {r} ({RUBRIC_VI_MAP[r]})
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-slate-700">Nhận xét của giáo viên</label>
              <textarea
                rows={3}
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                placeholder="VD: Phát âm rõ ràng, mô tả đủ 4 điểm khác biệt, cần kéo dài câu trả lời Part 4..."
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700">Gợi ý luyện tập tiếp theo</label>
              <textarea
                rows={3}
                value={followUpTask}
                onChange={(e) => setFollowUpTask(e.target.value)}
                placeholder="VD: Luyện kể chuyện 4 tranh sử dụng First, Then, Next, Finally..."
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-base"
              />
            </div>
          </div>

          {saveNotice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-base font-semibold text-emerald-900">
              {saveNotice}
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleSaveResult()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#162C53] px-6 py-3 text-base font-bold text-white hover:bg-slate-800"
          >
            <Save className="h-5 w-5" /> Lưu phiếu đánh giá vào hồ sơ học sinh
          </button>
        </div>
      ) : (
        /* Active 4-Part Mock Test Room */
        <div className="space-y-5">
          {/* Exam Progress & Non-Forcing Timer Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              {([1, 2, 3, 4] as CambridgePart[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPart(p)}
                  className={`rounded-xl px-4 py-2 text-base font-bold ${
                    currentPart === p ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Part {p}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-base font-bold text-[#162C53]">
                <Clock className="h-5 w-5 text-teal-700" />
                <span className="tabular-nums">{formattedTime}</span>
                <span className="text-sm font-normal text-slate-500">/ {meta.durationRange}</span>
                <button
                  type="button"
                  onClick={() => setTimerActive((v) => !v)}
                  className="rounded bg-white px-2 py-0.5 text-sm border border-slate-300"
                >
                  {timerActive ? 'Tạm dừng' : 'Tiếp tục'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowExaminerScript((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50"
              >
                {showExaminerScript ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showExaminerScript ? 'Ẩn lời giám khảo' : 'Hiện lời giám khảo'}
              </button>
            </div>
          </div>

          {activeLesson && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Candidate Visual Stage */}
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className={`text-sm font-bold uppercase ${meta.textAccent}`}>
                      {meta.fullName} · {meta.parts[currentPart].title}
                    </p>
                    <h2 className="text-2xl font-extrabold text-[#162C53]">{activeLesson.title}</h2>
                  </div>
                  {level === 'flyers' && currentPart === 1 && (
                    <button
                      type="button"
                      onClick={() => setFlyersStudentOnlyView((v) => !v)}
                      className="rounded-lg border border-orange-300 bg-orange-50 px-3 py-1.5 text-sm font-bold text-orange-900"
                    >
                      {flyersStudentOnlyView ? 'Đang bật: Chỉ hiện tranh thí sinh' : 'Đang hiện cả 2 tranh'}
                    </button>
                  )}
                </div>

                {/* Part-authentic visuals */}
                {activeLesson.differences && activeLesson.differences.length > 0 ? (
                  <div className={`grid gap-4 ${level === 'flyers' && flyersStudentOnlyView ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
                    {!(level === 'flyers' && flyersStudentOnlyView) && (
                      <div>
                        <p className="mb-1 text-sm font-bold text-teal-800">Examiner’s Picture (A)</p>
                        <SceneIllustration spec={activeLesson.illustration} variant="diffA" differences={activeLesson.differences} />
                      </div>
                    )}
                    <div>
                      <p className="mb-1 text-sm font-bold text-orange-700">Candidate’s Picture (B)</p>
                      <SceneIllustration spec={activeLesson.illustration} variant="diffB" differences={activeLesson.differences} />
                    </div>
                  </div>
                ) : activeLesson.storyFrames && activeLesson.storyFrames.length > 0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeLesson.storyFrames.map((frame) => (
                      <div key={frame.frameNumber} className="rounded-xl border border-slate-200 p-2">
                        <p className="mb-1 text-sm font-bold text-[#162C53]">Picture {frame.frameNumber}</p>
                        <SceneIllustration spec={activeLesson.illustration} storyFrame={frame} />
                      </div>
                    ))}
                  </div>
                ) : activeLesson.oddOneOutGroups && activeLesson.oddOneOutGroups.length > 0 ? (
                  <div className="space-y-4">
                    {activeLesson.oddOneOutGroups.slice(0, 2).map((grp, gIdx) => (
                      <div key={grp.id} className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-3">
                        <p className="mb-2 text-sm font-bold text-slate-600">Set {gIdx + 1} — Which one is different? Why?</p>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {grp.items.map((it) => (
                            <div key={it.id} className="flex flex-col items-center rounded-xl bg-white p-3 border border-slate-200">
                              <IllustratedObject objectKey={it.objectKey} className="h-16 w-16" />
                              <span className="mt-1 text-sm font-bold text-[#162C53]">{it.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : activeLesson.infoExchange ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-teal-200 bg-teal-50/40 p-4">
                      <p className="text-base font-bold text-teal-900">Candidate’s Information Card</p>
                      <p className="text-sm text-slate-600 mb-2">{activeLesson.infoExchange.subjectTitle}</p>
                      <table className="w-full text-sm">
                        <tbody>
                          {activeLesson.infoExchange.rows.map((r, i) => (
                            <tr key={i} className="border-t border-teal-100">
                              <td className="py-1.5 font-semibold text-slate-700">{r.field}</td>
                              <td className="py-1.5 text-right font-bold text-[#162C53]">
                                {r.studentKnows ? r.teacherValue : '? (Ask Examiner)'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {showExaminerScript && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                        <p className="text-base font-bold text-amber-950">Examiner’s Card</p>
                        <table className="mt-2 w-full text-sm">
                          <tbody>
                            {activeLesson.infoExchange.rows.map((r, i) => (
                              <tr key={i} className="border-t border-amber-100">
                                <td className="py-1.5 font-semibold text-slate-700">{r.field}</td>
                                <td className="py-1.5 text-right font-bold text-amber-950">{r.teacherValue}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ) : (
                  <SceneIllustration spec={activeLesson.illustration} hotspots={mode === 'practice' ? activeLesson.hotspots : undefined} />
                )}
              </div>

              {/* Right Panel: Examiner Script + Speaking Recorder */}
              <div className="space-y-4 lg:col-span-5">
                {showExaminerScript && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="flex items-center gap-2 text-lg font-bold text-[#162C53]">
                        <BookOpenCheck className="h-5 w-5 text-teal-700" /> Kịch bản Giám khảo (Examiner Script)
                      </h3>
                      <button
                        type="button"
                        onClick={() => speakText(activeLesson.questions.map((q) => q.prompt).join('. '))}
                        className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-800 hover:bg-teal-100"
                      >
                        <Volume2 className="h-4 w-4" /> Đọc câu hỏi
                      </button>
                    </div>
                    <ol className="space-y-2.5 text-base text-slate-800">
                      {activeLesson.questions.map((q, idx) => (
                        <li key={q.id} className="rounded-xl bg-[#FAF9F6] p-3 border border-slate-200">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold">
                              {idx + 1}. {q.prompt}
                            </span>
                            <button
                              type="button"
                              onClick={() => speakText(q.prompt)}
                              className="shrink-0 rounded p-1 text-teal-700 hover:bg-teal-100"
                              title="Nghe câu hỏi này"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
                          {mode === 'practice' && (
                            <div className="mt-1.5 space-y-1 text-sm">
                              <p className="text-amber-800">Gợi ý: {q.hint}</p>
                              <p className="text-emerald-800 font-medium">Mẫu: {q.modelAnswer}</p>
                            </div>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <SpeakingRecorder
                  lessonId={activeLesson.id}
                  lessonTitle={`${meta.name} Mock Part ${currentPart}: ${activeLesson.title}`}
                  promptText={activeLesson.questions[0]?.prompt || activeLesson.title}
                  modelAnswer={mode === 'practice' ? activeLesson.questions[0]?.modelAnswer : undefined}
                />

                {/* Part Navigation */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    disabled={currentPart === 1}
                    onClick={() => setCurrentPart((p) => Math.max(1, p - 1) as CambridgePart)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-5 w-5" /> Part trước
                  </button>
                  {currentPart < 4 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentPart((p) => (p + 1) as CambridgePart)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#162C53] px-5 py-2.5 text-base font-bold text-white hover:bg-slate-800"
                    >
                      Sang Part {currentPart + 1} <ChevronRight className="h-5 w-5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setTimerActive(false);
                        setTestFinished(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-base font-bold text-white hover:bg-emerald-800"
                    >
                      <CheckCircle2 className="h-5 w-5" /> Hoàn thành & Chấm nhận xét
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
