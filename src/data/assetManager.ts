import type { AssetRecord, EducationStage, GradeId, SceneThemeId } from '../types';
import { GENERATED_ILLUSTRATIONS } from './assets';

export const ASSET_REGISTRY: AssetRecord[] = [
  {
    id: 'asset-thpt-classroom',
    name: 'Modern THPT English Seminar Classroom',
    nameVi: 'Phòng học chuyên đề tiếng Anh THPT hiện đại',
    type: 'illustration-image',
    topic: 'Education & Presentation',
    level: 'upper-secondary',
    grade: 'grade-10',
    lessonIds: ['G10-U1', 'G10-U8', 'G11-U1', 'G12-U1'],
    path: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'thpt-semirealistic',
  },
  {
    id: 'asset-thpt-future-city',
    name: 'Sustainable Smart City & AI Innovation Hub',
    nameVi: 'Đô thị thông minh bền vững & Đổi mới AI',
    type: 'illustration-image',
    topic: 'Cities of the Future & AI',
    level: 'upper-secondary',
    grade: 'grade-11',
    lessonIds: ['G10-U5', 'G11-U3', 'G11-U5', 'G12-U6', 'G12-U9'],
    path: GENERATED_ILLUSTRATIONS.thptFutureCity,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'thpt-semirealistic',
  },
  {
    id: 'asset-thcs-neighbourhood',
    name: 'Modern Stylized Neighbourhood & Bookstore Street',
    nameVi: 'Khu phố hiện đại, hiệu sách & hỏi đường THCS',
    type: 'illustration-image',
    topic: 'My Neighbourhood & Community',
    level: 'lower-secondary',
    grade: 'grade-6',
    lessonIds: ['G6-U4', 'G7-U1', 'G8-U2', 'G9-U1', 'G9-U2'],
    path: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'thcs-stylized',
  },
  {
    id: 'asset-primary-classroom',
    name: 'Inside Our Classroom (Primary 3D Cartoon)',
    nameVi: 'Bên trong lớp học Tiểu học (ánh sáng tự nhiên qua cửa sổ)',
    type: 'illustration-image',
    topic: 'School & Classroom',
    level: 'primary',
    grade: 'grade-3',
    lessonIds: ['ST-P1-02', 'G1-U1', 'G2-U2', 'G3-U2', 'G4-U3', 'G5-U1'],
    path: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-primary-kitchen',
    name: 'Breakfast in the Kitchen (Primary 3D Cartoon)',
    nameVi: 'Bữa sáng ấm cúng trong nhà bếp gia đình',
    type: 'illustration-image',
    topic: 'Family, Food & Kitchen',
    level: 'primary',
    grade: 'grade-2',
    lessonIds: ['ST-P1-03', 'G1-U3', 'G2-U3', 'G3-U4', 'G4-U2'],
    path: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-primary-park',
    name: 'Sunny Park Adventure (Primary 3D Cartoon)',
    nameVi: 'Phiêu lưu công viên nắng đẹp – đường dạo, ghế gỗ, xe đạp',
    type: 'illustration-image',
    topic: 'Park, Sports & Outdoor Fun',
    level: 'cambridge',
    grade: 'starters',
    lessonIds: ['ST-P1-01', 'G3-U5', 'G4-U4', 'G5-U3'],
    path: GENERATED_ILLUSTRATIONS.primarySunnyPark,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-cambridge-park',
    name: 'Starters Park Interactive Scene',
    nameVi: 'Khung cảnh công viên luyện nói Starters',
    type: 'illustration-image',
    topic: 'Park & Toys',
    level: 'cambridge',
    grade: 'starters',
    lessonIds: ['ST-P1-04', 'ST-P2-01'],
    path: GENERATED_ILLUSTRATIONS.startersPark,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-movers-beach',
    name: 'Movers Coastal Beach Holiday Scene',
    nameVi: 'Kỳ nghỉ bãi biển luyện nói Movers',
    type: 'illustration-image',
    topic: 'Holidays & Beach',
    level: 'cambridge',
    grade: 'movers',
    lessonIds: ['MV-P1-01', 'G7-U4', 'G10-U10'],
    path: GENERATED_ILLUSTRATIONS.moversBeach,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-movers-story',
    name: 'Movers Outdoor Adventure Story Scene',
    nameVi: 'Chuyến phiêu lưu kể chuyện theo tranh Movers',
    type: 'illustration-image',
    topic: 'Adventure & Storytelling',
    level: 'cambridge',
    grade: 'movers',
    lessonIds: ['MV-P2-01', 'G5-U4', 'G6-U5'],
    path: GENERATED_ILLUSTRATIONS.moversStory,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-flyers-museum',
    name: 'Flyers Cultural & Natural History Museum',
    nameVi: 'Bảo tàng lịch sử & di sản văn hóa',
    type: 'illustration-image',
    topic: 'Museum & Heritage',
    level: 'cambridge',
    grade: 'flyers',
    lessonIds: ['FL-P1-01', 'G11-U6', 'G12-U2'],
    path: GENERATED_ILLUSTRATIONS.flyersMuseum,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'thcs-stylized',
  },
  {
    id: 'asset-flyers-camping',
    name: 'Flyers Mountain & Nature Camping Scene',
    nameVi: 'Cắm trại thiên nhiên và du lịch sinh thái',
    type: 'illustration-image',
    topic: 'Nature & Ecotourism',
    level: 'cambridge',
    grade: 'flyers',
    lessonIds: ['FL-P3-01', 'G8-U4', 'G10-U10', 'G12-U3'],
    path: GENERATED_ILLUSTRATIONS.flyersStory,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'thcs-stylized',
  },
  {
    id: 'asset-hero-speaking',
    name: 'Interactive Speaking Classroom Studio',
    nameVi: 'Phòng học luyện giao tiếp tiếng Anh tương tác',
    type: 'illustration-image',
    topic: 'Speaking Classroom',
    level: 'lower-secondary',
    grade: 'grade-8',
    lessonIds: ['G8-U1', 'G9-U3'],
    path: GENERATED_ILLUSTRATIONS.heroClassroom,
    source: 'generated-local',
    license: 'ENGLISH SMART Educational Asset (Internal)',
    styleTier: 'thcs-stylized',
  },
];

