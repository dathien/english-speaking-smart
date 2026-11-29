import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Shuffle,
  Users,
  Volume2,
} from 'lucide-react';
import type { Lesson, SceneHotspot, StoryFrame } from '../types';
import { SceneIllustration } from '../engines/IllustrationEngine';
import { speakText } from '../engines/SpeakingEngine';
import { SpeakingRecorder } from './SpeakingRecorder';

type StudioActivity = 'reorder' | 'name' | 'questions' | 'discussion' | 'tell';

interface PictureStoryStudioProps {
  lesson: Lesson;
  studentName?: string;
}

const CONNECTORS = ['First,', 'Then,', 'Next,', 'After that,', 'Finally,'];
const GROUP_ROLES = [
  { role: 'Leader (Nhóm trưởng)', task: 'Giữ nhịp thảo luận và đảm bảo mọi bạn đều nói.' },
  { role: 'Word Finder (Tìm từ vựng)', task: 'Gọi tên nhân vật, đồ vật và cảm xúc trong tranh.' },
  { role: 'Story Speaker (Người kể chính)', task: 'Trình bày đoạn tranh của nhóm trước lớp.' },
  { role: 'Timekeeper (Quản lý thời gian)', task: 'Theo dõi đồng hồ và nhắc dùng từ nối.' },
];

