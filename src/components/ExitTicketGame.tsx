import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Maximize2,
  Minimize2,
  RotateCcw,
  Shuffle,
  Star,
  Undo2,
  Upload,
  UserPlus,
  Users,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { ExitTicketCard, Lesson, Student } from '../types';
import { db } from '../engines/StorageEngine';
import { parseStudentsFromSpreadsheet } from '../engines/ImportExportEngine';

interface ExitTicketGameProps {
  lesson?: Lesson;
  classId?: string;
}

const CARD_COLORS = [
  'bg-emerald-600 border-emerald-700',
  'bg-blue-600 border-blue-700',
  'bg-orange-500 border-orange-600',
  'bg-teal-600 border-teal-700',
  'bg-indigo-600 border-indigo-700',
  'bg-rose-600 border-rose-700',
  'bg-amber-500 border-amber-600',
  'bg-cyan-600 border-cyan-700',
];

const CHALLENGES = [
  'Speak for 15 seconds about your favourite food or animal!',
  'Name 5 objects you can see in our classroom right now!',
  'Make 2 full sentences using "under" and "next to".',
  'Describe the main character: hair, clothes and feeling!',
  'Mini Role-play: Ask your partner 2 polite questions!',
  'Say 3 words from today’s lesson and spell one of them!',
];

function buildExitCards(count: 12 | 16 | 20 | 24, lesson?: Lesson): ExitTicketCard[] {
  const qs = lesson?.questions || [
    { id: 'd1', prompt: 'What is your favourite animal and why?', hint: '', modelAnswer: '', sentencePattern: '' },
    { id: 'd2', prompt: 'Describe what you are wearing today.', hint: '', modelAnswer: '', sentencePattern: '' },
    { id: 'd3', prompt: 'Tell us 3 things you do after school.', hint: '', modelAnswer: '', sentencePattern: '' },
    { id: 'd4', prompt: 'Ask the teacher one polite English question!', hint: '', modelAnswer: '', sentencePattern: '' },
  ];

  const cards: ExitTicketCard[] = [];
  for (let i = 0; i < count; i++) {
    const mod = i % 6;
    if (mod === 2) {
      const rewardStars = (i % 3) + 1;
      cards.push({
        id: `et-card-${i + 1}`,
        number: i + 1,
        type: 'reward',
        title: `Reward +${rewardStars} Star${rewardStars > 1 ? 's' : ''}`,
        prompt: `Chúc mừng! Thẻ may mắn thưởng ${rewardStars} sao khi giáo viên xác nhận!`,
        starsValue: rewardStars,
        colorClass: CARD_COLORS[i % CARD_COLORS.length],
        flipped: false,
      });
    } else if (mod === 5) {
      cards.push({
        id: `et-card-${i + 1}`,
        number: i + 1,
        type: 'challenge',
        title: 'Speaking Challenge',
        prompt: CHALLENGES[i % CHALLENGES.length],
        starsValue: 2,
        colorClass: CARD_COLORS[i % CARD_COLORS.length],
        flipped: false,
      });
    } else {
      const q = qs[i % qs.length];
      cards.push({
        id: `et-card-${i + 1}`,
        number: i + 1,
        type: 'question',
        title: 'Speaking Question',
        prompt: q.prompt,
        starsValue: 1,
        colorClass: CARD_COLORS[i % CARD_COLORS.length],
        flipped: false,
      });
    }
  }
  return cards;
}