const THEME_TO_IMAGE: Partial<Record<SceneThemeId, string>> = {
  park: GENERATED_ILLUSTRATIONS.primarySunnyPark,
  playground: GENERATED_ILLUSTRATIONS.primarySunnyPark,
  classroom: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
  kitchen: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast,
  beach: GENERATED_ILLUSTRATIONS.moversBeach,
  museum: GENERATED_ILLUSTRATIONS.flyersMuseum,
  'heritage-museum': GENERATED_ILLUSTRATIONS.flyersMuseum,
  camping: GENERATED_ILLUSTRATIONS.flyersStory,
  mountain: GENERATED_ILLUSTRATIONS.flyersStory,
  'eco-tourism': GENERATED_ILLUSTRATIONS.flyersStory,
  street: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
  cafe: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
  market: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
  'smart-city': GENERATED_ILLUSTRATIONS.thptFutureCity,
  'ai-lab': GENERATED_ILLUSTRATIONS.thptFutureCity,
  'office-interview': GENERATED_ILLUSTRATIONS.thptHeroClassroom,
  airport: GENERATED_ILLUSTRATIONS.thptFutureCity,
};

export function getBestImageForTheme(theme: SceneThemeId, stage?: EducationStage): string {
  if (stage === 'upper-secondary' && theme === 'classroom') {
    return GENERATED_ILLUSTRATIONS.thptHeroClassroom;
  }
  return (
    THEME_TO_IMAGE[theme] ||
    (stage === 'upper-secondary'
      ? GENERATED_ILLUSTRATIONS.thptHeroClassroom
      : stage === 'lower-secondary'
        ? GENERATED_ILLUSTRATIONS.thcsNeighbourhood
        : GENERATED_ILLUSTRATIONS.primarySunnyPark)
  );
}

export function filterAssets(options: {
  stage?: EducationStage | 'all';
  grade?: GradeId | 'all';
  search?: string;
}): AssetRecord[] {
  return ASSET_REGISTRY.filter((asset) => {
    if (options.stage && options.stage !== 'all' && asset.level !== options.stage) return false;
    if (options.grade && options.grade !== 'all' && asset.grade !== 'all' && asset.grade !== options.grade) return false;
    if (options.search && options.search.trim()) {
      const q = options.search.toLowerCase();
      return (
        asset.name.toLowerCase().includes(q) ||
        asset.nameVi.toLowerCase().includes(q) ||
        asset.topic.toLowerCase().includes(q)
      );
    }
    return true;
  });
}
