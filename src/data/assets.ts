import type { CambridgeLevel, CambridgePart, EducationStage, GradeId } from '../types';

export const GENERATED_ILLUSTRATIONS = {
  // Existing 6 bespoke Cambridge illustrations
  heroClassroom: '/src/assets/images/hero_classroom_speaking_1795937620102.jpg',
  startersPark: '/src/assets/images/starters_park_scene_1795937620065.jpg',
  moversBeach: '/src/assets/images/movers_beach_scene_1795937621323.jpg',
  moversStory: '/src/assets/images/movers_story_adventure_1795937621880.jpg',
  flyersMuseum: '/src/assets/images/flyers_museum_scene_1795937623867.jpg',
  flyersStory: '/src/assets/images/flyers_story_camping_1795937623834.jpg',
  // Upgraded 6 age-differentiated 3D/editorial illustrations
  thptHeroClassroom: '/src/assets/images/thpt_hero_modern_classroom_1795954716930.jpg',
  thptFutureCity: '/src/assets/images/thpt_career_ai_future_city_1795954717591.jpg',
  thcsNeighbourhood: '/src/assets/images/thcs_stylized_neighbourhood_1795954719593.jpg',
  primaryClassroomIndoor: '/src/assets/images/primary_cartoon_classroom_indoor_1795954720805.jpg',
  primaryKitchenBreakfast: '/src/assets/images/primary_cartoon_kitchen_breakfast_1795954721143.jpg',
  primarySunnyPark: '/src/assets/images/primary_cartoon_sunny_park_1795954721478.jpg',
} as const;

export const STAGE_CONFIG: Record<
  EducationStage,
  {
    id: EducationStage;
    label: string;
    shortLabel: string;
    subtitle: string;
    grades: Array<{ id: GradeId; label: string; shortLabel: string; cefr: string; examBadge?: string }>;
    accentText: string;
    accentBg: string;
    accentBorder: string;
    heroImage: string;
  }
> = {
  primary: {
    id: 'primary',
    label: 'Tiểu học',
    shortLabel: 'TIỂU HỌC',
    subtitle: 'Tiếng Anh lớp 1–5 · 3D Cartoon Educational sinh động',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    accentBg: 'bg-emerald-600',
    accentBorder: 'border-emerald-200 dark:border-emerald-800',
    heroImage: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
    grades: [
      { id: 'grade-1', label: 'Lớp 1', shortLabel: 'LỚP 1', cefr: 'Pre-A1' },
      { id: 'grade-2', label: 'Lớp 2', shortLabel: 'LỚP 2', cefr: 'Pre-A1' },
      { id: 'grade-3', label: 'Lớp 3', shortLabel: 'LỚP 3', cefr: 'Pre-A1+' },
      { id: 'grade-4', label: 'Lớp 4', shortLabel: 'LỚP 4', cefr: 'A1-' },
      { id: 'grade-5', label: 'Lớp 5', shortLabel: 'LỚP 5', cefr: 'A1' },
    ],
  },
  'lower-secondary': {
    id: 'lower-secondary',
    label: 'THCS',
    shortLabel: 'THCS',
    subtitle: 'Tiếng Anh lớp 6–9 · Stylized 3D Educational hiện đại',
    accentText: 'text-blue-700 dark:text-blue-400',
    accentBg: 'bg-blue-600',
    accentBorder: 'border-blue-200 dark:border-blue-800',
    heroImage: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    grades: [
      { id: 'grade-6', label: 'Lớp 6', shortLabel: 'LỚP 6', cefr: 'A1+' },
      { id: 'grade-7', label: 'Lớp 7', shortLabel: 'LỚP 7', cefr: 'A2-' },
      { id: 'grade-8', label: 'Lớp 8', shortLabel: 'LỚP 8', cefr: 'A2' },
      { id: 'grade-9', label: 'Lớp 9', shortLabel: 'LỚP 9', cefr: 'A2+/B1-', examBadge: 'Ôn thi vào 10' },
    ],
  },
  'upper-secondary': {
    id: 'upper-secondary',
    label: 'THPT',
    shortLabel: 'THPT',
    subtitle: 'Tiếng Anh lớp 10–12 · Global Success · Semi-realistic 3D & Học thuật',
    accentText: 'text-indigo-700 dark:text-indigo-300',
    accentBg: 'bg-indigo-700',
    accentBorder: 'border-indigo-200 dark:border-indigo-800',
    heroImage: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    grades: [
      { id: 'grade-10', label: 'Lớp 10', shortLabel: 'LỚP 10', cefr: 'B1' },
      { id: 'grade-11', label: 'Lớp 11', shortLabel: 'LỚP 11', cefr: 'B1+' },
      { id: 'grade-12', label: 'Lớp 12', shortLabel: 'LỚP 12', cefr: 'B1+/B2', examBadge: 'Ôn thi Tốt nghiệp THPT' },
    ],
  },
  cambridge: {
    id: 'cambridge',
    label: 'Cambridge',
    shortLabel: 'CAMBRIDGE',
    subtitle: '144 bài luyện nói Starters · Movers · Flyers theo cấu trúc chuẩn',
    accentText: 'text-amber-700 dark:text-amber-400',
    accentBg: 'bg-amber-600',
    accentBorder: 'border-amber-200 dark:border-amber-800',
    heroImage: GENERATED_ILLUSTRATIONS.primarySunnyPark,
    grades: [
      { id: 'starters', label: 'Starters', shortLabel: 'STARTERS', cefr: 'Pre A1' },
      { id: 'movers', label: 'Movers', shortLabel: 'MOVERS', cefr: 'A1' },
      { id: 'flyers', label: 'Flyers', shortLabel: 'FLYERS', cefr: 'A2' },
    ],
  },
};

