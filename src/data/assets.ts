import type {
  CEFRLevel,
  CambridgeLevel,
  CambridgePart,
  CambridgeSkillTab,
  VisualStyleTier,
} from '../types';

export const GENERATED_ILLUSTRATIONS = {
  // Existing 12 high-craft local educational illustrations
  heroClassroom: '/src/assets/images/hero_classroom_speaking_1795937620102.jpg',
  startersPark: '/src/assets/images/starters_park_scene_1795937620065.jpg',
  moversBeach: '/src/assets/images/movers_beach_scene_1795937621323.jpg',
  moversStory: '/src/assets/images/movers_story_adventure_1795937621880.jpg',
  flyersMuseum: '/src/assets/images/flyers_museum_scene_1795937623867.jpg',
  flyersStory: '/src/assets/images/flyers_story_camping_1795937623834.jpg',
  thptHeroClassroom: '/src/assets/images/thpt_hero_modern_classroom_1795954716930.jpg',
  thptFutureCity: '/src/assets/images/thpt_career_ai_future_city_1795954717591.jpg',
  thcsNeighbourhood: '/src/assets/images/thcs_stylized_neighbourhood_1795954719593.jpg',
  primaryClassroomIndoor: '/src/assets/images/primary_cartoon_classroom_indoor_1795954720805.jpg',
  primaryKitchenBreakfast: '/src/assets/images/primary_cartoon_kitchen_breakfast_1795954721143.jpg',
  primarySunnyPark: '/src/assets/images/primary_cartoon_sunny_park_1795954721478.jpg',
  // New bespoke Cambridge English illustrations
  myFamilyLivingRoom: '/src/assets/images/cambridge_my_family_living_room_1795959243108.jpg',
  petFceSpeakingRoom: '/src/assets/images/cambridge_pet_fce_speaking_room_1795959244278.jpg',
  caeAcademicDebate: '/src/assets/images/cambridge_cae_academic_debate_1795959244806.jpg',
  airportTerminal: '/src/assets/images/cambridge_airport_travel_terminal_1795959245187.jpg',
  // Bespoke 30-Environment Lab 2D/3D illustrations
  labZooStarters: '/src/assets/images/lab_zoo_animals_starters_1796644206933.jpg',
  labMarketMovers: '/src/assets/images/lab_market_stalls_movers_1796644207136.jpg',
  labHospitalFlyers: '/src/assets/images/lab_hospital_clinic_flyers_1796644207889.jpg',
  labRestaurantKet: '/src/assets/images/lab_restaurant_dining_ket_1796644210282.jpg',
  labJobInterviewFce: '/src/assets/images/lab_job_interview_fce_1796644210382.jpg',
  labGlobalConferenceCae: '/src/assets/images/lab_global_conference_cae_1796644211116.jpg',
} as const;

export const CAMBRIDGE_LEVELS_ORDER: CambridgeLevel[] = [
  'starters',
  'movers',
  'flyers',
  'ket',
  'pet',
  'fce',
  'cae',
];

export interface CambridgeLevelMeta {
  id: CambridgeLevel;
  shortName: string; // Starters | Movers | Flyers | KET | PET | FCE | CAE
  name: string;
  fullName: string;
  cefr: CEFRLevel;
  isYLE: boolean;
  hasUseOfEnglish: boolean;
  speakingPartsCount: 2 | 4;
  durationRange: string;
  examOverviewVi: string;
  learningGoalVi: string;
  scoringNoteVi: string;
  styleTier: VisualStyleTier;
  colorHex: string;
  bgSoft: string;
  textAccent: string;
  borderAccent: string;
  buttonBg: string;
  heroImage: string;
  skillTabs: Array<{ id: CambridgeSkillTab; label: string }>;
  parts: Record<CambridgePart, { title: string; titleVi: string; summary: string }>;
}

const YLE_SKILL_TABS: Array<{ id: CambridgeSkillTab; label: string }> = [
  { id: 'listening', label: 'Listening' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'reading', label: 'Reading' },
  { id: 'writing', label: 'Writing' },
  { id: 'vocabulary', label: 'Vocabulary' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'pronunciation', label: 'Pronunciation' },
  { id: 'practice', label: 'Practice' },
  { id: 'mock-test', label: 'Mock Test' },
];

