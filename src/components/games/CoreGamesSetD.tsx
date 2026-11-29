import React, { useState } from 'react';
import { Award, CheckCircle2, Volume2 } from 'lucide-react';
import type { CambridgeLevel } from '../../types';
import { speakText } from '../../engines/SpeakingEngine';

interface CoreGamesSetDProps {
  gameId: number; // 31..40
  level: CambridgeLevel;
  onAwardPoint: (team: 'A' | 'B', delta: number, msg: string) => void;
}

const CLOZE_TEXT = {
  parts: [
    'Modern high schools are encouraging students to take part in ',
    ' projects that protect biodiversity. By planting trees and reducing waste, young people ',
    ' valuable teamwork skills while keeping their community ',
    '.',
  ],
  blanks: [
    { options: ['sustainable', 'sustain', 'sustainably'], answer: 'sustainable' },
    { options: ['develop', 'developing', 'developed'], answer: 'develop' },
    { options: ['livable', 'live', 'livingly'], answer: 'livable' },
  ],
};

const SYN_ANT_ITEMS = [
  { mode: 'CLOSEST (Đồng nghĩa)', word: 'preserve', sentence: 'We must PRESERVE ancient monuments.', options: ['protect', 'destroy', 'ignore', 'forget'], answer: 'protect' },
  { mode: 'OPPOSITE (Trái nghĩa)', word: 'peaceful', sentence: 'The village is very PEACEFUL at dawn.', options: ['noisy', 'quiet', 'calm', 'gentle'], answer: 'noisy' },
  { mode: 'CLOSEST (Đồng nghĩa)', word: 'resilience', sentence: 'Her RESILIENCE inspired the entire class.', options: ['perseverance', 'weakness', 'laziness', 'hesitation'], answer: 'perseverance' },
];

const IDIOM_ITEMS = [
  { idiom: 'Break the ice', context: 'A quick warm-up game helps break the ice on the first day of class.', options: ['Make people feel relaxed and start talking', 'Freeze water for drinks', 'Cancel the lesson early'], answer: 'Make people feel relaxed and start talking' },
  { idiom: 'Once in a blue moon', context: 'He lives abroad, so we only meet once in a blue moon.', options: ['Very rarely', 'Every single morning', 'At midnight only'], answer: 'Very rarely' },
  { idiom: 'Go the extra mile', context: 'Our teacher always goes the extra mile to help students speak confidently.', options: ['Make an extra effort beyond expectations', 'Run a marathon every week', 'Move to another town'], answer: 'Make an extra effort beyond expectations' },
];

const ESSAY_SENTENCES = [
  { id: 'c', text: 'First, electric public transit drastically reduces urban carbon emissions.' },
  { id: 'a', text: 'Designing green cities is essential for a healthy twenty-first century.' },
  { id: 'd', text: 'In conclusion, combining clean transport and parks makes cities truly livable.' },
  { id: 'b', text: 'Second, rooftop gardens lower temperatures and improve residents’ well-being.' },
];
const CORRECT_ESSAY_ORDER = ['a', 'c', 'b', 'd'];

const CAREER_PITCH_PROMPTS = [
  'Tell me about one strength that helps you collaborate effectively in a team.',
  'Why is fluent English communication valuable for your dream career?',
  'Describe a school project you are proud of and what you learned from it.',
];

const CAMBRIDGE_SPRINT_QUIZ = [
  { tag: 'A2 KET / B1 PET', q: 'The artisan showed us how ___ traditional bamboo baskets.', options: ['to weave', 'weaving', 'weave', 'woven'], answer: 'to weave' },
  { tag: 'B2 FCE / C1 CAE', q: 'While she ___ her research paper, she received an international fellowship.', options: ['was writing', 'writes', 'has written', 'will write'], answer: 'was writing' },
  { tag: 'Cambridge Eco-City', q: 'Which energy source is 100% renewable and produces zero exhaust?', options: ['Solar & wind power', 'Coal burning', 'Diesel fuel', 'Heavy oil'], answer: 'Solar & wind power' },
];

const PRESENTATION_OPENERS = [
  { style: 'Hook Question', text: 'Have you ever imagined walking through a city with zero traffic noise and gardens on every roof?' },
  { style: 'Surprising Fact', text: 'Did you know that planting shade trees along streets can cool neighbourhood air by up to four degrees?' },
  { style: 'Personal Story', text: 'Last month, our class ran a zero-plastic week and discovered how small daily habits spark big change.' },
];

const PEER_BINGO_CELLS = [
  'Clear Pronunciation',
  'Confident Eye Contact',
  'Complete Sentences',
  'Good Linking Words',
  'Natural Intonation',
  'Unit Vocabulary Used',
  'Polite Greeting',
  'Clear Loud Voice',
  'Great Example Given',
];

