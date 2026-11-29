import React, { useState } from 'react';
import { CheckCircle2, Sparkles, Volume2 } from 'lucide-react';
import type { CambridgeLevel } from '../../types';
import { speakText } from '../../engines/SpeakingEngine';

interface CoreGamesSetCProps {
  gameId: number; // 21..30
  level: CambridgeLevel;
  onAwardPoint: (team: 'A' | 'B', delta: number, msg: string) => void;
}

const GRAMMAR_ITEMS = [
  { stem: 'Today my sister ___ for an exam, so I am cooking dinner.', options: ['is studying', 'studies', 'studied', 'study'], answer: 'is studying', explain: 'Tình huống tạm thời diễn ra hôm nay dùng Hiện tại tiếp diễn.' },
  { stem: 'Solar panels are used for ___ clean electricity.', options: ['generating', 'generate', 'generated', 'to generating'], answer: 'generating', explain: 'Sau giới từ "for" dùng V-ing.' },
  { stem: 'If tourists respected nature, coral reefs ___ healthier.', options: ['would stay', 'will stay', 'stayed', 'stay'], answer: 'would stay', explain: 'Câu điều kiện loại 2: If + V2/ed, S + would + V.' },
  { stem: 'Trang An was the first site in Southeast Asia ___ a mixed UNESCO heritage.', options: ['to be recognised', 'recognising', 'recognised to', 'be recognised'], answer: 'to be recognised', explain: 'Rút gọn mệnh đề quan hệ bị động sau "the first": to be + V3/ed.' },
];

const REWRITE_ITEMS = [
  { original: 'Students collect plastic bottles every Friday.', cue: 'Plastic bottles ...', answer: 'Plastic bottles are collected every Friday.', explain: 'Bị động hiện tại đơn: are + V3/ed.' },
  { original: 'Could you tell me where I should buy conical hats?', cue: 'Could you tell me where ...', answer: 'Could you tell me where to buy conical hats?', explain: 'Từ hỏi + to-V rút gọn mệnh đề danh từ.' },
  { original: 'A mentor reviewed Lan’s résumé yesterday.', cue: 'Lan got her résumé ...', answer: 'Lan got her résumé reviewed yesterday.', explain: 'Bị động sai khiến: get + O(vật) + V3/ed.' },
];

const STRESS_ITEMS = [
  { prompt: 'Chọn từ có vị trí TRỌNG ÂM KHÁC với 3 từ còn lại:', options: ['internet', 'heritage', 'invention', 'family'], answer: 'invention', explain: 'in-VEN-tion nhấn âm 2; ba từ còn lại nhấn âm 1.' },
  { prompt: 'Chọn từ có phần NGUYÊN ÂM khác với 3 từ còn lại:', options: ['breadwinner', 'clean', 'peaceful', 'green'], answer: 'breadwinner', explain: 'breadwinner đọc /e/, còn clean/peaceful/green đọc /iː/.' },
  { prompt: 'Chọn từ có vị trí TRỌNG ÂM KHÁC với 3 từ còn lại:', options: ['variety', 'adaptability', 'solidarity', 'comfortable'], answer: 'comfortable', explain: 'COM-for-ta-ble nhấn âm 1; ba từ còn lại nhấn trước hậu tố -ity.' },
];

const DICTATION_ITEMS = [
  { full: 'Sharing household chores strengthens family bonds.', blank: 'Sharing household chores ___ family bonds.', answer: 'strengthens' },
  { full: 'Renewable energy helps lower our carbon footprint.', blank: 'Renewable energy helps lower our carbon ___.', answer: 'footprint' },
  { full: 'Digital tools work best when paired with critical thinking.', blank: 'Digital tools work best when paired with ___ thinking.', answer: 'critical' },
];

const DEBATE_TOPICS = [
  { topic: 'Should high school students use AI assistants for daily homework?', pro: 'Personalises explanations and gives instant pronunciation feedback.', con: 'Over-reliance can weaken independent critical thinking.' },
  { topic: 'Should city centres become completely car-free pedestrian zones?', pro: 'Cuts urban air pollution and makes streets safer for cyclists.', con: 'Requires strong electric public transport before banning cars.' },
  { topic: 'Should all schools require students to join weekly eco clean-ups?', pro: 'Builds lifelong environmental responsibility through hands-on action.', con: 'Must balance with study schedules and safety supervision.' },
];