const KEY_PRELIM_SKILL_TABS: Array<{ id: CambridgeSkillTab; label: string }> = [
  { id: 'listening', label: 'Listening' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'reading', label: 'Reading' },
  { id: 'writing', label: 'Writing' },
  { id: 'vocabulary', label: 'Vocabulary' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'practice', label: 'Practice' },
  { id: 'mock-test', label: 'Mock Test' },
];

const FIRST_ADV_SKILL_TABS: Array<{ id: CambridgeSkillTab; label: string }> = [
  { id: 'listening', label: 'Listening' },
  { id: 'speaking', label: 'Speaking' },
  { id: 'reading', label: 'Reading' },
  { id: 'use-of-english', label: 'Use of English' },
  { id: 'writing', label: 'Writing' },
  { id: 'vocabulary', label: 'Vocabulary' },
  { id: 'grammar', label: 'Grammar' },
  { id: 'practice', label: 'Practice' },
  { id: 'mock-test', label: 'Mock Test' },
];

export const LEVEL_META: Record<CambridgeLevel, CambridgeLevelMeta> = {
  starters: {
    id: 'starters',
    shortName: 'Starters',
    name: 'Starters',
    fullName: 'Pre A1 Starters',
    cefr: 'Pre A1',
    isYLE: true,
    hasUseOfEnglish: false,
    speakingPartsCount: 4,
    durationRange: 'Speaking 3–5 phút · Toàn bài ~45 phút',
    examOverviewVi: 'Listening (4 phần) · Reading & Writing (5 phần) · Speaking (4 phần)',
    learningGoalVi:
      'Làm quen tiếng Anh cơ bản: nhận diện từ vựng gần gũi, hiểu câu lệnh ngắn, chỉ và đặt thẻ đồ vật, trả lời câu hỏi cá nhân đơn giản.',
    scoringNoteVi:
      'Theo hệ thống đánh giá Young Learners (tối đa 5 khiên/kỹ năng trong kỳ thi chính thức; kết quả trên ứng dụng là mức luyện tập nội bộ tham khảo).',
    styleTier: 'primary-cartoon',
    colorHex: '#059669',
    bgSoft: 'bg-emerald-50 dark:bg-emerald-950/40',
    textAccent: 'text-emerald-700 dark:text-emerald-400',
    borderAccent: 'border-emerald-200 dark:border-emerald-800',
    buttonBg: 'bg-emerald-700 hover:bg-emerald-800',
    heroImage: GENERATED_ILLUSTRATIONS.primarySunnyPark,
    skillTabs: YLE_SKILL_TABS,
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
    id: 'movers',
    shortName: 'Movers',
    name: 'Movers',
    fullName: 'A1 Movers',
    cefr: 'A1',
    isYLE: true,
    hasUseOfEnglish: false,
    speakingPartsCount: 4,
    durationRange: 'Speaking 5–7 phút · Toàn bài ~60 phút',
    examOverviewVi: 'Listening (5 phần) · Reading & Writing (6 phần) · Speaking (4 phần)',
    learningGoalVi:
      'Phát triển khả năng giao tiếp sơ cấp: so sánh 2 tranh tìm điểm khác biệt, kể chuyện theo chuỗi 4 tranh, giải thích hình khác nhóm và hỏi đáp cá nhân.',
    scoringNoteVi:
      'Theo hệ thống đánh giá Young Learners (tối đa 5 khiên/kỹ năng trong kỳ thi chính thức; kết quả trên ứng dụng là mức luyện tập nội bộ tham khảo).',
    styleTier: 'primary-cartoon',
    colorHex: '#0284C7',
    bgSoft: 'bg-sky-50 dark:bg-sky-950/40',
    textAccent: 'text-sky-700 dark:text-sky-400',
    borderAccent: 'border-sky-200 dark:border-sky-800',
    buttonBg: 'bg-sky-700 hover:bg-sky-800',
    heroImage: GENERATED_ILLUSTRATIONS.moversBeach,
    skillTabs: YLE_SKILL_TABS,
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
        summary: 'Trả lời và mở rộng ý về gia đình, trường học, sở thích, kỳ nghỉ bằng câu hỏi mở.',
      },
    },
  },
  flyers: {
    id: 'flyers',
    shortName: 'Flyers',
    name: 'Flyers',
    fullName: 'A2 Flyers',
    cefr: 'A2',
    isYLE: true,
    hasUseOfEnglish: false,
    speakingPartsCount: 4,
    durationRange: 'Speaking 7–9 phút · Toàn bài ~75 phút',
    examOverviewVi: 'Listening (5 phần) · Reading & Writing (7 phần) · Speaking (4 phần)',
    learningGoalVi:
      'Nâng cao giao tiếp A2 trẻ em: so sánh 2 tranh không nhìn tranh giám khảo, trao đổi thông tin hai chiều, kể chuyện chuỗi 5 tranh mạch lạc và viết câu chuyện ngắn.',
    scoringNoteVi:
      'Theo hệ thống đánh giá Young Learners (tối đa 5 khiên/kỹ năng trong kỳ thi chính thức; kết quả trên ứng dụng là mức luyện tập nội bộ tham khảo).',
    styleTier: 'primary-cartoon',
    colorHex: '#EA580C',
    bgSoft: 'bg-orange-50 dark:bg-orange-950/40',
    textAccent: 'text-orange-700 dark:text-orange-400',
    borderAccent: 'border-orange-200 dark:border-orange-800',
    buttonBg: 'bg-orange-600 hover:bg-orange-700',
    heroImage: GENERATED_ILLUSTRATIONS.flyersMuseum,
    skillTabs: YLE_SKILL_TABS,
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
  ket: {
    id: 'ket',
    shortName: 'KET',
    name: 'A2 Key for Schools',
    fullName: 'A2 Key for Schools (KET)',
    cefr: 'A2',
    isYLE: false,
    hasUseOfEnglish: false,
    speakingPartsCount: 2,
    durationRange: 'Speaking 8–10 phút (theo cặp) · Toàn bài ~110 phút',
    examOverviewVi: 'Reading & Writing (7 phần, 60 phút) · Listening (5 phần, ~30 phút) · Speaking (2 phần, 8–10 phút)',
    learningGoalVi:
      'Sử dụng tiếng Anh giao tiếp hằng ngày ở bậc A2 dành cho học sinh: đọc thông báo/bài ngắn, viết email & story ngắn, phỏng vấn cá nhân và thảo luận theo tranh gợi ý.',
    scoringNoteVi:
      'Hiển thị điểm luyện tập nội bộ (%) và mức hoàn thành từng kỹ năng; không quy đổi thành điểm Cambridge English Scale chính thức.',
    styleTier: 'thcs-stylized',
    colorHex: '#0D9488',
    bgSoft: 'bg-teal-50 dark:bg-teal-950/40',
    textAccent: 'text-teal-700 dark:text-teal-400',
    borderAccent: 'border-teal-200 dark:border-teal-800',
    buttonBg: 'bg-teal-700 hover:bg-teal-800',
    heroImage: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    skillTabs: KEY_PRELIM_SKILL_TABS,
    parts: {
      1: {
        title: 'Part 1 – Interview (Personal Questions)',
        titleVi: 'Phỏng vấn cá nhân & Chủ đề quen thuộc',
        summary: 'Trả lời câu hỏi thực tế về bản thân, trường lớp, sở thích, thói quen và đưa câu trả lời mở rộng ("Tell me something about...").',
      },
      2: {
        title: 'Part 2 – Collaborative Discussion with Visual Prompts',
        titleVi: 'Thảo luận cặp theo 5 hình gợi ý & Câu hỏi tiếp nối',
        summary: 'Cùng bạn thi thảo luận thích/không thích 5 hoạt động/địa điểm trong tranh, nêu lý do và trả lời câu hỏi mở rộng từ giám khảo.',
      },
      3: {
        title: 'Part 1 Extension – Everyday Interaction Practice',
        titleVi: 'Luyện bổ trợ phản xạ hỏi đáp A2',
        summary: 'Hoạt động bổ trợ tăng độ trôi chảy khi trả lời câu hỏi quá khứ và dự định tương lai (không phải phần thi tách riêng).',
      },
      4: {
        title: 'Part 2 Extension – Pair Decision Practice',
        titleVi: 'Luyện bổ trợ trao đổi cặp A2',
        summary: 'Hoạt động bổ trợ luyện kỹ năng lắng nghe bạn thi, đặt câu hỏi "What about you?" và thống nhất ý kiến.',
      },
    },
  },
  pet: {
    id: 'pet',
    shortName: 'PET',
    name: 'B1 Preliminary for Schools',
    fullName: 'B1 Preliminary for Schools (PET)',
    cefr: 'B1',
    isYLE: false,
    hasUseOfEnglish: false,
    speakingPartsCount: 4,
    durationRange: 'Speaking 12–17 phút (theo cặp) · Toàn bài ~140 phút',
    examOverviewVi: 'Reading (6 phần, 45p) · Writing (2 phần, 45p) · Listening (4 phần, ~30p) · Speaking (4 phần, 12–17p)',
    learningGoalVi:
      'Làm chủ tiếng Anh bậc B1 độc lập dành cho học sinh: hiểu văn bản thực tế, viết email & article/story ~100 từ, mô tả tranh 1 phút (Extended Turn) và thảo luận tình huống theo cặp.',
    scoringNoteVi:
      'Hiển thị điểm luyện tập nội bộ (%) và nhận xét theo tiêu chí Grammar & Vocabulary, Discourse, Pronunciation, Interactive Communication (không thay thế điểm thi chính thức).',
    styleTier: 'thcs-stylized',
    colorHex: '#2563EB',
    bgSoft: 'bg-blue-50 dark:bg-blue-950/40',
    textAccent: 'text-blue-700 dark:text-blue-400',
    borderAccent: 'border-blue-200 dark:border-blue-800',
    buttonBg: 'bg-blue-700 hover:bg-blue-800',
    heroImage: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom,
    skillTabs: KEY_PRELIM_SKILL_TABS,
    parts: {
      1: {
        title: 'Part 1 – Interview',
        titleVi: 'Phỏng vấn cá nhân (2–3 phút)',
        summary: 'Trả lời câu hỏi về học tập, sở thích, gia đình, thói quen, trải nghiệm quá khứ và kế hoạch tương lai.',
      },
      2: {
        title: 'Part 2 – Extended Turn (Photograph Description)',
        titleVi: 'Mô tả bức tranh màu trong 1 phút',
        summary: 'Quan sát 1 bức tranh tình huống và miêu tả chi tiết người, địa điểm, hành động, cảm xúc và bối cảnh trong khoảng 1 phút.',
      },
      3: {
        title: 'Part 3 – Discussion (Collaborative Situation)',
        titleVi: 'Thảo luận cặp giải quyết tình huống (2–3 phút)',
        summary: 'Cùng bạn thi thảo luận các phương án minh họa cho một tình huống thực tế và đi đến lựa chọn phù hợp nhất.',
      },
      4: {
        title: 'Part 4 – General Conversation',
        titleVi: 'Hội thoại mở rộng theo chủ đề Part 3 (3 phút)',
        summary: 'Trả lời câu hỏi thảo luận sâu hơn về thói quen, quan điểm và sở thích liên quan trực tiếp đến chủ đề của Part 3.',
      },
    },
  },
  fce: {
    id: 'fce',
    shortName: 'FCE',
    name: 'B2 First for Schools',
    fullName: 'B2 First for Schools (FCE)',
    cefr: 'B2',
    isYLE: false,
    hasUseOfEnglish: true,
    speakingPartsCount: 4,
    durationRange: 'Speaking 14 phút (theo cặp) · Toàn bài ~210 phút',
    examOverviewVi: 'Reading & Use of English (7 phần, 75p) · Writing (2 phần, 80p) · Listening (4 phần, ~40p) · Speaking (4 phần, 14p)',
    learningGoalVi:
      'Sử dụng tiếng Anh bậc B2 tự tin và lập luận mạch lạc: làm chủ Use of English (Word Formation, Key Word Transformations), viết Essay/Article/Review/Story 140–190 từ, so sánh 2 tranh và thảo luận tương tác.',
    scoringNoteVi:
      'Hiển thị điểm luyện tập nội bộ (%) và rubric tham khảo bậc B2; không phải điểm quy đổi Cambridge English Scale chính thức.',
    styleTier: 'thpt-semirealistic',
    colorHex: '#4F46E5',
    bgSoft: 'bg-indigo-50 dark:bg-indigo-950/40',
    textAccent: 'text-indigo-700 dark:text-indigo-400',
    borderAccent: 'border-indigo-200 dark:border-indigo-800',
    buttonBg: 'bg-indigo-700 hover:bg-indigo-800',
    heroImage: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    skillTabs: FIRST_ADV_SKILL_TABS,
    parts: {
      1: {
        title: 'Part 1 – Interview',
        titleVi: 'Phỏng vấn mở đầu (2 phút)',
        summary: 'Trao đổi ngắn gọn, tự nhiên về học tập, kế hoạch tương lai, sở thích, công nghệ và thói quen hằng ngày.',
      },
      2: {
        title: 'Part 2 – Long Turn (Compare Two Photographs)',
        titleVi: 'So sánh 2 bức tranh & trả lời câu hỏi (1 phút)',
        summary: 'So sánh điểm giống – khác của 2 bức tranh, suy đoán bối cảnh và trả lời câu hỏi ngắn về tranh của bạn thi (30 giây).',
      },
      3: {
        title: 'Part 3 – Collaborative Task',
        titleVi: 'Thảo luận sơ đồ 5 ý & Ra quyết định (2 + 1 phút)',
        summary: 'Thảo luận 5 gợi ý quanh một câu hỏi trung tâm trong 2 phút, sau đó có 1 phút đàm phán để chọn phương án tốt nhất.',
      },
      4: {
        title: 'Part 4 – Discussion',
        titleVi: 'Thảo luận mở rộng theo chủ đề (4 phút)',
        summary: 'Bày tỏ quan điểm, phân tích ưu/nhược điểm và mở rộng thảo luận học thuật – xã hội liên quan chủ đề Part 3.',
      },
    },
  },
  cae: {
    id: 'cae',
    shortName: 'CAE',
    name: 'C1 Advanced',
    fullName: 'C1 Advanced (CAE)',
    cefr: 'C1',
    isYLE: false,
    hasUseOfEnglish: true,
    speakingPartsCount: 4,
    durationRange: 'Speaking 15 phút (theo cặp) · Toàn bài ~235 phút',
    examOverviewVi: 'Reading & Use of English (8 phần, 90p) · Writing (2 phần, 90p) · Listening (4 phần, ~40p) · Speaking (4 phần, 15p)',
    learningGoalVi:
      'Đạt năng lực tiếng Anh học thuật & chuyên nghiệp bậc C1: đọc hiểu suy luận và thái độ tác giả, Use of English nâng cao, viết Essay/Proposal/Report/Review 220–260 từ, phân tích so sánh 2 trong 3 bức tranh và tranh biện sâu.',
    scoringNoteVi:
      'Hiển thị điểm luyện tập nội bộ (%) và rubric tham khảo bậc C1; không phải kết quả chính thức của Cambridge University Press & Assessment.',
    styleTier: 'thpt-semirealistic',
    colorHex: '#0F172A',
    bgSoft: 'bg-slate-100 dark:bg-slate-800/70',
    textAccent: 'text-slate-800 dark:text-slate-200',
    borderAccent: 'border-slate-300 dark:border-slate-700',
    buttonBg: 'bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500',
    heroImage: GENERATED_ILLUSTRATIONS.caeAcademicDebate,
    skillTabs: FIRST_ADV_SKILL_TABS,
    parts: {
      1: {
        title: 'Part 1 – Interview',
        titleVi: 'Phỏng vấn mở đầu bậc C1 (2 phút)',
        summary: 'Trình bày quan điểm sắc sảo về học tập, định hướng nghề nghiệp, truyền thông và lối sống hiện đại.',
      },
      2: {
        title: 'Part 2 – Long Turn (Compare 2 of 3 Photographs)',
        titleVi: 'Chọn và so sánh 2 trong 3 bức tranh (1 phút)',
        summary: 'Phân tích, suy đoán và đánh giá 2 trong 3 bức tranh theo 2 câu hỏi trọng tâm; phản hồi nhanh tranh của bạn thi (30 giây).',
      },
      3: {
        title: 'Part 3 – Collaborative Task',
        titleVi: 'Thảo luận đánh giá 5 khía cạnh & Quyết định (2 + 1 phút)',
        summary: 'Đánh giá sâu 5 yếu tố quanh một vấn đề xã hội/học thuật, sử dụng ngôn ngữ đàm phán tinh tế và chốt lựa chọn tối ưu.',
      },
      4: {
        title: 'Part 4 – Discussion',
        titleVi: 'Tranh luận chuyên sâu bậc C1 (5 phút)',
        summary: 'Phát triển lập luận phản biện, cân nhắc nhiều góc nhìn về chính sách, giáo dục, công nghệ và phát triển bền vững.',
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

export function getLevelLabel(level: CambridgeLevel): string {
  return LEVEL_META[level].fullName;
}

export function getLevelShortLabel(level: CambridgeLevel): string {
  return LEVEL_META[level].shortName;
}

export function isYLELevel(level: CambridgeLevel): boolean {
  return LEVEL_META[level].isYLE;
}