export const CoreGamesSetD: React.FC<CoreGamesSetDProps> = ({ gameId, onAwardPoint }) => {
  const [idx, setIdx] = useState(0);
  const [clozePicks, setClozePicks] = useState<string[]>(['', '', '']);
  const [essayOrder, setEssayOrder] = useState<string[]>([]);
  const [checkedCells, setCheckedCells] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  // Game 31: Cloze Passage Challenge
  if (gameId === 31) {
    const checkCloze = () => {
      const score = CLOZE_TEXT.blanks.filter((b, i) => clozePicks[i] === b.answer).length;
      if (score === 3) {
        setMsg('Tuyệt đối 3/3! Hoàn thành đoạn đọc điền chuẩn định dạng đề thi.');
        onAwardPoint('A', 3, 'Đạt 3/3 Cloze Passage (+3 sao)');
      } else {
        setMsg(`Đúng ${score}/3 chỗ trống. Đáp án chuẩn: sustainable – develop – livable.`);
      }
    };
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <p className="text-lg leading-9 text-slate-900 dark:text-slate-100">
          {CLOZE_TEXT.parts[0]}
          <select
            value={clozePicks[0]}
            onChange={(e) => setClozePicks([e.target.value, clozePicks[1], clozePicks[2]])}
            className="mx-1 px-2.5 py-1 rounded-lg border border-indigo-400 bg-indigo-50 dark:bg-indigo-950 font-bold text-indigo-900 dark:text-indigo-200"
          >
            <option value="">(1)</option>
            {CLOZE_TEXT.blanks[0].options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          {CLOZE_TEXT.parts[1]}
          <select
            value={clozePicks[1]}
            onChange={(e) => setClozePicks([clozePicks[0], e.target.value, clozePicks[2]])}
            className="mx-1 px-2.5 py-1 rounded-lg border border-indigo-400 bg-indigo-50 dark:bg-indigo-950 font-bold text-indigo-900 dark:text-indigo-200"
          >
            <option value="">(2)</option>
            {CLOZE_TEXT.blanks[1].options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          {CLOZE_TEXT.parts[2]}
          <select
            value={clozePicks[2]}
            onChange={(e) => setClozePicks([clozePicks[0], clozePicks[1], e.target.value])}
            className="mx-1 px-2.5 py-1 rounded-lg border border-indigo-400 bg-indigo-50 dark:bg-indigo-950 font-bold text-indigo-900 dark:text-indigo-200"
          >
            <option value="">(3)</option>
            {CLOZE_TEXT.blanks[2].options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          {CLOZE_TEXT.parts[3]}
        </p>
        <button type="button" onClick={checkCloze} className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">
          Chấm điểm Cloze Passage
        </button>
        {msg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{msg}</p>}
      </div>
    );
  }

  // Game 32: Synonym / Antonym Duel
  if (gameId === 32) {
    const item = SYN_ANT_ITEMS[idx % SYN_ANT_ITEMS.length];
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <p className="text-sm font-bold uppercase text-indigo-700 dark:text-indigo-400">{item.mode}</p>
        <p className="text-xl font-bold text-slate-900 dark:text-white">{item.sentence}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {item.options.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => {
                if (o === item.answer) {
                  setMsg(`Chính xác! "${o}" khớp yêu cầu ${item.mode}.`);
                  onAwardPoint('A', 2, `Chọn đúng "${o}" (+2 sao)`);
                } else {
                  setMsg('Chưa khớp — đọc kỹ yêu cầu Đồng nghĩa hay Trái nghĩa nhé.');
                }
              }}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-slate-900 dark:text-white hover:border-indigo-500"
            >
              {o}
            </button>
          ))}
        </div>
        {msg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{msg}</p>}
        <button type="button" onClick={() => { setIdx((i) => i + 1); setMsg(null); }} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
          Câu tiếp theo →
        </button>
      </div>
    );
  }

  // Game 33: Idiom Detective
  if (gameId === 33) {
    const item = IDIOM_ITEMS[idx % IDIOM_ITEMS.length];
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h3 className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">“{item.idiom}”</h3>
        <p className="text-base italic text-slate-700 dark:text-slate-300">{item.context}</p>
        <div className="space-y-2">
          {item.options.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => {
                if (o === item.answer) {
                  setMsg(`Chính xác! "${item.idiom}" có nghĩa là: ${o}.`);
                  onAwardPoint('A', 2, `Giải mã đúng thành ngữ "${item.idiom}" (+2 sao)`);
                } else {
                  setMsg('Chưa đúng nghĩa bóng — đọc lại ngữ cảnh câu mẫu nhé.');
                }
              }}
              className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-left font-semibold text-slate-900 dark:text-white hover:border-indigo-500"
            >
              {o}
            </button>
          ))}
        </div>
        {msg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{msg}</p>}
        <button type="button" onClick={() => { setIdx((i) => i + 1); setMsg(null); }} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
          Thành ngữ tiếp theo →
        </button>
      </div>
    );
  }

  // Game 34: Essay Outline Architect
  if (gameId === 34) {
    const toggleSentence = (id: string) => {
      setEssayOrder((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };
    const checkOrder = () => {
      if (essayOrder.join('-') === CORRECT_ESSAY_ORDER.join('-')) {
        setMsg('Tuyệt vời! Bố cục đoạn văn học thuật hoàn toàn mạch lạc (Topic -> First -> Second -> Conclusion).');
        onAwardPoint('A', 3, 'Sắp xếp đoạn văn Cambridge Writing chuẩn xác (+3 sao)');
      } else {
        setMsg('Thứ tự chưa chuẩn. Gợi ý: Mở đoạn (Designing green cities...) -> First -> Second -> In conclusion.');
      }
    };
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          Bấm lần lượt 4 câu theo đúng thứ tự Mở đoạn → Thân đoạn 1 → Thân đoạn 2 → Kết đoạn:
        </p>
        <div className="space-y-2">
          {ESSAY_SENTENCES.map((s) => {
            const pos = essayOrder.indexOf(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSentence(s.id)}
                className={`w-full p-4 rounded-xl border text-left flex items-center gap-3 ${
                  pos >= 0
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-950 dark:text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                }`}
              >
                <span className="w-7 h-7 rounded-lg bg-indigo-700 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {pos >= 0 ? pos + 1 : '?'}
                </span>
                <span className="font-medium">{s.text}</span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={checkOrder} className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">
            Kiểm tra thứ tự
          </button>
          <button type="button" onClick={() => { setEssayOrder([]); setMsg(null); }} className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold">
            Chọn lại
          </button>
        </div>
        {msg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{msg}</p>}
      </div>
    );
  }

  // Game 35 & 39: Career Pitch Arena / Presentation Opener Lab
  if (gameId === 35 || gameId === 39) {
    const isCareer = gameId === 35;
    const prompt = isCareer
      ? CAREER_PITCH_PROMPTS[idx % CAREER_PITCH_PROMPTS.length]
      : PRESENTATION_OPENERS[idx % PRESENTATION_OPENERS.length].text;
    const tag = isCareer ? 'Interview Pitch Card' : PRESENTATION_OPENERS[idx % PRESENTATION_OPENERS.length].style;
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">{tag}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white leading-snug">“{prompt}”</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => speakText(prompt)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
            <Volume2 className="w-4 h-4" /> Nghe mẫu giọng chuẩn
          </button>
          <button type="button" onClick={() => onAwardPoint('A', 3, 'Hoàn thành phần trình bày tự tin (+3 sao)')} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">
            <Award className="w-4 h-4" /> Xác nhận hoàn thành (+3 sao Đội A)
          </button>
          <button type="button" onClick={() => setIdx((i) => i + 1)} className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm">
            Đổi thẻ khác →
          </button>
        </div>
      </div>
    );
  }

  // Game 40: Peer Feedback Bingo
  if (gameId === 40) {
    const toggleCell = (cell: string) => {
      setCheckedCells((prev) => {
        const next = prev.includes(cell) ? prev.filter((c) => c !== cell) : [...prev, cell];
        if (next.length >= 3 && prev.length < 3) {
          onAwardPoint('A', 3, 'Peer Feedback Bingo! Tặng 3 sao khen ngợi bạn nói xuất sắc!');
        }
        return next;
      });
    };
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <p className="text-base font-semibold text-slate-700 dark:text-slate-300">
          Nghe bạn trình bày và chạm chọn ít nhất 3 điểm mạnh bạn đạt được để tặng Bingo khen ngợi:
        </p>
        <div className="grid grid-cols-3 gap-3">
          {PEER_BINGO_CELLS.map((cell) => {
            const on = checkedCells.includes(cell);
            return (
              <button
                key={cell}
                type="button"
                onClick={() => toggleCell(cell)}
                className={`p-4 rounded-xl border font-bold text-sm text-center transition-colors ${
                  on
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                }`}
              >
                {on && <CheckCircle2 className="w-4 h-4 mx-auto mb-1" />}
                {cell}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Games 36, 37, 38: Cambridge Topic Quiz / KET-PET Sprint / FCE-CAE Blitz
  const quiz = CAMBRIDGE_SPRINT_QUIZ[idx % CAMBRIDGE_SPRINT_QUIZ.length];
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
      <p className="text-xs font-bold uppercase text-teal-700 dark:text-teal-400">{quiz.tag}</p>
      <p className="text-xl font-bold text-slate-900 dark:text-white">{quiz.q}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {quiz.options.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => {
              if (o === quiz.answer) {
                setMsg(`Chính xác! Đáp án "${o}".`);
                onAwardPoint('A', 2, `Ghi điểm nhanh (+2 sao)`);
              } else {
                setMsg(`Chưa đúng — đáp án đúng là "${quiz.answer}".`);
              }
            }}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-left font-semibold text-slate-900 dark:text-white hover:border-indigo-500"
          >
            {o}
          </button>
        ))}
      </div>
      {msg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{msg}</p>}
      <button type="button" onClick={() => { setIdx((i) => i + 1); setMsg(null); }} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
        Câu tiếp theo →
      </button>
    </div>
  );
};
