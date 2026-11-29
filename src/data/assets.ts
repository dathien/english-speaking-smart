import type { CambridgeLevel, CambridgePart } from '../types';

export const GENERATED_ILLUSTRATIONS = {
  heroClassroom: '/src/assets/images/hero_classroom_speaking_1795937620102.jpg',
  startersPark: '/src/assets/images/starters_park_scene_1795937620065.jpg',
  moversBeach: '/src/assets/images/movers_beach_scene_1795937621323.jpg',
  moversStory: '/src/assets/images/movers_story_adventure_1795937621880.jpg',
  flyersMuseum: '/src/assets/images/flyers_museum_scene_1795937623867.jpg',
  flyersStory: '/src/assets/images/flyers_story_camping_1795937623834.jpg',
} as const;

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
    bgSoft: 'bg-emerald-50',
    textAccent: 'text-emerald-800',
    borderAccent: 'border-emerald-200',
    buttonBg: 'bg-emerald-700 hover:bg-emerald-800',
    heroImage: GENERATED_ILLUSTRATIONS.startersPark,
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
    bgSoft: 'bg-blue-50',
    textAccent: 'text-blue-800',
    borderAccent: 'border-blue-200',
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
    bgSoft: 'bg-orange-50',
    textAccent: 'text-orange-800',
    borderAccent: 'border-orange-200',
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