const HEADLINE_ITEMS = [
  {
    passage: 'More than forty Vietnamese high schools have installed rooftop solar panels this year, reducing daytime electricity costs by nearly thirty percent while turning rooftops into hands-on STEM labs.',
    options: ['Solar Rooftops Cut Costs and Boost STEM Learning', 'Schools Ban Daytime Electricity Completely', 'Students Stop Studying Science Outdoors', 'Rainy Weather Closes Rooftops'],
    answer: 'Solar Rooftops Cut Costs and Boost STEM Learning',
  },
  {
    passage: 'Young craft artisans in Bat Trang are combining traditional clay-spinning techniques with bilingual QR audio stories, attracting thousands of international visitors every month.',
    options: ['Digital Storytelling Revitalises Traditional Pottery Village', 'Pottery Villages Replace Clay with Plastic', 'Tourists No Longer Visit Craft Villages', 'QR Codes Replace All Art Teachers'],
    answer: 'Digital Storytelling Revitalises Traditional Pottery Village',
  },
];

const ERROR_ITEMS = [
  { sentence: 'The smart city [looks] [beautifully] with its [rooftop gardens] and [cycle lanes].', options: ['looks', 'beautifully', 'rooftop gardens', 'cycle lanes'], answer: 'beautifully', fix: 'beautiful (sau linking verb "looks" dùng tính từ).' },
  { sentence: 'As soon as the rain [will stop], our class [will plant] twenty [native trees] in [the yard].', options: ['will stop', 'will plant', 'native trees', 'the yard'], answer: 'will stop', fix: 'stops (mệnh đề thời gian As soon as chia Hiện tại đơn).' },
  { sentence: 'Participating in [ASEAN forums] [help] teenagers [broaden] their [cultural horizons].', options: ['ASEAN forums', 'help', 'broaden', 'cultural horizons'], answer: 'help', fix: 'helps (chủ ngữ danh động từ V-ing chia động từ số ít).' },
];

const PHRASAL_ITEMS = [
  { sentence: 'Village elders ___ traditional weaving techniques to younger generations.', options: ['pass down', 'turn off', 'run out of', 'look up'], answer: 'pass down', explain: 'pass down = truyền lại qua thế hệ.' },
  { sentence: 'To lower electricity bills, families should ___ single-use plastics and wasted power.', options: ['cut down on', 'get on with', 'bring up', 'take after'], answer: 'cut down on', explain: 'cut down on = cắt giảm.' },
  { sentence: 'If you don’t know an academic word, ___ it ___ in a bilingual dictionary.', options: ['look ... up', 'give ... up', 'turn ... down', 'put ... off'], answer: 'look ... up', explain: 'look up = tra cứu.' },
];

const COLLOCATION_ITEMS = [
  { stem: 'Cycling to school is an easy way to reduce your ___.', options: ['carbon footprint', 'carbon shoe', 'carbon mark', 'carbon step'], answer: 'carbon footprint' },
  { stem: 'Employers value candidates who demonstrate strong ___.', options: ['critical thinking', 'heavy thinking', 'fast brain', 'hard mind'], answer: 'critical thinking' },
  { stem: 'In an AI-driven economy, ___ keeps professionals adaptable.', options: ['lifelong learning', 'long-time school', 'forever study', 'endless class'], answer: 'lifelong learning' },
];

const INFERENCE_ITEMS = [
  {
    passage: 'When Minh’s town replaced diesel buses with quiet electric shuttles and shaded walkways, twice as many students began commuting without cars within six months.',
    question: 'What can be inferred from the passage?',
    options: [
      'Clean, comfortable infrastructure encourages sustainable student commuting.',
      'Students were forbidden from owning bicycles.',
      'Diesel buses were faster than electric shuttles.',
      'Nobody lived near the schools.',
    ],
    answer: 'Clean, comfortable infrastructure encourages sustainable student commuting.',
  },
];

