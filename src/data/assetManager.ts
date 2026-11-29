import type { AssetRecord, CambridgeLevel, SceneThemeId } from '../types';
import { GENERATED_ILLUSTRATIONS } from './assets';

export const ASSET_REGISTRY: AssetRecord[] = [
  {
    id: 'asset-my-family-living-room',
    name: 'My Family Living Room (3D Stylized)',
    nameVi: 'Phòng khách gia đình – Bố đọc sách, mẹ uống trà, em gái chơi đồ chơi',
    type: 'illustration-image',
    topic: 'Family and Friends / Home and Furniture',
    cambridgeLevels: ['starters', 'movers', 'flyers', 'ket', 'pet'],
    cefrLevels: ['Pre A1', 'A1', 'A2', 'B1'],
    lessonIds: ['ST-P1-03', 'PET-T01', 'VW-01'],
    path: GENERATED_ILLUSTRATIONS.myFamilyLivingRoom,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-pet-fce-speaking-room',
    name: 'Cambridge PET & FCE Collaborative Speaking Studio',
    nameVi: 'Phòng thực hành Speaking theo cặp bậc B1 Preliminary & B2 First',
    type: 'illustration-image',
    topic: 'School and Education / Communication',
    cambridgeLevels: ['ket', 'pet', 'fce'],
    cefrLevels: ['A2', 'B1', 'B2'],
    lessonIds: ['PET-T03', 'PET-SP-P2-01', 'FCE-SP-P3-01'],
    path: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thcs-stylized',
  },
  {
    id: 'asset-cae-academic-debate',
    name: 'C1 Advanced Academic Seminar & Debate Hall',
    nameVi: 'Hội thảo học thuật & Tranh biện tiếng Anh bậc C1 Advanced',
    type: 'illustration-image',
    topic: 'Global Issues / Future Careers / Science and Discovery',
    cambridgeLevels: ['fce', 'cae'],
    cefrLevels: ['B2', 'C1'],
    lessonIds: ['CAE-T28', 'CAE-SP-P4-01'],
    path: GENERATED_ILLUSTRATIONS.caeAcademicDebate,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thpt-semirealistic',
  },
  {
    id: 'asset-airport-terminal',
    name: 'International Airport Departure Terminal',
    nameVi: 'Nhà ga sân bay quốc tế – Thủ tục check-in & giao tiếp du lịch',
    type: 'illustration-image',
    topic: 'Travel and Holidays / Transport',
    cambridgeLevels: ['flyers', 'ket', 'pet', 'fce', 'cae'],
    cefrLevels: ['A2', 'B1', 'B2', 'C1'],
    lessonIds: ['KET-T16', 'PET-T16', 'VW-22'],
    path: GENERATED_ILLUSTRATIONS.airportTerminal,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thcs-stylized',
  },
  {
    id: 'asset-fce-modern-classroom',
    name: 'Modern Cambridge Upper-Intermediate Seminar Classroom',
    nameVi: 'Phòng học chuyên đề tiếng Anh hiện đại (FCE / CAE)',
    type: 'illustration-image',
    topic: 'School and Education / Future Careers',
    cambridgeLevels: ['pet', 'fce', 'cae'],
    cefrLevels: ['B1', 'B2', 'C1'],
    lessonIds: ['FCE-T03', 'CAE-T03'],
    path: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thpt-semirealistic',
  },
  {
    id: 'asset-future-city-ai',
    name: 'Sustainable Smart City & AI Innovation Hub',
    nameVi: 'Đô thị tương lai bền vững & Trí tuệ nhân tạo (AI)',
    type: 'illustration-image',
    topic: 'Cities of the Future / Artificial Intelligence / Sustainable Living',
    cambridgeLevels: ['pet', 'fce', 'cae'],
    cefrLevels: ['B1', 'B2', 'C1'],
    lessonIds: ['FCE-T30', 'CAE-T30', 'VW-25', 'VW-26'],
    path: GENERATED_ILLUSTRATIONS.thptFutureCity,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thpt-semirealistic',
  },
  {
    id: 'asset-neighbourhood-street',
    name: 'Modern Stylized Neighbourhood & Town Street',
    nameVi: 'Khu phố hiện đại, hiệu sách & hỏi đường (KET / PET)',
    type: 'illustration-image',
    topic: 'Places in Town / Shopping / Neighbourhood',
    cambridgeLevels: ['flyers', 'ket', 'pet'],
    cefrLevels: ['A2', 'B1'],
    lessonIds: ['KET-T17', 'PET-T17', 'VW-11'],
    path: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thcs-stylized',
  },
  {
    id: 'asset-yle-classroom',
    name: 'Inside Our Classroom (3D Cartoon)',
    nameVi: 'Bên trong lớp học Young Learners (ánh sáng tự nhiên qua cửa sổ)',
    type: 'illustration-image',
    topic: 'School and Education',
    cambridgeLevels: ['starters', 'movers', 'flyers'],
    cefrLevels: ['Pre A1', 'A1', 'A2'],
    lessonIds: ['ST-P1-02', 'VW-03'],
    path: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-yle-kitchen',
    name: 'Breakfast in the Kitchen (3D Cartoon)',
    nameVi: 'Bữa sáng ấm cúng trong nhà bếp gia đình',
    type: 'illustration-image',
    topic: 'Food and Drinks / Daily Routines',
    cambridgeLevels: ['starters', 'movers', 'flyers', 'ket'],
    cefrLevels: ['Pre A1', 'A1', 'A2'],
    lessonIds: ['ST-P1-03', 'VW-05'],
    path: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-yle-sunny-park',
    name: 'Sunny Park Adventure (3D Cartoon)',
    nameVi: 'Công viên nắng đẹp – đường dạo, ghế gỗ, xe đạp & trò chơi',
    type: 'illustration-image',
    topic: 'Sports and Hobbies / Weather and Seasons / Toys and Games',
    cambridgeLevels: ['starters', 'movers', 'flyers'],
    cefrLevels: ['Pre A1', 'A1', 'A2'],
    lessonIds: ['ST-P1-01', 'VW-09'],
    path: GENERATED_ILLUSTRATIONS.primarySunnyPark,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-starters-park',
    name: 'Starters Park Interactive Scene',
    nameVi: 'Khung cảnh công viên luyện nói Pre A1 Starters',
    type: 'illustration-image',
    topic: 'Toys and Games / Animals and Nature',
    cambridgeLevels: ['starters'],
    cefrLevels: ['Pre A1'],
    lessonIds: ['ST-P1-04', 'ST-P2-01'],
    path: GENERATED_ILLUSTRATIONS.startersPark,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-movers-beach',
    name: 'Movers Coastal Beach Holiday Scene',
    nameVi: 'Kỳ nghỉ bãi biển luyện nói A1 Movers',
    type: 'illustration-image',
    topic: 'Travel and Holidays / Weather and Seasons',
    cambridgeLevels: ['movers', 'flyers', 'ket'],
    cefrLevels: ['A1', 'A2'],
    lessonIds: ['MV-P1-01'],
    path: GENERATED_ILLUSTRATIONS.moversBeach,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-movers-story',
    name: 'Movers Outdoor Adventure Story Scene',
    nameVi: 'Chuyến phiêu lưu kể chuyện theo chuỗi 4 tranh A1 Movers',
    type: 'illustration-image',
    topic: 'Animals and Nature / Travel and Holidays',
    cambridgeLevels: ['movers', 'flyers'],
    cefrLevels: ['A1', 'A2'],
    lessonIds: ['MV-P2-01'],
    path: GENERATED_ILLUSTRATIONS.moversStory,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'primary-cartoon',
  },
  {
    id: 'asset-flyers-museum',
    name: 'Cultural & Natural History Museum',
    nameVi: 'Bảo tàng lịch sử & di sản văn hóa (Flyers / PET / FCE)',
    type: 'illustration-image',
    topic: 'Culture and Heritage / Science and Discovery',
    cambridgeLevels: ['flyers', 'ket', 'pet', 'fce', 'cae'],
    cefrLevels: ['A2', 'B1', 'B2', 'C1'],
    lessonIds: ['FL-P1-01', 'VW-23'],
    path: GENERATED_ILLUSTRATIONS.flyersMuseum,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thcs-stylized',
  },
  {
    id: 'asset-flyers-camping',
    name: 'Mountain Nature & Ecotourism Scene',
    nameVi: 'Cắm trại thiên nhiên & Du lịch sinh thái bền vững',
    type: 'illustration-image',
    topic: 'Environment / Sustainable Living / Ecotourism',
    cambridgeLevels: ['flyers', 'ket', 'pet', 'fce', 'cae'],
    cefrLevels: ['A2', 'B1', 'B2', 'C1'],
    lessonIds: ['FL-P3-01', 'VW-30'],
    path: GENERATED_ILLUSTRATIONS.flyersStory,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thcs-stylized',
  },
  {
    id: 'asset-interactive-speaking-studio',
    name: 'Interactive Speaking Classroom Studio',
    nameVi: 'Phòng học luyện giao tiếp tiếng Anh tương tác',
    type: 'illustration-image',
    topic: 'Communication / School and Education',
    cambridgeLevels: ['starters', 'movers', 'flyers', 'ket', 'pet'],
    cefrLevels: ['Pre A1', 'A1', 'A2', 'B1'],
    lessonIds: ['KET-T03'],
    path: GENERATED_ILLUSTRATIONS.heroClassroom,
    source: 'generated-local',
    license: 'ENGLISH SMART Internal Educational Asset',
    styleTier: 'thcs-stylized',
  },
];

