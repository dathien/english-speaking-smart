import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, RotateCcw, Shuffle, Star, Volume2 } from 'lucide-react';
import type { CambridgeLevel, Lesson } from '../../types';
import { IllustratedObject, SceneIllustration } from '../../engines/IllustrationEngine';
import { speakText } from '../../engines/SpeakingEngine';
import { SpeakingRecorder } from '../SpeakingRecorder';
import { LEVEL_GAME_WORDS, LEVEL_ROLEPLAYS, type LevelWordItem } from './GameDatasets';

interface CoreGameProps {
  gameId: number;
  level: CambridgeLevel;
  customItems: string[];
  sampleLesson: Lesson;
  onAwardPoint: (team: 'A' | 'B', delta: number, feedback: string) => void;
}

export const CoreGamesSetA: React.FC<CoreGameProps> = ({
  gameId,
  level,
  customItems,
  sampleLesson,
  onAwardPoint,
}) => {
  const words: LevelWordItem[] = useMemo(() => {
    const base = LEVEL_GAME_WORDS[level];
    if (customItems.length === 0) return base;
    return base.map((item, idx) =>
      customItems[idx] ? { ...item, word: customItems[idx] } : item
    );
  }, [level, customItems]);

  // Game 1: Picture Matching
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [matchedWords, setMatchedWords] = useState<string[]>([]);
  const [shuffledPics, setShuffledPics] = useState<LevelWordItem[]>(() => [...words.slice(0, 6)].sort(() => Math.random() - 0.5));

  // Game 2: Story Ordering
  const storyFrames = useMemo(() => {
    const count = level === 'flyers' ? 5 : 4;
    if (sampleLesson.storyFrames && sampleLesson.storyFrames.length >= 4) return sampleLesson.storyFrames;
    return Array.from({ length: count }, (_, idx) => ({
      frameNumber: idx + 1,
      caption: ['Morning Start', 'Unexpected Twist', 'Finding a Clue', 'Solving the Problem', 'Happy Ending'][idx],
      setting: sampleLesson.illustration.sceneTheme,
      action: `Step ${idx + 1}`,
      emotion: (['happy', 'surprised', 'curious', 'excited', 'proud'] as const)[idx],
      propKey: words[idx % words.length].objectKey,
      sampleNarration: `${['First,', 'Then,', 'Next,', 'After that,', 'Finally,'][idx]} ${sampleLesson.illustration.characterName} enjoys the adventure.`,
      guidingQuestions: [],
      hotspots: [],
    }));
  }, [level, sampleLesson, words]);
  const [orderList, setOrderList] = useState(() => [...storyFrames].sort(() => Math.random() - 0.5));
  const [swapPick, setSwapPick] = useState<number | null>(null);

  // Game 3: Spot the Difference
  const diffs = useMemo(() => {
    if (sampleLesson.differences && sampleLesson.differences.length > 0) return sampleLesson.differences;
    return [
      { id: 'gd1', label: 'Shirt colour', x: 42, y: 62, pictureADesc: 'Blue shirt', pictureBDesc: 'Orange shirt', modelSentence: 'In picture A, the shirt is blue, but in picture B, it is orange.', visualMutation: { slot: 'outfit' as const, valueA: '#1D4ED8', valueB: '#EA580C' } },
      { id: 'gd2', label: 'Weather', x: 84, y: 18, pictureADesc: 'Sunny', pictureBDesc: 'Rainy', modelSentence: 'In picture A, it is sunny, but in picture B, it is raining.', visualMutation: { slot: 'weather' as const, valueA: 'sunny', valueB: 'rainy' } },
      { id: 'gd3', label: 'Left object', x: 23, y: 78, pictureADesc: 'Red ball', pictureBDesc: 'Yellow kite', modelSentence: 'In picture A, there is a ball, but in picture B, there is a kite.', visualMutation: { slot: 'object1' as const, valueA: 'ball', valueB: 'kite' } },
      { id: 'gd4', label: 'Animal', x: 86, y: 76, pictureADesc: 'Brown dog', pictureBDesc: 'Yellow duck', modelSentence: 'In picture A, there is a dog, but in picture B, there is a duck.', visualMutation: { slot: 'animal' as const, valueA: 'dog', valueB: 'duck' } },
      { id: 'gd5', label: 'Objects on table', x: 68, y: 57, pictureADesc: '2 apples', pictureBDesc: '4 apples', modelSentence: 'In picture A, there are two apples, but in picture B, there are four.', visualMutation: { slot: 'count' as const, valueA: '2', valueB: '4' } },
    ];
  }, [sampleLesson]);
  const [foundDiffs, setFoundDiffs] = useState<string[]>([]);

  // Game 4: Odd One Out
  const oddSets = useMemo(
    () => [
      { items: [words[0], words[1], words[2], { word: 'book', objectKey: 'book', clue: '', vietnamese: 'sách' }], model: 'One item belongs to a different category! Explain with "because...".' },
      { items: [{ word: 'dog', objectKey: 'dog', clue: '', vietnamese: '' }, { word: 'cat', objectKey: 'cat', clue: '', vietnamese: '' }, { word: 'duck', objectKey: 'duck', clue: '', vietnamese: '' }, { word: 'car', objectKey: 'car', clue: '', vietnamese: '' }], model: 'The car is different because it is transport. The others are animals.' },
      { items: [{ word: 'apple', objectKey: 'apple', clue: '', vietnamese: '' }, { word: 'banana', objectKey: 'banana', clue: '', vietnamese: '' }, { word: 'cake', objectKey: 'cake', clue: '', vietnamese: '' }, { word: 'umbrella', objectKey: 'umbrella', clue: '', vietnamese: '' }], model: 'The umbrella is different because you cannot eat it.' },
    ],
    [words]
  );
  const [oddIdx, setOddIdx] = useState(0);
  const [oddPicked, setOddPicked] = useState<string | null>(null);
  const [oddReason, setOddReason] = useState('');

  // Game 5: Memory Game
  const [memoryCards, setMemoryCards] = useState<Array<{ id: string; key: string; kind: 'word' | 'pic'; label: string; flipped: boolean; solved: boolean }>>([]);
  const [openMemIds, setOpenMemIds] = useState<string[]>([]);

  // Game 6: Mystery Picture
  const [mysteryIdx, setMysteryIdx] = useState(0);
  const [revealedTiles, setRevealedTiles] = useState<number[]>([]);
  const [mysteryGuessed, setMysteryGuessed] = useState(false);

  // Game 7: Speaking Challenge
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenges = useMemo(
    () =>
      customItems.length
        ? customItems
        : level === 'starters'
          ? ['Describe your favourite animal in 15 seconds!', 'Name 4 things in your classroom and their colours!', 'Talk about your favourite food and drink!']
          : level === 'movers'
            ? ['Tell us what you did last weekend in 20 seconds!', 'Compare a sunny beach day and a rainy day!', 'Describe your best friend and what you play together!']
            : ['Describe an unforgettable trip or school event in 30 seconds!', 'Explain what job you want in the future and why!', 'Give 3 tips for staying healthy and organizing homework!'],
    [level, customItems]
  );

  // Game 8: Role Play
  const rolePlays = LEVEL_ROLEPLAYS[level];
  const [rpIdx, setRpIdx] = useState(0);
  const [activeSpeaker, setActiveSpeaker] = useState<'both' | 'A' | 'B'>('both');

  // Game 9: Listen & Speak
  const [lsIdx, setLsIdx] = useState(0);
  const [lsRate, setLsRate] = useState<0.75 | 1 | 1.25>(1);
  const [showLsText, setShowLsText] = useState(false);

  // Game 10: Quick Answer
  const [qaIdx, setQaIdx] = useState(0);
  const [qaSec, setQaSec] = useState(10);
  const [qaRunning, setQaRunning] = useState(false);

  useEffect(() => {
    setMatchedWords([]);
    setSelectedWord(null);
    setShuffledPics([...words.slice(0, 6)].sort(() => Math.random() - 0.5));
    setOrderList([...storyFrames].sort(() => Math.random() - 0.5));
    setFoundDiffs([]);
    setRevealedTiles([]);
    setMysteryGuessed(false);

    // Build 12 memory cards (6 pairs: word + illustration)
    const pairs = words.slice(0, 6).flatMap((w) => [
      { id: `mw-${w.word}`, key: w.word, kind: 'word' as const, label: w.word, flipped: false, solved: false },
      { id: `mp-${w.word}`, key: w.word, kind: 'pic' as const, label: w.objectKey, flipped: false, solved: false },
    ]);
    setMemoryCards(pairs.sort(() => Math.random() - 0.5));
    setOpenMemIds([]);
  }, [gameId, level, words, storyFrames]);

  useEffect(() => {
    if (!qaRunning) return;
    const t = window.setInterval(() => {
      setQaSec((s) => {
        if (s <= 1) {
          setQaRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [qaRunning]);

  // GAME 1: Picture Matching
  if (gameId === 1) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {words.slice(0, 6).map((w) => {
            const done = matchedWords.includes(w.word);
            return (
              <button
                key={w.word}
                type="button"
                disabled={done}
                onClick={() => {
                  setSelectedWord(w.word);
                  speakText(w.word);
                }}
                className={`rounded-lg px-4 py-2.5 text-lg font-bold transition ${
                  done
                    ? 'bg-emerald-100 text-emerald-800 line-through'
                    : selectedWord === w.word
                      ? 'bg-orange-600 text-white'
                      : 'border-2 border-slate-300 bg-white text-[#162C53] hover:border-teal-500'
                }`}
              >
                {w.word}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {shuffledPics.map((item) => {
            const done = matchedWords.includes(item.word);
            return (
              <button
                key={item.word}
                type="button"
                onClick={() => {
                  if (!selectedWord || done) return;
                  if (selectedWord === item.word) {
                    setMatchedWords((p) => [...p, item.word]);
                    setSelectedWord(null);
                    onAwardPoint('A', 1, `Chính xác! "${item.word}" (${item.vietnamese}) +1 sao!`);
                  } else {
                    onAwardPoint('A', 0, 'Chưa khớp rồi, hãy thử lại nhé!');
                  }
                }}
                className={`flex flex-col items-center rounded-xl border-2 p-5 transition ${
                  done ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white hover:border-orange-500'
                }`}
              >
                <IllustratedObject objectKey={item.objectKey} size={86} />
                <span className="mt-2 text-base font-bold text-emerald-900">{done ? `${item.word} ✓` : 'Bấm ghép hình'}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // GAME 2: Story Ordering
  if (gameId === 2) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setOrderList([...storyFrames].sort(() => Math.random() - 0.5))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-base font-semibold"
          >
            <Shuffle className="h-4 w-4" /> Xáo trộn tranh
          </button>
          <button
            type="button"
            onClick={() => {
              const ok = orderList.every((f, i) => f.frameNumber === i + 1);
              onAwardPoint('A', ok ? 3 : 0, ok ? 'Xuất sắc! Đúng thứ tự toàn bộ câu chuyện (+3 sao)!' : 'Thứ tự chưa chuẩn, thử đổi vị trí 2 tranh nhé!');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-4 py-2 text-base font-bold text-white"
          >
            <CheckCircle2 className="h-5 w-5" /> Kiểm tra thứ tự
          </button>
        </div>
        <div className={`grid gap-4 grid-cols-1 sm:grid-cols-2 ${orderList.length === 5 ? 'xl:grid-cols-5' : 'lg:grid-cols-4'}`}>
          {orderList.map((f, idx) => (
            <button
              key={f.frameNumber}
              type="button"
              onClick={() => {
                if (swapPick === null) setSwapPick(idx);
                else {
                  const next = [...orderList];
                  [next[swapPick], next[idx]] = [next[idx], next[swapPick]];
                  setOrderList(next);
                  setSwapPick(null);
                }
              }}
              className={`rounded-xl border-2 p-3 text-left transition ${
                swapPick === idx ? 'border-orange-500 bg-orange-50' : 'border-slate-200 bg-white hover:border-teal-400'
              }`}
            >
              <span className="mb-2 block text-base font-bold text-[#162C53]">Vị trí #{idx + 1}</span>
              <SceneIllustration spec={sampleLesson.illustration} storyFrame={{ ...f, frameNumber: idx + 1 }} />
              <p className="mt-2 font-semibold text-slate-900">{f.caption}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // GAME 3: Spot the Difference
  if (gameId === 3) {
    return (
      <div className="space-y-4">
        <p className="text-base font-bold text-[#162C53]">
          Bấm vào điểm khác biệt trên Tranh B ({foundDiffs.length}/{diffs.length}):
        </p>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <SceneIllustration spec={sampleLesson.illustration} variant="diffA" differences={diffs} />
          <div className="relative">
            <SceneIllustration spec={sampleLesson.illustration} variant="diffB" differences={diffs} />
            {diffs.map((d, i) => {
              const found = foundDiffs.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    if (!found) {
                      setFoundDiffs((p) => [...p, d.id]);
                      speakText(d.modelSentence);
                      onAwardPoint('A', 1, `Tìm thấy điểm #${i + 1}: ${d.modelSentence}`);
                    }
                  }}
                  style={{ left: `${d.x}%`, top: `${d.y}%` }}
                  className={`absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 ${
                    found ? 'border-red-600 bg-red-500/20 font-bold text-red-900' : 'border-transparent hover:border-amber-400'
                  }`}
                >
                  {found ? i + 1 : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // GAME 4: Odd One Out
  if (gameId === 4) {
    const currentSet = oddSets[oddIdx % oddSets.length];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {currentSet.items.map((it) => (
            <button
              key={it.word}
              type="button"
              onClick={() => {
                setOddPicked(it.word);
                speakText(it.word);
              }}
              className={`flex flex-col items-center rounded-xl border-2 p-5 ${
                oddPicked === it.word ? 'border-orange-500 bg-orange-50' : 'border-slate-200 bg-white'
              }`}
            >
              <IllustratedObject objectKey={it.objectKey} size={84} />
              <span className="mt-2 text-lg font-bold text-[#162C53]">{it.word}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={oddReason}
            onChange={(e) => setOddReason(e.target.value)}
            placeholder='Giải thích lý do: "The ... is different because ..."'
            className="flex-1 min-w-[240px] rounded-lg border border-slate-300 px-3.5 py-2.5 text-base"
          />
          <button
            type="button"
            onClick={() => {
              onAwardPoint('A', 2, `Tuyệt vời! Lý do tham khảo: ${currentSet.model}`);
              setOddIdx((i) => (i + 1) % oddSets.length);
              setOddPicked(null);
              setOddReason('');
            }}
            className="rounded-lg bg-emerald-700 px-4 py-2.5 text-base font-bold text-white"
          >
            Giáo viên xác nhận (+2 sao) & Bộ tiếp
          </button>
        </div>
      </div>
    );
  }

  // GAME 5: Memory Game
  if (gameId === 5) {
    const flipCard = (cardId: string) => {
      if (openMemIds.length === 2) return;
      const target = memoryCards.find((c) => c.id === cardId);
      if (!target || target.flipped || target.solved) return;

      const updated = memoryCards.map((c) => (c.id === cardId ? { ...c, flipped: true } : c));
      setMemoryCards(updated);
      const nextOpen = [...openMemIds, cardId];
      setOpenMemIds(nextOpen);

      if (nextOpen.length === 2) {
        const [c1, c2] = nextOpen.map((id) => updated.find((x) => x.id === id)!);
        if (c1.key === c2.key && c1.kind !== c2.kind) {
          speakText(c1.key);
          setMemoryCards((prev) => prev.map((c) => (c.key === c1.key ? { ...c, solved: true } : c)));
          setOpenMemIds([]);
          onAwardPoint('A', 1, `Trùng khớp cặp "${c1.key}"! +1 sao!`);
        } else {
          window.setTimeout(() => {
            setMemoryCards((prev) => prev.map((c) => (nextOpen.includes(c.id) ? { ...c, flipped: false } : c)));
            setOpenMemIds([]);
          }, 850);
        }
      }
    };

    return (
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {memoryCards.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => flipCard(c.id)}
            className={`flex h-32 flex-col items-center justify-center rounded-xl border-2 p-3 transition ${
              c.solved
                ? 'border-emerald-500 bg-emerald-50'
                : c.flipped
                  ? 'border-orange-500 bg-white'
                  : 'border-[#162C53] bg-[#162C53] text-white hover:bg-[#1E3A6D]'
            }`}
          >
            {c.flipped || c.solved ? (
              c.kind === 'pic' ? (
                <IllustratedObject objectKey={c.label} size={74} />
              ) : (
                <span className="text-xl font-bold text-[#162C53]">{c.label}</span>
              )
            ) : (
              <span className="text-2xl font-extrabold">?</span>
            )}
          </button>
        ))}
      </div>
    );
  }

  // GAME 6: Mystery Picture
  if (gameId === 6) {
    const secret = words[mysteryIdx % words.length];
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="relative mx-auto flex h-80 w-full max-w-md items-center justify-center overflow-hidden rounded-xl border-2 border-[#162C53] bg-white lg:col-span-6">
          <IllustratedObject objectKey={secret.objectKey} size={230} />
          {!mysteryGuessed && (
            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }, (_, i) => {
                const open = revealedTiles.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => !open && setRevealedTiles((p) => [...p, i])}
                    className={`border border-white/40 text-2xl font-extrabold text-white transition ${
                      open ? 'bg-transparent pointer-events-none text-transparent' : 'bg-[#162C53] hover:bg-teal-700'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="space-y-4 lg:col-span-6">
          <p className="text-lg font-bold text-[#162C53]">Mở ít ô nhất để đoán xem hình bí mật là gì!</p>
          <p className="text-base text-slate-600">Gợi ý: {secret.clue}</p>
          <div className="grid grid-cols-2 gap-2.5">
            {words.slice(0, 6).map((opt) => (
              <button
                key={opt.word}
                type="button"
                onClick={() => {
                  if (opt.word === secret.word) {
                    setMysteryGuessed(true);
                    speakText(`Yes! It is a ${secret.word}!`);
                    const bonus = Math.max(1, 4 - Math.floor(revealedTiles.length / 3));
                    onAwardPoint('A', bonus, `Đoán chính xác "${secret.word}"! Thưởng +${bonus} sao!`);
                  } else {
                    onAwardPoint('A', 0, 'Chưa phải hình này, thử mở thêm 1 ô số nhé!');
                  }
                }}
                className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-base font-bold text-[#162C53] hover:bg-orange-50"
              >
                It’s a {opt.word}!
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMysteryIdx((i) => (i + 1) % words.length);
              setRevealedTiles([]);
              setMysteryGuessed(false);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#162C53] px-4 py-2.5 text-base font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" /> Hình bí mật tiếp theo
          </button>
        </div>
      </div>
    );
  }

  // GAME 7: Speaking Challenge
  if (gameId === 7) {
    const prompt = challenges[challengeIdx % challenges.length];
    return (
      <div className="space-y-4">
        <div className="rounded-xl border-2 border-orange-400 bg-orange-50 p-5">
          <p className="text-sm font-bold text-orange-800">Thử thách nói #{(challengeIdx % challenges.length) + 1}</p>
          <p className="mt-1 text-2xl font-bold text-[#162C53]">{prompt}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setChallengeIdx((i) => i + 1)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-slate-800"
            >
              Đổi thử thách khác
            </button>
            <button
              type="button"
              onClick={() => onAwardPoint('A', 2, 'Giáo viên xác nhận hoàn thành Speaking Challenge (+2 sao)!')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-base font-bold text-white"
            >
              <Star className="h-4 w-4 fill-amber-300 text-amber-300" /> Xác nhận hoàn thành (+2 sao)
            </button>
          </div>
        </div>
        <SpeakingRecorder lessonId={`game-7-${level}`} lessonTitle="Speaking Challenge" promptText={prompt} />
      </div>
    );
  }

  // GAME 8: Role Play
  if (gameId === 8) {
    const scenario = rolePlays[rpIdx % rolePlays.length];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xl font-bold text-[#162C53]">Tình huống: {scenario.title}</h4>
          <div className="flex gap-1.5">
            {(['both', 'A', 'B'] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setActiveSpeaker(sp)}
                className={`rounded-lg px-3 py-1.5 text-sm font-bold ${
                  activeSpeaker === sp ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {sp === 'both' ? 'Hiện cả 2 vai' : sp === 'A' ? `Luyện Vai A (${scenario.roleA})` : `Luyện Vai B (${scenario.roleB})`}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          {scenario.lines.map((line, idx) => (
            <div
              key={idx}
              className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                line.speaker === 'A' ? 'border-teal-200 bg-teal-50/70' : 'border-orange-200 bg-orange-50/70'
              }`}
            >
              <div>
                <p className="text-sm font-bold text-[#162C53]">
                  {line.speaker === 'A' ? `Vai A – ${scenario.roleA}` : `Vai B – ${scenario.roleB}`}
                </p>
                <p className="mt-1 text-lg font-medium text-slate-900">
                  {activeSpeaker === 'both' || activeSpeaker !== line.speaker ? line.text : '💬 (Đến lượt em tự nói lời thoại này!)'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakText(line.text)}
                className="shrink-0 rounded-lg bg-white p-2.5 text-teal-800 border border-slate-200"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {rolePlays.length > 1 && (
            <button
              type="button"
              onClick={() => setRpIdx((i) => i + 1)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-base font-semibold"
            >
              Đổi tình huống
            </button>
          )}
          <button
            type="button"
            onClick={() => onAwardPoint('A', 2, 'Cặp đôi đóng vai tự nhiên (+2 sao)!')}
            className="rounded-lg bg-emerald-700 px-4 py-2 text-base font-bold text-white"
          >
            Thưởng +2 sao cho cặp đóng vai
          </button>
        </div>
      </div>
    );
  }

  // GAME 9: Listen and Speak
  if (gameId === 9) {
    const q = sampleLesson.questions[lsIdx % sampleLesson.questions.length];
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speakText(q.prompt, { rate: lsRate })}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-3 text-base font-bold text-white hover:bg-teal-700"
            >
              <Volume2 className="h-5 w-5" /> Nghe câu hỏi ({lsRate}x)
            </button>
            {([0.75, 1, 1.25] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setLsRate(r)}
                className={`rounded-lg px-3 py-2 text-sm font-bold ${lsRate === r ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700'}`}
              >
                {r}x
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowLsText((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-base font-semibold"
            >
              {showLsText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showLsText ? 'Ẩn lời thoại' : 'Hiện lời thoại kiểm tra'}
            </button>
          </div>
          {showLsText && (
            <div className="rounded-lg bg-slate-50 p-3.5 text-base">
              <p className="font-bold text-[#162C53]">Câu nghe được: {q.prompt}</p>
              <p className="mt-1 text-emerald-800">Câu trả lời gợi ý: {q.modelAnswer}</p>
            </div>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setLsIdx((i) => i + 1);
                setShowLsText(false);
              }}
              className="rounded-lg bg-[#162C53] px-4 py-2 text-base font-semibold text-white"
            >
              Câu nghe tiếp theo →
            </button>
            <button
              type="button"
              onClick={() => onAwardPoint('A', 1, 'Phản xạ Nghe – Nói rõ ràng (+1 sao)!')}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-base font-semibold text-white"
            >
              Xác nhận +1 sao
            </button>
          </div>
        </div>
        <SpeakingRecorder lessonId={`game-9-${level}`} lessonTitle="Listen and Speak" promptText={q.prompt} modelAnswer={q.modelAnswer} />
      </div>
    );
  }

  // GAME 10: Quick Answer
  const qaPrompt = sampleLesson.questions[qaIdx % sampleLesson.questions.length];
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 text-center">
      <div className="mx-auto inline-flex h-24 w-24 items-center justify-center rounded-full border-4 border-orange-500 font-mono text-4xl font-extrabold tabular-nums text-[#162C53]">
        {qaSec}s
      </div>
      <p className="text-2xl font-bold text-[#162C53]">{qaPrompt.prompt}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            setQaSec(10);
            setQaRunning(true);
            speakText(qaPrompt.prompt);
          }}
          className="rounded-lg bg-orange-600 px-5 py-2.5 text-base font-bold text-white hover:bg-orange-700"
        >
          Bắt đầu 10 giây
        </button>
        <button
          type="button"
          onClick={() => {
            setQaRunning(false);
            onAwardPoint('A', 1, 'Đội A trả lời nhanh & chính xác (+1 điểm)!');
            setQaIdx((i) => i + 1);
            setQaSec(10);
          }}
          className="rounded-lg bg-emerald-700 px-5 py-2.5 text-base font-bold text-white"
        >
          +1 Điểm Đội A
        </button>
        <button
          type="button"
          onClick={() => {
            setQaRunning(false);
            onAwardPoint('B', 1, 'Đội B trả lời nhanh & chính xác (+1 điểm)!');
            setQaIdx((i) => i + 1);
            setQaSec(10);
          }}
          className="rounded-lg bg-blue-700 px-5 py-2.5 text-base font-bold text-white"
        >
          +1 Điểm Đội B
        </button>
      </div>
    </div>
  );
};