export const CoreGamesSetC: React.FC<CoreGamesSetCProps> = ({ gameId, onAwardPoint }) => {
  const [idx, setIdx] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const next = (len: number) => {
    setIdx((i) => (i + 1) % len);
    setTextInput('');
    setResultMsg(null);
  };

  // Game 21: Grammar Builder
  if (gameId === 21) {
    const item = GRAMMAR_ITEMS[idx % GRAMMAR_ITEMS.length];
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <p className="text-xl font-bold text-slate-900 dark:text-white">{item.stem}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {item.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                if (opt === item.answer) {
                  setResultMsg(`Chính xác! ${item.explain}`);
                  onAwardPoint('A', 2, `Đúng cấu trúc "${opt}" (+2 sao)`);
                } else {
                  setResultMsg(`Chưa đúng. Gợi ý: ${item.explain}`);
                }
              }}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-500 text-left font-semibold text-slate-900 dark:text-white"
            >
              {opt}
            </button>
          ))}
        </div>
        {resultMsg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{resultMsg}</p>}
        <button type="button" onClick={() => next(GRAMMAR_ITEMS.length)} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
          Câu tiếp theo →
        </button>
      </div>
    );
  }

  // Game 22: Sentence Transformer
  if (gameId === 22) {
    const item = REWRITE_ITEMS[idx % REWRITE_ITEMS.length];
    const check = () => {
      const norm = (s: string) => s.trim().toLowerCase().replace(/[.,!?’']/g, '').replace(/\s+/g, ' ');
      if (norm(textInput) === norm(item.answer)) {
        setResultMsg(`Xuất sắc! ${item.explain}`);
        onAwardPoint('A', 3, 'Viết lại câu chính xác (+3 sao)');
      } else {
        setResultMsg(`Đáp án chuẩn: ${item.answer} (${item.explain})`);
      }
    };
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <p className="text-lg font-bold text-slate-900 dark:text-white">Câu gốc: {item.original}</p>
        <p className="text-base font-semibold text-indigo-700 dark:text-indigo-400">Viết tiếp: {item.cue}</p>
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Nhập câu hoàn chỉnh..."
          className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
        />
        <div className="flex gap-2">
          <button type="button" onClick={check} className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm">
            Kiểm tra
          </button>
          <button type="button" onClick={() => next(REWRITE_ITEMS.length)} className="px-4 py-2.5 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
            Câu tiếp theo →
          </button>
        </div>
        {resultMsg && <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{resultMsg}</p>}
      </div>
    );
  }

  // Game 23: Stress & Sound Match
  if (gameId === 23) {
    const item = STRESS_ITEMS[idx % STRESS_ITEMS.length];
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <p className="text-lg font-bold text-slate-900 dark:text-white">{item.prompt}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {item.options.map((w) => (
            <div key={w} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col gap-2 bg-slate-50 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => speakText(w, { lang: 'en-GB', rate: 0.9 })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 dark:text-indigo-400"
              >
                <Volume2 className="w-4 h-4" /> Nghe
              </button>
              <button
                type="button"
                onClick={() => {
                  if (w === item.answer) {
                    setResultMsg(`Chính xác! ${item.explain}`);
                    onAwardPoint('A', 2, `Chọn đúng từ khác biệt "${w}" (+2 sao)`);
                  } else {
                    setResultMsg(`Chưa đúng. ${item.explain}`);
                  }
                }}
                className="text-lg font-bold text-slate-900 dark:text-white text-left hover:text-indigo-600"
              >
                {w}
              </button>
            </div>
          ))}
        </div>
        {resultMsg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{resultMsg}</p>}
        <button type="button" onClick={() => next(STRESS_ITEMS.length)} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
          Lượt tiếp theo →
        </button>
      </div>
    );
  }

  // Game 24: Listening Dictation Sprint
  if (gameId === 24) {
    const item = DICTATION_ITEMS[idx % DICTATION_ITEMS.length];
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <button
          type="button"
          onClick={() => speakText(item.full, { lang: 'en-GB', rate: 0.95 })}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-semibold"
        >
          <Volume2 className="w-5 h-5" /> Nghe câu tiếng Anh mẫu
        </button>
        <p className="text-lg font-semibold text-slate-900 dark:text-white">{item.blank}</p>
        <input
          type="text"
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="Gõ từ còn thiếu em nghe được..."
          className="w-full max-w-md px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              if (textInput.trim().toLowerCase() === item.answer.toLowerCase()) {
                setResultMsg(`Chính xác! Câu đầy đủ: "${item.full}"`);
                onAwardPoint('A', 2, `Nghe đúng từ "${item.answer}" (+2 sao)`);
              } else {
                setResultMsg(`Từ đúng là "${item.answer}". Câu đầy đủ: "${item.full}"`);
              }
            }}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm"
          >
            Kiểm tra
          </button>
          <button type="button" onClick={() => next(DICTATION_ITEMS.length)} className="px-4 py-2.5 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
            Câu tiếp theo →
          </button>
        </div>
        {resultMsg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{resultMsg}</p>}
      </div>
    );
  }

  // Game 25: Debate Pros & Cons
  if (gameId === 25) {
    const item = DEBATE_TOPICS[idx % DEBATE_TOPICS.length];
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{item.topic}</h3>
          <button type="button" onClick={() => speakText(item.topic)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-indigo-700">
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2">
            <p className="font-bold text-emerald-900 dark:text-emerald-300">Đội A – Ủng hộ (PRO)</p>
            <p className="text-sm text-emerald-950 dark:text-emerald-100">{item.pro}</p>
            <button type="button" onClick={() => onAwardPoint('A', 3, 'Đội A lập luận thuyết phục (+3 sao)')} className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold">
              +3 sao Đội A
            </button>
          </div>
          <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-2">
            <p className="font-bold text-blue-900 dark:text-blue-300">Đội B – Phản biện (CON)</p>
            <p className="text-sm text-blue-950 dark:text-blue-100">{item.con}</p>
            <button type="button" onClick={() => onAwardPoint('B', 3, 'Đội B phản biện sắc bén (+3 sao)')} className="px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold">
              +3 sao Đội B
            </button>
          </div>
        </div>
        <button type="button" onClick={() => next(DEBATE_TOPICS.length)} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
          Đổi chủ đề tranh biện →
        </button>
      </div>
    );
  }

  // Game 26: Headline Summarizer
  if (gameId === 26) {
    const item = HEADLINE_ITEMS[idx % HEADLINE_ITEMS.length];
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <p className="text-[17px] leading-relaxed p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100">
          {item.passage}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {item.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                if (opt === item.answer) {
                  setResultMsg('Chính xác! Tiêu đề bao quát trọn vẹn ý chính đoạn tin.');
                  onAwardPoint('A', 2, 'Chọn đúng tiêu đề chính (+2 sao)');
                } else {
                  setResultMsg('Chưa sát ý chính — hãy đọc lại 2 thông tin trọng tâm trong đoạn.');
                }
              }}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-left font-semibold text-slate-900 dark:text-white hover:border-indigo-500"
            >
              {opt}
            </button>
          ))}
        </div>
        {resultMsg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{resultMsg}</p>}
        <button type="button" onClick={() => next(HEADLINE_ITEMS.length)} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
          Bản tin tiếp theo →
        </button>
      </div>
    );
  }

  // Game 27: Error Spotter
  if (gameId === 27) {
    const item = ERROR_ITEMS[idx % ERROR_ITEMS.length];
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <p className="text-lg font-bold text-slate-900 dark:text-white">{item.sentence}</p>
        <div className="flex flex-wrap gap-2">
          {item.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                if (opt === item.answer) {
                  setResultMsg(`Chính xác! Sửa thành: ${item.fix}`);
                  onAwardPoint('A', 2, `Phát hiện đúng lỗi "${opt}" (+2 sao)`);
                } else {
                  setResultMsg(`"${opt}" đúng ngữ pháp rồi — hãy tìm cụm khác!`);
                }
              }}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold text-slate-900 dark:text-white hover:border-rose-500"
            >
              {opt}
            </button>
          ))}
        </div>
        {resultMsg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{resultMsg}</p>}
        <button type="button" onClick={() => next(ERROR_ITEMS.length)} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
          Câu tiếp theo →
        </button>
      </div>
    );
  }

  // Game 28: Phrasal Verb Bridge & Game 29: Academic Collocation Lab
  if (gameId === 28 || gameId === 29) {
    const list = gameId === 28 ? PHRASAL_ITEMS : COLLOCATION_ITEMS;
    const item = list[idx % list.length];
    const promptText = 'sentence' in item ? item.sentence : item.stem;
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <p className="text-xl font-bold text-slate-900 dark:text-white">{promptText}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {item.options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                if (opt === item.answer) {
                  setResultMsg(`Chính xác! "${opt}" là kết hợp chuẩn.`);
                  onAwardPoint('A', 2, `Ghép đúng "${opt}" (+2 sao)`);
                } else {
                  setResultMsg('Chưa tự nhiên — hãy thử phương án khác.');
                }
              }}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-left font-semibold text-slate-900 dark:text-white hover:border-indigo-500"
            >
              {opt}
            </button>
          ))}
        </div>
        {resultMsg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{resultMsg}</p>}
        <button type="button" onClick={() => next(list.length)} className="px-4 py-2 rounded-xl bg-indigo-700 text-white font-semibold text-sm">
          Câu tiếp theo →
        </button>
      </div>
    );
  }

  // Game 30: Reading Inference Vault
  const inf = INFERENCE_ITEMS[idx % INFERENCE_ITEMS.length];
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
      <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold text-sm">
        <Sparkles className="w-4 h-4" /> Reading Inference Challenge
      </div>
      <p className="text-[17px] leading-relaxed p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100">
        {inf.passage}
      </p>
      <p className="font-bold text-slate-900 dark:text-white">{inf.question}</p>
      <div className="space-y-2">
        {inf.options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => {
              if (opt === inf.answer) {
                setResultMsg('Mở khóa rương thành công! Suy luận hoàn toàn có căn cứ.');
                onAwardPoint('A', 3, 'Giải mã suy luận đọc hiểu (+3 sao)');
              } else {
                setResultMsg('Không có căn cứ trong bài — hãy đọc kỹ lại nhé.');
              }
            }}
            className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-left font-medium text-slate-900 dark:text-white hover:border-indigo-500 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{opt}</span>
          </button>
        ))}
      </div>
      {resultMsg && <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{resultMsg}</p>}
    </div>
  );
};