export const PictureStoryStudio: React.FC<PictureStoryStudioProps> = ({ lesson, studentName }) => {
  const frames: StoryFrame[] = useMemo(() => {
    if (lesson.storyFrames && lesson.storyFrames.length > 0) return lesson.storyFrames;
    const count = lesson.level === 'flyers' ? 5 : 4;
    return Array.from({ length: count }, (_, idx) => ({
      frameNumber: idx + 1,
      caption: `Picture ${idx + 1}`,
      setting: lesson.illustration.sceneTheme,
      action: `Scene event ${idx + 1}`,
      emotion: (['happy', 'curious', 'worried', 'excited', 'proud'] as const)[idx % 5],
      propKey: lesson.vocabulary[idx % lesson.vocabulary.length]?.objectKey || 'book',
      sampleNarration: lesson.questions[idx]?.modelAnswer || `Picture ${idx + 1} shows ${lesson.illustration.characterName}.`,
      guidingQuestions: [lesson.questions[idx]?.prompt || `What happens in Picture ${idx + 1}?`],
      hotspots: [
        { id: `auto-hs-${idx}-1`, label: lesson.illustration.characterName, meaningVi: 'Nhân vật chính', x: 35, y: 58, objectKey: 'shirt' },
      ],
    }));
  }, [lesson]);

  const [activity, setActivity] = useState<StudioActivity>('reorder');

  // Activity 1: Re-order state (supports both drag-and-drop AND tap-to-swap!)
  const [orderedFrames, setOrderedFrames] = useState<StoryFrame[]>(frames);
  const [selectedSwapIdx, setSelectedSwapIdx] = useState<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [orderCheckMsg, setOrderCheckMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [showOrderHint, setShowOrderHint] = useState(false);

  // Activity 2: Name People & Things
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedHotspot, setSelectedHotspot] = useState<SceneHotspot | null>(null);

  // Activity 3: Ask Questions
  const [questionIdx, setQuestionIdx] = useState(0);
  const [showQuestionHint, setShowQuestionHint] = useState(false);
  const [showModelAnswer, setShowModelAnswer] = useState(false);

  // Activity 4: Group Discussion
  const [groupCount, setGroupCount] = useState<number>(frames.length);
  const [discussionSeconds, setDiscussionSeconds] = useState(120);
  const [timerRunning, setTimerRunning] = useState(false);
  const [groupNotes, setGroupNotes] = useState<Record<number, string>>({});

  // Activity 5: Tell the Story
  const [selectedConnector, setSelectedConnector] = useState<string>('First,');
  const [showFullSample, setShowFullSample] = useState(false);
  const [teacherFeedback, setTeacherFeedback] = useState('');

  useEffect(() => {
    const shuffled = [...frames].sort(() => Math.random() - 0.5);
    setOrderedFrames(shuffled);
    setSelectedSwapIdx(null);
    setOrderCheckMsg(null);
    setActiveFrameIdx(0);
    setQuestionIdx(0);
  }, [lesson.id, frames]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setDiscussionSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const shuffleFrames = () => {
    const copy = [...frames].sort(() => Math.random() - 0.5);
    if (copy.every((f, i) => f.frameNumber === i + 1) && copy.length > 1) {
      [copy[0], copy[1]] = [copy[1], copy[0]];
    }
    setOrderedFrames(copy);
    setOrderCheckMsg(null);
    setSelectedSwapIdx(null);
  };

  const swapFrames = (a: number, b: number) => {
    if (a === b) return;
    const next = [...orderedFrames];
    [next[a], next[b]] = [next[b], next[a]];
    setOrderedFrames(next);
    setOrderCheckMsg(null);
  };

  const handleCardTap = (idx: number) => {
    if (selectedSwapIdx === null) {
      setSelectedSwapIdx(idx);
    } else if (selectedSwapIdx === idx) {
      setSelectedSwapIdx(null);
    } else {
      swapFrames(selectedSwapIdx, idx);
      setSelectedSwapIdx(null);
    }
  };

  const checkOrder = () => {
    const isCorrect = orderedFrames.every((f, idx) => f.frameNumber === idx + 1);
    setOrderCheckMsg({
      ok: isCorrect,
      text: isCorrect
        ? `Tuyệt vời! Em đã sắp xếp chính xác toàn bộ ${frames.length} tranh theo đúng mạch câu chuyện.`
        : 'Chưa đúng hoàn toàn. Hãy quan sát hành động và cảm xúc nhân vật rồi đổi vị trí các tranh nhé!',
    });
  };

  const revealCorrectOrder = () => {
    setOrderedFrames([...frames].sort((a, b) => a.frameNumber - b.frameNumber));
    setOrderCheckMsg({ ok: true, text: 'Đã hiển thị thứ tự chuẩn của câu chuyện.' });
  };

  const activeFrame = frames[activeFrameIdx] || frames[0];
  const currentQ = lesson.questions[questionIdx] || lesson.questions[0];

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5">
      {/* Studio Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <p className="text-sm font-semibold text-teal-800">
            Picture Story Interactive Studio · {frames.length} tranh ({lesson.level === 'flyers' ? 'Chuẩn A2 Flyers' : 'Chuẩn A1 Movers'})
          </p>
          <h3 className="text-2xl font-bold text-[#162C53]">{lesson.storyTitle || lesson.title}</h3>
          {lesson.storyCharacterIntro && (
            <p className="mt-1 text-base text-slate-600">{lesson.storyCharacterIntro}</p>
          )}
        </div>
        {lesson.storyCharacterIntro && (
          <button
            type="button"
            onClick={() => speakText(lesson.storyCharacterIntro || '')}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-base font-semibold text-white hover:bg-teal-700"
          >
            <Volume2 className="h-5 w-5" /> Nghe mở đầu mẫu
          </button>
        )}
      </div>

      {/* 5 Interactive Activities Navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['reorder', '1. Re-order the Pictures'],
            ['name', '2. Name People & Things'],
            ['questions', '3. Ask Questions'],
            ['discussion', '4. Group Discussion'],
            ['tell', '5. Tell the Story'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setActivity(id)}
            className={`rounded-lg px-4 py-2 text-base font-semibold transition ${
              activity === id
                ? 'bg-[#162C53] text-white'
                : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ACTIVITY 1: Re-order the Pictures */}
      {activity === 'reorder' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-base text-slate-700">
              Kéo thả trực tiếp hoặc <strong>bấm chọn 2 tranh</strong> để đổi vị trí về đúng trình tự câu chuyện ({frames.length} tranh).
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={shuffleFrames}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-base font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Shuffle className="h-4 w-4" /> Xáo trộn
              </button>
              <button
                type="button"
                onClick={() => setShowOrderHint((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-base font-semibold text-amber-900 hover:bg-amber-100"
              >
                <HelpCircle className="h-4 w-4" /> {showOrderHint ? 'Ẩn gợi ý' : 'Hiện gợi ý'}
              </button>
              <button
                type="button"
                onClick={checkOrder}
                className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-base font-bold text-white hover:bg-orange-700"
              >
                <CheckCircle2 className="h-5 w-5" /> Kiểm tra kết quả
              </button>
              <button
                type="button"
                onClick={revealCorrectOrder}
                className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3.5 py-2 text-base font-semibold text-teal-900 hover:bg-teal-100"
              >
                Hiện thứ tự đúng
              </button>
            </div>
          </div>

          <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 ${frames.length === 5 ? 'xl:grid-cols-5' : 'lg:grid-cols-4'}`}>
            {orderedFrames.map((frame, idx) => (
              <div
                key={frame.frameNumber}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null) swapFrames(dragIndex, idx);
                  setDragIndex(null);
                }}
                onClick={() => handleCardTap(idx)}
                className={`cursor-pointer rounded-xl border-2 p-3 transition ${
                  selectedSwapIdx === idx
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-slate-200 bg-white hover:border-teal-400'
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-base font-bold text-[#162C53]">Vị trí #{idx + 1}</span>
                  <span className="inline-flex items-center gap-1 text-sm text-slate-500">
                    <ArrowLeftRight className="h-4 w-4" /> {selectedSwapIdx === idx ? 'Đang chọn' : 'Kéo / Bấm đổi'}
                  </span>
                </div>
                <SceneIllustration
                  spec={lesson.illustration}
                  storyFrame={{ ...frame, frameNumber: idx + 1 }}
                />
                <p className="mt-2 font-semibold text-slate-900">{frame.caption}</p>
                {showOrderHint && <p className="mt-1 text-sm text-amber-800">Gợi ý: {frame.action}</p>}
              </div>
            ))}
          </div>

          {orderCheckMsg && (
            <div
              className={`rounded-lg border px-4 py-3 text-base font-semibold ${
                orderCheckMsg.ok
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-red-300 bg-red-50 text-red-800'
              }`}
            >
              {orderCheckMsg.text}
            </div>
          )}
        </div>
      )}

      {/* ACTIVITY 2: Name People & Things */}
      {activity === 'name' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {frames.map((f, i) => (
                  <button
                    key={f.frameNumber}
                    type="button"
                    onClick={() => {
                      setActiveFrameIdx(i);
                      setSelectedHotspot(null);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-base font-semibold ${
                      activeFrameIdx === i ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Tranh {f.frameNumber}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                {showLabels ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showLabels ? 'Ẩn tên trên tranh' : 'Hiện tên trên tranh'}
              </button>
            </div>

            <SceneIllustration
              spec={lesson.illustration}
              storyFrame={activeFrame}
              hotspots={activeFrame.hotspots}
              showHotspotLabels={showLabels}
              highlightedHotspotId={selectedHotspot?.id}
              onHotspotClick={(hs) => {
                setSelectedHotspot(hs);
                speakText(hs.label);
              }}
            />
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 lg:col-span-4">
            <h4 className="text-lg font-bold text-[#162C53]">Nhân vật & Đồ vật trong Tranh {activeFrame.frameNumber}</h4>
            <p className="text-base text-slate-600">Bấm trực tiếp vào điểm đánh dấu trên tranh hoặc chọn bên dưới để nghe phát âm:</p>
            <div className="space-y-2">
              {activeFrame.hotspots.map((hs) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    setSelectedHotspot(hs);
                    speakText(hs.label);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg border p-3 text-left ${
                    selectedHotspot?.id === hs.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-base font-bold text-[#162C53]">{hs.label}</p>
                    <p className="text-sm text-slate-600">{hs.meaningVi}</p>
                  </div>
                  <Volume2 className="h-5 w-5 text-teal-700" />
                </button>
              ))}
              {lesson.vocabulary.slice(0, 4).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => speakText(v.word)}
                  className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-left hover:bg-teal-50"
                >
                  <div>
                    <p className="text-base font-bold text-slate-900">
                      {v.word} <span className="text-sm font-normal text-slate-500">{v.phonetic}</span>
                    </p>
                    <p className="text-sm text-slate-600">{v.meaningVi}</p>
                  </div>
                  <Volume2 className="h-5 w-5 text-teal-700" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ACTIVITY 3: Ask Questions */}
      {activity === 'questions' && currentQ && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <SceneIllustration
              spec={lesson.illustration}
              storyFrame={frames[Math.min(questionIdx, frames.length - 1)]}
            />
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={questionIdx === 0}
                onClick={() => {
                  setQuestionIdx((i) => Math.max(0, i - 1));
                  setShowQuestionHint(false);
                  setShowModelAnswer(false);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-base font-semibold text-slate-700 disabled:opacity-40"
              >
                Câu trước
              </button>
              <span className="text-base font-semibold tabular-nums text-slate-700">
                Câu {questionIdx + 1} / {lesson.questions.length}
              </span>
              <button
                type="button"
                disabled={questionIdx >= lesson.questions.length - 1}
                onClick={() => {
                  setQuestionIdx((i) => Math.min(lesson.questions.length - 1, i + 1));
                  setShowQuestionHint(false);
                  setShowModelAnswer(false);
                }}
                className="rounded-lg bg-[#162C53] px-4 py-2 text-base font-semibold text-white disabled:opacity-40"
              >
                Câu tiếp theo
              </button>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-teal-800">Câu hỏi gợi mở #{questionIdx + 1}</p>
              <p className="mt-1 text-xl font-bold text-[#162C53]">{currentQ.prompt}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowQuestionHint((v) => !v)}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-base font-semibold text-amber-900"
                >
                  {showQuestionHint ? 'Ẩn gợi ý' : 'Gợi ý trả lời'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModelAnswer((v) => !v)}
                  className="rounded-lg border border-teal-300 bg-teal-50 px-3.5 py-1.5 text-base font-semibold text-teal-900"
                >
                  {showModelAnswer ? 'Ẩn câu mẫu' : 'Hiện câu mẫu'}
                </button>
              </div>
              {showQuestionHint && (
                <p className="mt-3 rounded-lg bg-white p-3 text-base text-slate-700">
                  <strong>Gợi ý:</strong> {currentQ.hint} ({currentQ.sentencePattern})
                </p>
              )}
              {showModelAnswer && (
                <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-base font-medium text-emerald-950">
                  <strong>Câu mẫu:</strong> {currentQ.modelAnswer}
                </p>
              )}
            </div>

            <SpeakingRecorder
              lessonId={lesson.id}
              lessonTitle={lesson.title}
              promptText={currentQ.prompt}
              modelAnswer={currentQ.modelAnswer}
              studentName={studentName}
            />
          </div>
        </div>
      )}

      {/* ACTIVITY 4: Group Discussion */}
      {activity === 'discussion' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <Users className="h-5 w-5 text-[#162C53]" />
              <span className="text-base font-semibold text-slate-800">Số nhóm thảo luận:</span>
              {[2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setGroupCount(n)}
                  className={`rounded-lg px-3 py-1.5 text-base font-semibold ${
                    groupCount === n ? 'bg-[#162C53] text-white' : 'bg-white border border-slate-300 text-slate-700'
                  }`}
                >
                  {n} nhóm
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <span className="font-mono text-xl font-bold tabular-nums text-[#162C53]">
                {String(Math.floor(discussionSeconds / 60)).padStart(2, '0')}:{String(discussionSeconds % 60).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="rounded-lg bg-orange-600 px-3.5 py-1.5 text-base font-semibold text-white hover:bg-orange-700"
              >
                {timerRunning ? 'Tạm dừng' : 'Bắt đầu'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setDiscussionSeconds(120);
                }}
                className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            {GROUP_ROLES.map((r) => (
              <div key={r.role} className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="text-base font-bold text-[#162C53]">{r.role}</p>
                <p className="mt-1 text-sm text-slate-600">{r.task}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Array.from({ length: groupCount }, (_, gIdx) => {
              const assignedFrame = frames[gIdx % frames.length];
              return (
                <div key={gIdx} className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-lg font-bold text-[#162C53]">Nhóm {gIdx + 1} · Tranh {assignedFrame.frameNumber}</h4>
                    <span className="text-sm font-semibold text-teal-800">{assignedFrame.caption}</span>
                  </div>
                  <SceneIllustration spec={lesson.illustration} storyFrame={assignedFrame} />
                  <textarea
                    rows={2}
                    value={groupNotes[gIdx] || ''}
                    onChange={(e) => setGroupNotes((prev) => ({ ...prev, [gIdx]: e.target.value }))}
                    placeholder="Ghi ý chính hoặc câu kể của nhóm để trình bày trước lớp..."
                    className="w-full rounded-lg border border-slate-300 p-2.5 text-base text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ACTIVITY 5: Tell the Story */}
      {activity === 'tell' && (
        <div className="space-y-5">
          {/* Connectors Bar */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3.5">
            <span className="text-base font-bold text-teal-950">Từ nối gợi ý:</span>
            {CONNECTORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setSelectedConnector(c);
                  speakText(c);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-base font-bold transition ${
                  selectedConnector === c ? 'bg-teal-700 text-white' : 'bg-white text-teal-900 border border-teal-300 hover:bg-teal-100'
                }`}
              >
                {c}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowFullSample((v) => !v)}
              className="ml-auto rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-base font-semibold text-[#162C53]"
            >
              {showFullSample ? 'Ẩn bài kể mẫu' : 'Hiện bài kể tham khảo'}
            </button>
          </div>

          {/* Full Story Filmstrip */}
          <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 ${frames.length === 5 ? 'xl:grid-cols-5' : 'lg:grid-cols-4'}`}>
            {frames.map((frame, i) => (
              <div key={frame.frameNumber} className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-[#162C53]">Tranh {frame.frameNumber}</span>
                  <span className="text-sm font-semibold text-orange-700">{CONNECTORS[i] || 'Finally,'}</span>
                </div>
                <SceneIllustration spec={lesson.illustration} storyFrame={frame} />
                <p className="text-sm font-semibold text-slate-800">{frame.caption}</p>
                {showFullSample && (
                  <p className="rounded-lg bg-slate-50 p-2 text-sm text-slate-700">{frame.sampleNarration}</p>
                )}
              </div>
            ))}
          </div>

          {/* Full Story Recorder */}
          <SpeakingRecorder
            lessonId={lesson.id}
            lessonTitle={`Story: ${lesson.storyTitle || lesson.title}`}
            promptText={`Tell the complete ${frames.length}-picture story: ${lesson.storyTitle || lesson.title}`}
            modelAnswer={frames.map((f) => f.sampleNarration).join(' ')}
            studentName={studentName}
          />

          {/* Teacher Feedback Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="mb-2 flex items-center gap-2 text-base font-bold text-[#162C53]">
              <MessageSquare className="h-5 w-5 text-teal-700" /> Nhận xét nhanh của giáo viên cho bài kể chuyện:
            </label>
            <textarea
              rows={2}
              value={teacherFeedback}
              onChange={(e) => setTeacherFeedback(e.target.value)}
              placeholder="Ví dụ: Em kể mạch lạc cả 4 tranh, dùng tốt từ nối First/Then/Finally, chú ý phát âm rõ âm cuối..."
              className="w-full rounded-lg border border-slate-300 bg-white p-3 text-base text-slate-900"
            />
          </div>
        </div>
      )}
    </div>
  );
};