export const LEVEL_META: Record<
  CambridgeLevel,
  {
    name: string;
    fullName: string;
    cefr: string;
    durationRange: string;
    colorHex: string;
    bgSoft: string;
    textAccent: string;
    borderAccent: string;
    buttonBg: string;
    heroImage: string;
    parts: Record<CambridgePart, { title: string; titleVi: string; summary: string }>;
  }
> = {
  starters: {
    name: 'Starters',
    fullName: 'Pre A1 Starters',
    cefr: 'Pre A1',
    durationRange: '3–5 phút',
    colorHex: '#15803D',
    bgSoft: 'bg-emerald-50 dark:bg-emerald-950/40',
    textAccent: 'text-emerald-800 dark:text-emerald-300',
    borderAccent: 'border-emerald-200 dark:border-emerald-800',
    buttonBg: 'bg-emerald-700 hover:bg-emerald-800',
    heroImage: GENERATED_ILLUSTRATIONS.primarySunnyPark,
    parts: {
      1: {
        title: 'Part 1 – Scene Picture & Object Cards',
        titleVi: 'Tranh lớn & Thẻ đồ vật',
        summary: 'Quan sát tranh, nhận diện đối tượng, đặt thẻ đồ vật đúng vị trí với giới từ.',
      },
      2: {
        title: 'Part 2 – Questions about the Scene Picture',
        titleVi: 'Hỏi đáp về bức tranh lớn',
        summary: 'Trả lời câu hỏi về màu sắc, số lượng, vị trí, hành động và nhân vật trong tranh.',
      },
      3: {
        title: 'Part 3 – Questions about Object Cards',
        titleVi: 'Hỏi đáp về thẻ đồ vật',
        summary: 'Gọi tên đồ vật trên thẻ và trả lời câu hỏi ngắn về sở thích, trải nghiệm cá nhân.',
      },
      4: {
        title: 'Part 4 – Personal Questions',
        titleVi: 'Câu hỏi cá nhân',
        summary: 'Trò chuyện tự nhiên về tên, tuổi, gia đình, trường học, bạn bè, món ăn và con vật yêu thích.',
      },
    },
  },
  movers: {
    name: 'Movers',
    fullName: 'A1 Movers',
    cefr: 'A1',
    durationRange: '5–7 phút',
    colorHex: '#1D4ED8',
    bgSoft: 'bg-blue-50 dark:bg-blue-950/40',
    textAccent: 'text-blue-800 dark:text-blue-300',
    borderAccent: 'border-blue-200 dark:border-blue-800',
    buttonBg: 'bg-blue-700 hover:bg-blue-800',
    heroImage: GENERATED_ILLUSTRATIONS.moversBeach,
    parts: {
      1: {
        title: 'Part 1 – Find the Differences',
        titleVi: 'Tìm điểm khác biệt (2 tranh)',
        summary: 'So sánh hai bức tranh cạnh nhau, khoanh tròn và mô tả sự khác biệt bằng câu hoàn chỉnh.',
      },
      2: {
        title: 'Part 2 – Picture Story (4 tranh)',
        titleVi: 'Kể chuyện theo chuỗi 4 tranh',
        summary: 'Nghe phần mở đầu câu chuyện mẫu rồi kể tiếp diễn biến qua 4 tranh với nhân vật nhất quán.',
      },
      3: {
        title: 'Part 3 – Odd One Out',
        titleVi: 'Tìm hình khác nhóm & giải thích',
        summary: 'Quan sát nhóm 4 hình, chọn 1 hình khác biệt và giải thích lý do hợp lý bằng tiếng Anh.',
      },
      4: {
        title: 'Part 4 – Personal Questions',
        titleVi: 'Câu hỏi cá nhân mở rộng',
        summary: 'Trả lời và mở rộng ý về gia đình, trường học, sở thích, kỳ nghỉ bằng câu hỏi What/Where/When/Who/Why/How.',
      },
    },
  },
  flyers: {
    name: 'Flyers',
    fullName: 'A2 Flyers',
    cefr: 'A2',
    durationRange: '7–9 phút',
    colorHex: '#EA580C',
    bgSoft: 'bg-orange-50 dark:bg-orange-950/40',
    textAccent: 'text-orange-800 dark:text-orange-300',
    borderAccent: 'border-orange-200 dark:border-orange-800',
    buttonBg: 'bg-orange-600 hover:bg-orange-700',
    heroImage: GENERATED_ILLUSTRATIONS.flyersMuseum,
    parts: {
      1: {
        title: 'Part 1 – Find the Differences',
        titleVi: 'Tìm điểm khác biệt (Giám khảo – Thí sinh)',
        summary: 'Nghe giám khảo mô tả tranh gốc, quan sát tranh riêng của thí sinh và nêu điểm khác biệt.',
      },
      2: {
        title: 'Part 2 – Information Exchange',
        titleVi: 'Trao đổi thông tin hai chiều',
        summary: 'Trả lời câu hỏi từ phiếu thông tin sẵn có và tự đặt câu hỏi để tìm thông tin còn thiếu.',
      },
      3: {
        title: 'Part 3 – Picture Story (5 tranh)',
        titleVi: 'Kể chuyện theo chuỗi 5 tranh',
        summary: 'Kể câu chuyện mạch lạc qua 5 tranh, kết nối sự kiện bằng từ nối và diễn tả cảm xúc nhân vật.',
      },
      4: {
        title: 'Part 4 – Personal Questions',
        titleVi: 'Hỏi đáp cá nhân nâng cao',
        summary: 'Thảo luận về trường học, du lịch, trải nghiệm quá khứ và kế hoạch tương lai một cách tự tin.',
      },
    },
  },
};

export const RUBRIC_LEVELS = [
  'Needs Practice',
  'Developing',
  'Good',
  'Very Good',
  'Excellent',
] as const;

export const RUBRIC_VI_MAP: Record<(typeof RUBRIC_LEVELS)[number], string> = {
  'Needs Practice': 'Cần luyện thêm',
  Developing: 'Đang tiến bộ',
  Good: 'Khá tốt',
  'Very Good': 'Rất tốt',
  Excellent: 'Xuất sắc',
};

export function getStageForGrade(grade: GradeId): EducationStage {
  if (grade === 'starters' || grade === 'movers' || grade === 'flyers') return 'cambridge';
  const num = Number(grade.replace('grade-', ''));
  if (num >= 1 && num <= 5) return 'primary';
  if (num >= 6 && num <= 9) return 'lower-secondary';
  return 'upper-secondary';
}

export function getGradeLabel(grade: GradeId): string {
  if (grade === 'starters') return 'Cambridge Starters';
  if (grade === 'movers') return 'Cambridge Movers';
  if (grade === 'flyers') return 'Cambridge Flyers';
  return `Lớp ${grade.replace('grade-', '')}`;
}