const THEME_TO_IMAGE: Partial<Record<SceneThemeId, string>> = {
  park: GENERATED_ILLUSTRATIONS.primarySunnyPark,
  playground: GENERATED_ILLUSTRATIONS.primarySunnyPark,
  classroom: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
  kitchen: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast,
  livingroom: GENERATED_ILLUSTRATIONS.myFamilyLivingRoom,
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
  'office-interview': GENERATED_ILLUSTRATIONS.caeAcademicDebate,
  airport: GENERATED_ILLUSTRATIONS.airportTerminal,
};

export function getBestImageForTheme(theme: SceneThemeId, level?: CambridgeLevel): string {
  if (level === 'cae' && (theme === 'classroom' || theme === 'office-interview')) {
    return GENERATED_ILLUSTRATIONS.caeAcademicDebate;
  }
  if ((level === 'pet' || level === 'fce') && theme === 'classroom') {
    return GENERATED_ILLUSTRATIONS.petFceSpeakingRoom;
  }
  return (
    THEME_TO_IMAGE[theme] ||
    (level === 'cae'
      ? GENERATED_ILLUSTRATIONS.caeAcademicDebate
      : level === 'fce'
        ? GENERATED_ILLUSTRATIONS.thptHeroClassroom
        : level === 'pet' || level === 'ket'
          ? GENERATED_ILLUSTRATIONS.petFceSpeakingRoom
          : GENERATED_ILLUSTRATIONS.primarySunnyPark)
  );
}

export function filterAssets(options: {
  level?: CambridgeLevel | 'all';
  search?: string;
}): AssetRecord[] {
  return ASSET_REGISTRY.filter((asset) => {
    if (options.level && options.level !== 'all' && !asset.cambridgeLevels.includes(options.level)) {
      return false;
    }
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