export const ExitTicketGame: React.FC<ExitTicketGameProps> = ({ lesson, classId = 'cls-starters-a' }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [cardCount, setCardCount] = useState<12 | 16 | 20 | 24>(12);
  const [cards, setCards] = useState<ExitTicketCard[]>(() => buildExitCards(12, lesson));
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [pasteInput, setPasteInput] = useState('');
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [undoStack, setUndoStack] = useState<Array<{ studentId: string; delta: number; cardId?: string }>>([]);
  const [sessionSavedMsg, setSessionSavedMsg] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void db.students
      .where('classId')
      .equals(classId)
      .toArray()
      .then((list) => {
        if (list.length > 0) {
          setStudents(list);
        } else {
          void db.students.toArray().then((all) => setStudents(all.slice(0, 12)));
        }
      });
  }, [classId]);

  useEffect(() => {
    setCards(buildExitCards(cardCount, lesson));
    setActiveCardId(null);
  }, [cardCount, lesson?.id]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) || null,
    [students, selectedStudentId]
  );

  const activeCard = useMemo(
    () => cards.find((c) => c.id === activeCardId) || null,
    [cards, activeCardId]
  );

  // Fair no-repeat student picker prioritizing students who haven't participated yet!
  const pickFairStudent = () => {
    if (students.length === 0) return;
    let pool = students.filter((s) => !s.participatedInRound);
    let updatedList = students;
    if (pool.length === 0) {
      // Complete round finished -> reset round flags cleanly
      updatedList = students.map((s) => ({ ...s, participatedInRound: false }));
      setStudents(updatedList);
      pool = updatedList;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setSelectedStudentId(chosen.id);
  };

  const handleCardFlip = (cardId: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, flipped: true } : c))
    );
    setActiveCardId(cardId);
  };

  // Strict manual teacher confirmation: never auto-adds points before teacher clicks!
  const confirmAwardStars = async (starsToAdd: number) => {
    if (!selectedStudent) return;
    const updatedStudents = students.map((s) =>
      s.id === selectedStudent.id
        ? { ...s, stars: s.stars + starsToAdd, participatedInRound: true }
        : s
    );
    setStudents(updatedStudents);
    setUndoStack((prev) => [...prev, { studentId: selectedStudent.id, delta: starsToAdd, cardId: activeCardId || undefined }]);

    if (activeCardId) {
      setCards((prev) =>
        prev.map((c) => (c.id === activeCardId ? { ...c, completedBy: selectedStudent.name } : c))
      );
    }

    const updatedStu = updatedStudents.find((s) => s.id === selectedStudent.id);
    if (updatedStu) {
      await db.students.put(updatedStu);
    }
    setActiveCardId(null);
  };

  const markParticipatedNoStars = async () => {
    if (!selectedStudent) return;
    const updated = students.map((s) =>
      s.id === selectedStudent.id ? { ...s, participatedInRound: true } : s
    );
    setStudents(updated);
    const st = updated.find((s) => s.id === selectedStudent.id);
    if (st) await db.students.put(st);
    setActiveCardId(null);
  };

  const handleUndo = async () => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    setUndoStack((prev) => prev.slice(0, -1));
    const updated = students.map((s) =>
      s.id === last.studentId ? { ...s, stars: Math.max(0, s.stars - last.delta), participatedInRound: false } : s
    );
    setStudents(updated);
    const st = updated.find((s) => s.id === last.studentId);
    if (st) await db.students.put(st);
    if (last.cardId) {
      setCards((prev) => prev.map((c) => (c.id === last.cardId ? { ...c, flipped: false, completedBy: undefined } : c)));
    }
  };

  const handleResetStars = async () => {
    const reset = students.map((s) => ({ ...s, stars: 0, participatedInRound: false }));
    setStudents(reset);
    await db.students.bulkPut(reset);
    setUndoStack([]);
  };

  const handleShuffleCards = () => {
    setCards((prev) =>
      [...prev]
        .sort(() => Math.random() - 0.5)
        .map((c, idx) => ({ ...c, number: idx + 1, flipped: false, completedBy: undefined }))
    );
    setActiveCardId(null);
  };

  const handleAddPastedStudents = async () => {
    const lines = pasteInput
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!lines.length) return;
    const newRecords: Student[] = lines.map((name, i) => ({
      id: `stu-et-${Date.now()}-${i}`,
      classId,
      name,
      stars: 0,
      lessonsCompleted: 0,
      practiceMinutes: 0,
      vocabLearned: 0,
      participatedInRound: false,
      createdAt: Date.now() + i,
    }));
    await db.students.bulkPut(newRecords);
    setStudents((prev) => [...prev, ...newRecords]);
    setPasteInput('');
    setShowAddPanel(false);
  };

  const handleImportSpreadsheet = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const names = await parseStudentsFromSpreadsheet(file);
    if (!names.length) return;
    const newRecords: Student[] = names.map((name, i) => ({
      id: `stu-imp-${Date.now()}-${i}`,
      classId,
      name,
      stars: 0,
      lessonsCompleted: 0,
      practiceMinutes: 0,
      vocabLearned: 0,
      participatedInRound: false,
      createdAt: Date.now() + i,
    }));
    await db.students.bulkPut(newRecords);
    setStudents((prev) => [...prev, ...newRecords]);
  };

  const handleFinishGame = async () => {
    const totalStars = undoStack.reduce((sum, item) => sum + item.delta, 0);
    const participantCount = students.filter((s) => s.participatedInRound).length;
    await db.exitTicketSessions.put({
      id: `et-sess-${Date.now()}`,
      classId,
      lessonId: lesson?.id || 'general',
      lessonTitle: lesson?.title || 'Exit Ticket Game',
      cardCount,
      totalStarsAwarded: totalStars,
      participantCount,
      createdAt: Date.now(),
    });
    setSessionSavedMsg(
      `Đã lưu kết quả buổi Exit Ticket (${participantCount} học sinh tham gia, ${totalStars} sao thưởng được giáo viên xác nhận)!`
    );
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement && containerRef.current) {
      await containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div ref={containerRef} className="space-y-4 rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 sm:p-5">
      {/* Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-2xl font-bold text-[#162C53]">Exit Ticket Game – Lật thẻ đánh giá cuối tiết</h3>
          <p className="text-base text-slate-600">
            Chọn học sinh công bằng không lặp lượt, lật thẻ màu sắc và chỉ cộng sao khi giáo viên xác nhận.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-300 bg-white p-0.5">
            {([12, 16, 20, 24] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCardCount(n)}
                className={`rounded-md px-3 py-1.5 text-sm font-bold ${
                  cardCount === n ? 'bg-[#162C53] text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {n} thẻ
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleShuffleCards}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Shuffle className="h-4 w-4" /> Shuffle Cards
          </button>
          <button
            type="button"
            onClick={pickFairStudent}
            className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-2 text-sm font-bold text-white hover:bg-orange-700"
          >
            <Sparkles className="h-4 w-4" /> Pick a Student
          </button>
          <button
            type="button"
            onClick={() => void handleUndo()}
            disabled={undoStack.length === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" /> Undo
          </button>
          <button
            type="button"
            onClick={() => void handleResetStars()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" /> Reset Stars
          </button>
          <button
            type="button"
            onClick={() => void handleFinishGame()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-bold text-white hover:bg-emerald-800"
          >
            <Trophy className="h-4 w-4" /> Finish Game
          </button>
          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 hover:bg-slate-50"
            aria-label="Toàn màn hình"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {sessionSavedMsg && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-base font-semibold text-emerald-900">
          {sessionSavedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Student Roster Management */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-lg font-bold text-[#162C53]">
              <Users className="h-5 w-5 text-teal-700" /> Học sinh ({students.length})
            </h4>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowAddPanel((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <UserPlus className="h-4 w-4" /> Nhập DS
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <Upload className="h-4 w-4" /> Excel/CSV
                <input type="file" accept=".xlsx,.xls,.csv,.txt" onChange={(e) => void handleImportSpreadsheet(e)} className="hidden" />
              </label>
            </div>
          </div>

          {showAddPanel && (
            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <textarea
                rows={4}
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder="Dán danh sách học sinh (mỗi dòng 1 tên)..."
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-base"
              />
              <button
                type="button"
                onClick={() => void handleAddPastedStudents()}
                className="w-full rounded-lg bg-[#162C53] py-2 text-sm font-bold text-white"
              >
                Thêm vào lớp
              </button>
            </div>
          )}

          {selectedStudent && (
            <div className="rounded-xl border-2 border-orange-400 bg-orange-50 p-3.5">
              <p className="text-sm font-semibold text-orange-800">Học sinh đang lên lượt:</p>
              <p className="text-xl font-bold text-[#162C53]">{selectedStudent.name}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[1, 2, 3].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => void confirmAwardStars(st)}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-bold text-white hover:bg-amber-600"
                  >
                    <Star className="h-4 w-4 fill-white" /> +{st} sao
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => void markParticipatedNoStars()}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-700"
                >
                  Đánh dấu đã gọi
                </button>
              </div>
            </div>
          )}

          <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
            {students.map((stu) => (
              <button
                key={stu.id}
                type="button"
                onClick={() => setSelectedStudentId(stu.id)}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition ${
                  selectedStudentId === stu.id
                    ? 'border-orange-500 bg-orange-50'
                    : stu.participatedInRound
                      ? 'border-emerald-200 bg-emerald-50/50 text-slate-700'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {stu.participatedInRound ? (
                    <Check className="h-4 w-4 shrink-0 text-emerald-700" />
                  ) : (
                    <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300" />
                  )}
                  <span className="truncate text-base font-medium text-slate-900">{stu.name}</span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 font-mono text-base font-bold tabular-nums text-amber-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" /> {stu.stars}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Colorful Flip Card Grid */}
        <div className="space-y-4 lg:col-span-8">
          {activeCard && (
            <div className="rounded-xl border-2 border-[#162C53] bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-teal-800">
                  Thẻ #{activeCard.number} · {activeCard.type === 'question' ? 'Câu hỏi Speaking' : activeCard.type === 'reward' ? 'Thẻ Thưởng Sao' : 'Thử thách 15 giây'}
                </span>
                <span className="text-sm font-semibold text-amber-700">
                  Gợi ý thưởng: +{activeCard.starsValue} sao (Cần giáo viên xác nhận)
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold text-[#162C53]">{activeCard.prompt}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!selectedStudent}
                  onClick={() => void confirmAwardStars(activeCard.starsValue)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-base font-bold text-white hover:bg-emerald-800 disabled:opacity-40"
                >
                  <Star className="h-5 w-5 fill-amber-300 text-amber-300" />
                  Xác nhận thưởng +{activeCard.starsValue} sao cho {selectedStudent ? selectedStudent.name : '(Hãy chọn học sinh)'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCardId(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-base font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Đóng thẻ
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {cards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardFlip(card.id)}
                className="perspective-1000 group h-32 w-full text-left focus:outline-none"
              >
                <div
                  className={`transform-style-3d relative h-full w-full transition-transform duration-500 ${
                    card.flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Card Front */}
                  <div
                    className={`backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-xl border-b-4 text-white shadow-sm ${card.colorClass}`}
                  >
                    <span className="text-3xl font-extrabold tabular-nums">{card.number}</span>
                    <span className="mt-1 text-sm font-semibold opacity-90">Lật thẻ</span>
                  </div>

                  {/* Card Back */}
                  <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-xl border-2 border-[#162C53] bg-white p-2.5 text-slate-900">
                    <span className="text-xs font-bold text-teal-800">
                      #{card.number} · {card.type === 'reward' ? `★ +${card.starsValue}` : card.type === 'challenge' ? 'Challenge' : 'Question'}
                    </span>
                    <p className="line-clamp-3 text-xs font-semibold text-slate-800">{card.prompt}</p>
                    <span className="truncate text-xs text-emerald-700">
                      {card.completedBy ? `✓ ${card.completedBy}` : 'Bấm xem lớn'}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
