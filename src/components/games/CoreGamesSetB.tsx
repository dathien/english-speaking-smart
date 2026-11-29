import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Gift, RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import type { CambridgeLevel, Lesson } from '../../types';
import { IllustratedObject } from '../../engines/IllustrationEngine';
import { speakText } from '../../engines/SpeakingEngine';
import { ExitTicketGame } from '../ExitTicketGame';
import {
  FIND_SOMEONE_WHO_PROMPTS,
  LEVEL_GAME_WORDS,
  LEVEL_QUESTION_BUILDERS,
} from './GameDatasets';

interface CoreGamesSetBProps {
  gameId: number;
  level: CambridgeLevel;
  customItems: string[];
  sampleLesson: Lesson;
  onAwardPoint: (team: 'A' | 'B', delta: number, feedback: string) => void;
}

const WHEEL_SEGMENTS = [
  { label: 'Answer Q1', color: '#162C53' },
  { label: 'Bonus +2★', color: '#EA580C' },
  { label: 'Name 3 Words', color: '#0D9488' },
  { label: 'Make a Sentence', color: '#1D4ED8' },
  { label: 'Describe Pic', color: '#15803D' },
  { label: 'Ask a Friend', color: '#CA8A04' },
  { label: '15s Speak', color: '#7C3AED' },
  { label: 'Lucky +3★', color: '#DC2626' },
];

export const CoreGamesSetB: React.FC<CoreGamesSetBProps> = ({
  gameId,
  level,
  customItems,
  sampleLesson,
  onAwardPoint,
}) => {
  const words = useMemo(() => LEVEL_GAME_WORDS[level], [level]);

  // Game 11: Lucky Box
  const [boxes, setBoxes] = useState<Array<{ id: number; opened: boolean; kind: 'question' | 'bonus' | 'swap'; text: string; stars: number }>>([]);
  const [openedBox, setOpenedBox] = useState<number | null>(null);

  // Game 13: Spin the Wheel (Real HTML5 Canvas Wheel with angular deceleration!)
  const wheelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wheelAngleRef = useRef(0);
  const [spinning, setSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState<string>('');

  // Game 14: Word Bingo (3x3)
  const [bingoBoard, setBingoBoard] = useState(() => [...words.slice(0, 9)].sort(() => Math.random() - 0.5));
  const [markedIndices, setMarkedIndices] = useState<number[]>([]);
  const [calledWords, setCalledWords] = useState<string[]>([]);

  // Game 15: What's Missing?
  const [trayItems, setTrayItems] = useState(() => words.slice(0, 6));
  const [missingPhase, setMissingPhase] = useState<'memorize' | 'curtain' | 'guess' | 'revealed'>('memorize');
  const [missingItem, setMissingItem] = useState(words[0]);

  // Game 16: Describe and Guess
  const [dgIdx, setDgIdx] = useState(0);
  const [hideSecretForClass, setHideSecretForClass] = useState(false);

  // Game 17: Find Someone Who
  const [surveyNames, setSurveyNames] = useState<Record<number, string>>({});

  // Game 18: Question Builder
  const qbList = LEVEL_QUESTION_BUILDERS[level];
  const [qbIdx, setQbIdx] = useState(0);
  const [builtWords, setBuiltWords] = useState<string[]>([]);
  const [poolWords, setPoolWords] = useState<string[]>(() => qbList[0].words);

  // Game 19: Information Gap
  const [gapRole, setGapRole] = useState<'A' | 'B'>('A');
  const [gapAnswers, setGapAnswers] = useState<Record<string, string>>({});

  // Game 20: Story Chain
  const connectors = ['First,', 'Then,', 'Next,', 'After that,', 'Suddenly,', 'Finally,'];
  const [chainTurns, setChainTurns] = useState<Array<{ connector: string; word: string; objectKey: string; sentence: string }>>([]);
  const [chainDraft, setChainDraft] = useState('');
  const [chainCardIdx, setChainCardIdx] = useState(0);

  useEffect(() => {
    // Init Lucky Boxes
    const qs = sampleLesson.questions;
    const initBoxes = Array.from({ length: 9 }, (_, i) => {
      if (i === 2 || i === 7) return { id: i + 1, opened: false, kind: 'bonus' as const, text: 'Hộp quà May mắn! Thưởng +3 sao cho đội chơi!', stars: 3 };
      if (i === 5) return { id: i + 1, opened: false, kind: 'swap' as const, text: 'Thử thách siêu tốc: Kể tên 4 từ vựng bài hôm nay trong 10 giây (+2 sao)!', stars: 2 };
      const q = qs[i % qs.length];
      return { id: i + 1, opened: false, kind: 'question' as const, text: customItems[i] || q.prompt, stars: 2 };
    }).sort(() => Math.random() - 0.5);
    setBoxes(initBoxes);
    setOpenedBox(null);

    setBingoBoard([...words.slice(0, 9)].sort(() => Math.random() - 0.5));
    setMarkedIndices([]);
    setCalledWords([]);
    setTrayItems(words.slice(0, 6));
    setMissingPhase('memorize');
    setQbIdx(0);
    setBuiltWords([]);
    setPoolWords(qbList[0].words);
  }, [gameId, level, words, sampleLesson, customItems, qbList]);

  // Draw Spin Wheel on HTML5 Canvas
  const drawWheel = (angle: number) => {
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(cx, cy) - 10;
    const arc = (Math.PI * 2) / WHEEL_SEGMENTS.length;

    ctx.clearRect(0, 0, w, h);
    WHEEL_SEGMENTS.forEach((seg, i) => {
      const start = angle + i * arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + arc);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 15px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(seg.label, r - 16, 6);
      ctx.restore();
    });

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF9F6';
    ctx.fill();
    ctx.strokeStyle = '#162C53';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Pointer triangle at top
    ctx.beginPath();
    ctx.moveTo(cx - 12, 4);
    ctx.lineTo(cx + 12, 4);
    ctx.lineTo(cx, 28);
    ctx.closePath();
    ctx.fillStyle = '#EAB308';
    ctx.fill();
    ctx.strokeStyle = '#162C53';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  useEffect(() => {
    if (gameId === 13) drawWheel(wheelAngleRef.current);
  }, [gameId]);

  const spinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWheelResult('');
    let velocity = 0.34 + Math.random() * 0.16;
    const step = () => {
      wheelAngleRef.current = (wheelAngleRef.current + velocity) % (Math.PI * 2);
      velocity *= 0.985;
      drawWheel(wheelAngleRef.current);
      if (velocity > 0.004) {
        requestAnimationFrame(step);
      } else {
        setSpinning(false);
        const arc = (Math.PI * 2) / WHEEL_SEGMENTS.length;
        const normalized = ((Math.PI * 1.5 - wheelAngleRef.current) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const segIdx = Math.floor(normalized / arc) % WHEEL_SEGMENTS.length;
        const chosen = WHEEL_SEGMENTS[segIdx];
        const q = sampleLesson.questions[segIdx % sampleLesson.questions.length];
        setWheelResult(`${chosen.label}: ${q.prompt}`);
        speakText(q.prompt);
      }
    };
    requestAnimationFrame(step);
  };

  // GAME 11: Lucky Box
  if (gameId === 11) {
    const activeBox = boxes.find((b) => b.id === openedBox);
    return (
      <div className="space-y-4">
        {activeBox && (
          <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-5">
            <p className="text-sm font-bold text-amber-900">Hộp quà #{activeBox.id}</p>
            <p className="mt-1 text-2xl font-bold text-[#162C53]">{activeBox.text}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onAwardPoint('A', activeBox.stars, `Đội A nhận +${activeBox.stars} sao từ Hộp quà #${activeBox.id}!`);
                  setOpenedBox(null);
                }}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-base font-bold text-white"
              >
                Xác nhận +{activeBox.stars} sao Đội A
              </button>
              <button
                type="button"
                onClick={() => {
                  onAwardPoint('B', activeBox.stars, `Đội B nhận +${activeBox.stars} sao từ Hộp quà #${activeBox.id}!`);
                  setOpenedBox(null);
                }}
                className="rounded-lg bg-blue-700 px-4 py-2 text-base font-bold text-white"
              >
                Xác nhận +{activeBox.stars} sao Đội B
              </button>
            </div>
          </div>
        )}
        <div className="grid grid-cols-3 gap-4">
          {boxes.map((box, idx) => (
            <button
              key={box.id}
              type="button"
              onClick={() => {
                setBoxes((prev) => prev.map((b) => (b.id === box.id ? { ...b, opened: true } : b)));
                setOpenedBox(box.id);
              }}
              className={`flex h-32 flex-col items-center justify-center rounded-xl border-2 transition ${
                box.opened
                  ? 'border-slate-300 bg-slate-100 text-slate-500'
                  : 'border-orange-600 bg-orange-500 text-white hover:bg-orange-600'
              }`}
            >
              <Gift className="h-9 w-9" />
              <span className="mt-1 text-xl font-extrabold">Hộp #{idx + 1}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // GAME 12: Exit Ticket
  if (gameId === 12) {
    return <ExitTicketGame lesson={sampleLesson} />;
  }

  // GAME 13: Spin the Wheel
  if (gameId === 13) {
    return (
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="flex flex-col items-center lg:col-span-6">
          <canvas ref={wheelCanvasRef} width={340} height={340} className="max-w-full" />
          <button
            type="button"
            disabled={spinning}
            onClick={spinWheel}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-6 py-3 text-lg font-bold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            <Sparkles className="h-5 w-5" /> {spinning ? 'Đang quay...' : 'Quay vòng quay!'}
          </button>
        </div>
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-6">
          <h4 className="text-xl font-bold text-[#162C53]">Kết quả vòng quay</h4>
          <p className="min-h-[72px] rounded-lg bg-slate-50 p-4 text-xl font-bold text-teal-900">
            {wheelResult || 'Bấm "Quay vòng quay!" để chọn câu hỏi Speaking bất ngờ.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onAwardPoint('A', 2, 'Thưởng +2 sao cho Đội A sau lượt Vòng quay!')}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-base font-bold text-white"
            >
              +2 sao Đội A
            </button>
            <button
              type="button"
              onClick={() => onAwardPoint('B', 2, 'Thưởng +2 sao cho Đội B sau lượt Vòng quay!')}
              className="rounded-lg bg-blue-700 px-4 py-2 text-base font-bold text-white"
            >
              +2 sao Đội B
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GAME 14: Word Bingo (3x3 with real Bingo line detector)
  if (gameId === 14) {
    const winLines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    const hasBingo = winLines.some((line) => line.every((i) => markedIndices.includes(i)));

    const callNextWord = () => {
      const remaining = bingoBoard.filter((w) => !calledWords.includes(w.word));
      if (!remaining.length) return;
      const picked = remaining[Math.floor(Math.random() * remaining.length)];
      setCalledWords((p) => [...p, picked.word]);
      speakText(picked.word);
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={callNextWord}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-base font-bold text-white hover:bg-teal-700"
            >
              <Volume2 className="h-5 w-5" /> Gọi từ tiếp theo ({calledWords.length}/9)
            </button>
            {calledWords.length > 0 && (
              <span className="text-lg font-bold text-[#162C53]">Từ vừa gọi: {calledWords[calledWords.length - 1]}</span>
            )}
          </div>
          {hasBingo && (
            <button
              type="button"
              onClick={() => onAwardPoint('A', 3, 'BINGO! Hoàn thành 1 hàng từ vựng và đọc to (+3 sao)!')}
              className="rounded-lg bg-amber-500 px-4 py-2 text-base font-extrabold text-white"
            >
              BINGO! Nhận +3 sao
            </button>
          )}
        </div>
        <div className="mx-auto grid max-w-xl grid-cols-3 gap-3">
          {bingoBoard.map((item, idx) => {
            const marked = markedIndices.includes(idx);
            return (
              <button
                key={item.word}
                type="button"
                onClick={() => {
                  setMarkedIndices((p) => (p.includes(idx) ? p.filter((x) => x !== idx) : [...p, idx]));
                  speakText(item.word);
                }}
                className={`flex flex-col items-center rounded-xl border-2 p-4 transition ${
                  marked ? 'border-emerald-600 bg-emerald-100' : 'border-slate-200 bg-white hover:border-teal-400'
                }`}
              >
                <IllustratedObject objectKey={item.objectKey} size={64} />
                <span className="mt-1.5 text-base font-bold text-[#162C53]">{item.word}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // GAME 15: What's Missing?
  if (gameId === 15) {
    const startHideRound = () => {
      const removed = trayItems[Math.floor(Math.random() * trayItems.length)];
      setMissingItem(removed);
      setMissingPhase('curtain');
      window.setTimeout(() => setMissingPhase('guess'), 1200);
    };

    const visibleTray = missingPhase === 'guess' ? trayItems.filter((it) => it.word !== missingItem.word) : trayItems;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-lg font-bold text-[#162C53]">
            {missingPhase === 'memorize'
              ? 'Bước 1: Ghi nhớ tất cả 6 đồ vật trên khay!'
              : missingPhase === 'curtain'
                ? 'Đang giấu đi 1 đồ vật...'
                : missingPhase === 'guess'
                  ? 'Bước 2: Đồ vật nào đã biến mất? Hãy nói: "The ... is missing!"'
                  : `Đáp án: The ${missingItem.word} was missing!`}
          </p>
          <button
            type="button"
            onClick={startHideRound}
            className="rounded-lg bg-orange-600 px-4 py-2 text-base font-bold text-white"
          >
            {missingPhase === 'memorize' ? 'Giấu 1 đồ vật!' : 'Chơi vòng mới'}
          </button>
        </div>

        {missingPhase === 'curtain' ? (
          <div className="flex h-64 items-center justify-center rounded-xl bg-[#162C53] text-2xl font-bold text-white">
            Nhắm mắt lại 2 giây nhé...
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {visibleTray.map((it) => (
              <div key={it.word} className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-4">
                <IllustratedObject objectKey={it.objectKey} size={80} />
                <span className="mt-1 text-base font-bold text-[#162C53]">{it.word}</span>
              </div>
            ))}
          </div>
        )}

        {missingPhase === 'guess' && (
          <div className="flex flex-wrap gap-2">
            {trayItems.map((it) => (
              <button
                key={it.word}
                type="button"
                onClick={() => {
                  if (it.word === missingItem.word) {
                    setMissingPhase('revealed');
                    speakText(`Yes! The ${it.word} is missing!`);
                    onAwardPoint('A', 2, `Chính xác! "The ${it.word} is missing!" (+2 sao)!`);
                  } else {
                    onAwardPoint('A', 0, `Không phải ${it.word}, nó vẫn ở trên khay mà!`);
                  }
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-bold text-[#162C53] hover:bg-teal-50"
              >
                The {it.word} is missing!
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // GAME 16: Describe and Guess
  if (gameId === 16) {
    const target = words[dgIdx % words.length];
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-[#162C53] bg-white p-6 lg:col-span-5">
          {hideSecretForClass ? (
            <div className="py-12 text-center">
              <p className="text-xl font-bold text-[#162C53]">Đang che từ bí mật khỏi màn hình lớp</p>
              <p className="mt-1 text-base text-slate-600">Bấm "Hiện từ bí mật" cho bạn mô tả xem.</p>
            </div>
          ) : (
            <>
              <IllustratedObject objectKey={target.objectKey} size={130} />
              <p className="mt-3 text-2xl font-extrabold text-[#162C53]">{target.word}</p>
              <p className="text-base text-slate-600">({target.vietnamese})</p>
            </>
          )}
          <button
            type="button"
            onClick={() => setHideSecretForClass((v) => !v)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-semibold"
          >
            {hideSecretForClass ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {hideSecretForClass ? 'Hiện hình bí mật' : 'Che hình bí mật'}
          </button>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <h4 className="text-xl font-bold text-[#162C53]">Gợi ý mô tả (Không nói tên từ!)</h4>
          <p className="rounded-lg bg-teal-50 p-4 text-lg font-semibold text-teal-950">Clue: {target.clue}</p>
          <p className="text-base text-slate-600">
            Mẫu câu hỗ trợ: “It is [colour/size]. You can [use/eat/ride] it. You see it in/at [place].”
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                onAwardPoint('A', 2, `Cả lớp đoán đúng từ "${target.word}" (+2 sao)!`);
                setDgIdx((i) => i + 1);
              }}
              className="rounded-lg bg-emerald-700 px-4 py-2.5 text-base font-bold text-white"
            >
              Đoán đúng (+2 sao) & Từ tiếp theo
            </button>
            <button
              type="button"
              onClick={() => setDgIdx((i) => i + 1)}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-base font-semibold text-slate-700"
            >
              Bỏ qua từ này
            </button>
          </div>
        </div>
      </div>
    );
  }

  // GAME 17: Find Someone Who
  if (gameId === 17) {
    const prompts = FIND_SOMEONE_WHO_PROMPTS[level];
    return (
      <div className="space-y-3">
        <p className="text-base text-slate-700">
          Học sinh đi hỏi bạn bè bằng tiếng Anh (VD: “Do you...? / Have you ever...?”) rồi ghi tên bạn phù hợp vào từng ô:
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {prompts.map((p, idx) => (
            <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5">
              <p className="text-base font-bold text-[#162C53]">Find someone who {p}</p>
              <input
                type="text"
                value={surveyNames[idx] || ''}
                onChange={(e) => setSurveyNames((prev) => ({ ...prev, [idx]: e.target.value }))}
                placeholder="Ghi tên bạn..."
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-base"
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            const filled = Object.values(surveyNames).filter((v) => v.trim()).length;
            onAwardPoint('A', Math.min(3, Math.max(1, Math.floor(filled / 2))), `Đã khảo sát ${filled}/9 bạn và báo cáo trước lớp!`);
          }}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-base font-bold text-white"
        >
          Hoàn thành báo cáo khảo sát
        </button>
      </div>
    );
  }

  // GAME 18: Question Builder
  if (gameId === 18) {
    const item = qbList[qbIdx % qbList.length];
    return (
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-base font-semibold text-teal-800">Gợi ý: {item.hint}</p>
        <div className="min-h-[68px] flex flex-wrap items-center gap-2 rounded-xl border-2 border-dashed border-[#162C53] bg-slate-50 p-3">
          {builtWords.length === 0 ? (
            <span className="text-base text-slate-400">Bấm các thẻ từ bên dưới để xếp thành câu hỏi hoàn chỉnh...</span>
          ) : (
            builtWords.map((w, i) => (
              <button
                key={`${w}-${i}`}
                type="button"
                onClick={() => {
                  setBuiltWords((p) => p.filter((_, idx) => idx !== i));
                  setPoolWords((p) => [...p, w]);
                }}
                className="rounded-lg bg-[#162C53] px-3.5 py-2 text-lg font-bold text-white"
              >
                {w}
              </button>
            ))
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {poolWords.map((w, i) => (
            <button
              key={`${w}-${i}`}
              type="button"
              onClick={() => {
                setPoolWords((p) => p.filter((_, idx) => idx !== i));
                setBuiltWords((p) => [...p, w]);
              }}
              className="rounded-lg border-2 border-orange-400 bg-orange-50 px-3.5 py-2 text-lg font-bold text-orange-950 hover:bg-orange-100"
            >
              {w}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              const sentence = builtWords.join(' ').trim();
              if (sentence.toLowerCase() === item.answer.toLowerCase()) {
                speakText(item.answer);
                onAwardPoint('A', 2, `Chuẩn xác! "${item.answer}" (+2 sao)!`);
                const next = (qbIdx + 1) % qbList.length;
                setQbIdx(next);
                setBuiltWords([]);
                setPoolWords(qbList[next].words);
              } else {
                onAwardPoint('A', 0, 'Trật tự từ chưa đúng, hãy nhớ Từ để hỏi đứng đầu câu!');
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-base font-bold text-white"
          >
            <CheckCircle2 className="h-5 w-5" /> Kiểm tra câu hỏi
          </button>
          <button
            type="button"
            onClick={() => {
              setBuiltWords([]);
              setPoolWords(item.words);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-base font-semibold"
          >
            <RotateCcw className="h-4 w-4" /> Xếp lại
          </button>
        </div>
      </div>
    );
  }

  // GAME 19: Information Gap
  if (gameId === 19) {
    const gapRows = [
      { key: 'place', label: 'Place', valA: 'Green Park Zoo', valB: '?', ask: 'Where is the trip?' },
      { key: 'time', label: 'Opening Time', valA: '?', valB: '9:00 a.m.', ask: 'What time does it open?' },
      { key: 'price', label: 'Ticket Price', valA: '£5', valB: '?', ask: 'How much is the ticket?' },
      { key: 'food', label: 'Lunch', valA: '?', valB: 'Sandwiches & Juice', ask: 'What is for lunch?' },
    ];
    return (
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h4 className="text-xl font-bold text-[#162C53]">Đổi vai xem Phiếu A / Phiếu B để hỏi và điền ô trống</h4>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setGapRole('A')}
              className={`rounded-lg px-4 py-2 text-base font-bold ${gapRole === 'A' ? 'bg-[#162C53] text-white' : 'bg-slate-100'}`}
            >
              Phiếu Học sinh A
            </button>
            <button
              type="button"
              onClick={() => setGapRole('B')}
              className={`rounded-lg px-4 py-2 text-base font-bold ${gapRole === 'B' ? 'bg-orange-600 text-white' : 'bg-slate-100'}`}
            >
              Phiếu Học sinh B
            </button>
          </div>
        </div>
        <div className="space-y-2.5">
          {gapRows.map((row) => {
            const visible = gapRole === 'A' ? row.valA : row.valB;
            return (
              <div key={row.key} className="grid grid-cols-1 items-center gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-3">
                <span className="font-bold text-[#162C53]">{row.label}</span>
                {visible !== '?' ? (
                  <span className="text-lg font-semibold text-teal-800 sm:col-span-2">{visible}</span>
                ) : (
                  <div className="flex gap-2 sm:col-span-2">
                    <input
                      type="text"
                      value={gapAnswers[`${gapRole}-${row.key}`] || ''}
                      onChange={(e) => setGapAnswers((p) => ({ ...p, [`${gapRole}-${row.key}`]: e.target.value }))}
                      placeholder={`Đặt câu hỏi: "${row.ask}" rồi điền...`}
                      className="flex-1 rounded-lg border border-orange-300 px-3 py-1.5 text-base"
                    />
                    <button
                      type="button"
                      onClick={() => speakText(row.ask)}
                      className="rounded-lg bg-orange-100 p-2 text-orange-800"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => onAwardPoint('A', 2, 'Cặp đôi trao đổi thông tin thành công (+2 sao)!')}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-base font-bold text-white"
        >
          Hoàn thành Information Gap (+2 sao)
        </button>
      </div>
    );
  }

  // GAME 20: Story Chain
  const currentCard = words[chainCardIdx % words.length];
  const currentConnector = connectors[chainTurns.length % connectors.length];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-teal-500 bg-white p-5">
        <IllustratedObject objectKey={currentCard.objectKey} size={88} />
        <div className="flex-1 space-y-2">
          <p className="text-base font-bold text-teal-800">
            Lượt #{chainTurns.length + 1} · Dùng từ nối “{currentConnector}” + từ “{currentCard.word}”
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={chainDraft}
              onChange={(e) => setChainDraft(e.target.value)}
              placeholder={`${currentConnector} ... ${currentCard.word} ...`}
              className="flex-1 min-w-[240px] rounded-lg border border-slate-300 px-3.5 py-2 text-base"
            />
            <button
              type="button"
              onClick={() => {
                const text = chainDraft.trim() || `${currentConnector} our friend saw a ${currentCard.word}.`;
                setChainTurns((p) => [...p, { connector: currentConnector, word: currentCard.word, objectKey: currentCard.objectKey, sentence: text }]);
                setChainDraft('');
                setChainCardIdx((i) => i + 1);
                onAwardPoint('A', 1, 'Nối câu chuyện sáng tạo (+1 sao)!');
              }}
              className="rounded-lg bg-orange-600 px-4 py-2 text-base font-bold text-white"
            >
              Thêm vào câu chuyện
            </button>
          </div>
        </div>
      </div>

      {chainTurns.length > 0 && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-bold text-[#162C53]">Câu chuyện nối tiếp của cả lớp ({chainTurns.length} câu)</h4>
            <button
              type="button"
              onClick={() => speakText(chainTurns.map((t) => t.sentence).join(' '))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-1.5 text-sm font-bold text-white"
            >
              <Volume2 className="h-4 w-4" /> Nghe đọc cả chuyện
            </button>
          </div>
          {chainTurns.map((t, i) => (
            <p key={i} className="rounded-lg bg-white p-2.5 text-base text-slate-900">
              <strong>#{i + 1}:</strong> {t.sentence}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};
