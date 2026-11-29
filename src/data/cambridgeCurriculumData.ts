import type {
  CEFRLevel,
  CambridgeLevel,
  CambridgeThematicUnit,
  SceneThemeId,
  VisualStyleTier,
} from '../types';
import { GENERATED_ILLUSTRATIONS, LEVEL_META } from './assets';

export interface CambridgeTopicMeta {
  index: number; // 1..30
  topicEn: string;
  topicVi: string;
  sceneTheme: SceneThemeId;
  heroImage: string;
  virtualWorldEnvId: string;
  recommendedLevels: CambridgeLevel[];
  coreVocabByTier: {
    yle: Array<[string, string, string, string, string]>; // word, pos, ipa, meaningVi, example
    ketPet: Array<[string, string, string, string, string, string, string]>; // + collocation, wordFamily
    fceCae: Array<[string, string, string, string, string, string, string]>; // + collocation, idiom/phrasal
  };
}

/**
 * 30 Thematic Learning Topics (Supplementary thematic framework developed by ENGLISH SMART
 * across 7 Cambridge levels — NOT an official Cambridge syllabus list).
 */
export const CAMBRIDGE_30_TOPICS: CambridgeTopicMeta[] = [
  {
    index: 1,
    topicEn: 'Family and Friends',
    topicVi: 'Gia đình và Bạn bè',
    sceneTheme: 'livingroom',
    heroImage: GENERATED_ILLUSTRATIONS.myFamilyLivingRoom,
    virtualWorldEnvId: 'vw-1',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['parents', 'n', '/ˈpeə.rənts/', 'bố mẹ', 'My parents are reading in the living room.'],
        ['cousin', 'n', '/ˈkʌz.ən/', 'anh/chị/em họ', 'My cousin visits our family every Sunday.'],
        ['friendly', 'adj', '/ˈfrend.li/', 'thân thiện', 'My best friend is very friendly and kind.'],
        ['together', 'adv', '/təˈɡeð.ər/', 'cùng nhau', 'We eat dinner together at seven o’clock.'],
      ],
      ketPet: [
        ['get on well', 'phr v', '/ɡet ɒn wel/', 'hòa thuận với', 'I get on well with my older sister.', 'get on well with sb', 'relationship / relative'],
        ['generation', 'n', '/ˌdʒen.əˈreɪ.ʃən/', 'thế hệ', 'Three generations live happily under one roof.', 'generation gap', 'generate / generational'],
        ['supportive', 'adj', '/səˈpɔː.tɪv/', 'luôn ủng hộ', 'Close friends are supportive during difficult exams.', 'be supportive of sb', 'support / supporter'],
        ['quality time', 'n', '/ˈkwɒl.ə.ti taɪm/', 'thời gian chất lượng', 'Families should spend quality time without screens.', 'spend quality time', 'qualify / qualitative'],
      ],
      fceCae: [
        ['upbringing', 'n', '/ˈʌp.brɪŋ.ɪŋ/', 'sự nuôi dạy từ nhỏ', 'A nurturing upbringing shapes lifelong emotional resilience.', 'strict/supportive upbringing', 'bring up (phrasal verb)'],
        ['confidant', 'n', '/ˈkɒn.fɪ.dænt/', 'người tâm giao', 'Having a trusted confidant eases the pressures of adolescence.', 'trusted confidant', 'see eye to eye (idiom)'],
        ['kinship', 'n', '/ˈkɪn.ʃɪp/', 'mối gắn kết huyết thống/thân tình', 'Extended kinship networks remain vital across many cultures.', 'sense of kinship', 'drift apart (phrasal verb)'],
        ['empathy', 'n', '/ˈem.pə.θi/', 'sự thấu cảm', 'Genuine empathy bridges misunderstandings between generations.', 'demonstrate empathy', 'stand by someone (phrasal verb)'],
      ],
    },
  },
  {
    index: 2,
    topicEn: 'Home and Furniture',
    topicVi: 'Ngôi nhà và Nội thất',
    sceneTheme: 'livingroom',
    heroImage: GENERATED_ILLUSTRATIONS.myFamilyLivingRoom,
    virtualWorldEnvId: 'vw-2',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce'],
    coreVocabByTier: {
      yle: [
        ['armchair', 'n', '/ˈɑːm.tʃeər/', 'ghế bành', 'Grandpa sits in the brown armchair.'],
        ['bookshelf', 'n', '/ˈbʊk.ʃelf/', 'kệ sách', 'There are storybooks on the wooden bookshelf.'],
        ['curtain', 'n', '/ˈkɜː.tən/', 'rèm cửa', 'Please open the curtains to let the light in.'],
        ['upstairs', 'adv', '/ˌʌpˈsteəz/', 'tầng trên', 'My bedroom is upstairs next to the bathroom.'],
      ],
      ketPet: [
        ['spacious', 'adj', '/ˈspeɪ.ʃəs/', 'rộng rãi', 'Their new flat has a bright, spacious living room.', 'spacious interior', 'space / spaciousness'],
        ['cosy', 'adj', '/ˈkəʊ.zi/', 'ấm cúng', 'A warm lamp and soft rug make the room cosy.', 'cosy atmosphere', 'cosily / cosiness'],
        ['renovate', 'v', '/ˈren.ə.veɪt/', 'cải tạo, sửa sang', 'We plan to renovate the kitchen next summer.', 'renovate an old house', 'renovation / renovated'],
        ['convenient', 'adj', '/kənˈviː.ni.ənt/', 'thuận tiện', 'Living near the bus station is very convenient.', 'conveniently located', 'convenience / inconvenient'],
      ],
      fceCae: [
        ['ergonomic', 'adj', '/ˌɜː.ɡəˈnɒm.ɪk/', 'công thái học', 'Ergonomic furniture reduces fatigue during long study sessions.', 'ergonomic layout', 'do up a flat (phrasal verb)'],
        ['minimalist', 'adj', '/ˈmɪn.ɪ.məl.ɪst/', 'tối giản', 'Minimalist interiors prioritize natural light over clutter.', 'minimalist aesthetic', 'feel at home (idiom)'],
        ['insulation', 'n', '/ˌɪn.sjʊˈleɪ.ʃən/', 'vật liệu cách nhiệt', 'Proper thermal insulation dramatically lowers energy consumption.', 'thermal insulation', 'cut down on bills (phrasal verb)'],
        ['housing affordability', 'n', '/ˈhaʊ.zɪŋ əˌfɔː.dəˈbɪl.ə.ti/', 'khả năng chi trả nhà ở', 'Urban planners debate housing affordability for young families.', 'tackle housing affordability', 'settle in (phrasal verb)'],
      ],
    },
  },
  {
    index: 3,
    topicEn: 'School and Education',
    topicVi: 'Trường học và Giáo dục',
    sceneTheme: 'classroom',
    heroImage: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom,
    virtualWorldEnvId: 'vw-3',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['blackboard', 'n', '/ˈblæk.bɔːd/', 'bảng lớp', 'The teacher writes new words on the board.'],
        ['notebook', 'n', '/ˈnəʊt.bʊk/', 'vở ghi chép', 'I draw pictures in my English notebook.'],
        ['library', 'n', '/ˈlaɪ.brər.i/', 'thư viện', 'We read quietly in the school library.'],
        ['subject', 'n', '/ˈsʌb.dʒekt/', 'môn học', 'Science is my favourite school subject.'],
      ],
      ketPet: [
        ['curriculum', 'n', '/kəˈrɪk.jə.ləm/', 'chương trình học', 'Our school curriculum includes coding and robotics.', 'broad curriculum', 'extracurricular'],
        ['assignment', 'n', '/əˈsaɪn.mənt/', 'bài tập được giao', 'Please hand in your history assignment by Friday.', 'complete an assignment', 'assign / assigned'],
        ['revise', 'v', '/rɪˈvaɪz/', 'ôn tập', 'She revises vocabulary flashcards before every test.', 'revise for an exam', 'revision / revised'],
        ['concentrate', 'v', '/ˈkɒn.sən.treɪt/', 'tập trung', 'Quiet rooms help students concentrate on reading.', 'concentrate on sth', 'concentration / concentrated'],
      ],
      fceCae: [
        ['pedagogy', 'n', '/ˈped.ə.ɡɒdʒ.i/', 'phương pháp sư phạm', 'Interactive pedagogy encourages active inquiry over rote learning.', 'student-centred pedagogy', 'catch up on work (phrasal verb)'],
        ['critical thinking', 'n', '/ˌkrɪt.ɪ.kəl ˈθɪŋ.kɪŋ/', 'tư duy phản biện', 'Universities value critical thinking alongside subject knowledge.', 'foster critical thinking', 'learn the ropes (idiom)'],
        ['vocational', 'adj', '/vəʊˈkeɪ.ʃən.əl/', 'hướng nghiệp / dạy nghề', 'Vocational training offers practical pathways into skilled trades.', 'vocational qualification', 'drop out of (phrasal verb)'],
        ['lifelong learning', 'n', '/ˌlaɪf.lɒŋ ˈlɜː.nɪŋ/', 'học tập suốt đời', 'Rapid technological shifts make lifelong learning indispensable.', 'commit to lifelong learning', 'brush up on (phrasal verb)'],
      ],
    },
  },
  {
    index: 4,
    topicEn: 'Daily Routines',
    topicVi: 'Thói quen hằng ngày',
    sceneTheme: 'bedroom',
    heroImage: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast,
    virtualWorldEnvId: 'vw-8',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet'],
    coreVocabByTier: {
      yle: [
        ['wake up', 'phr v', '/weɪk ʌp/', 'thức dậy', 'I wake up at half past six every morning.'],
        ['brush teeth', 'phr', '/brʌʃ tiːθ/', 'đánh răng', 'Always brush your teeth after breakfast.'],
        ['homework', 'n', '/ˈhəʊm.wɜːk/', 'bài tập về nhà', 'Tom finishes his homework before dinner.'],
        ['bedtime', 'n', '/ˈbed.taɪm/', 'giờ đi ngủ', 'At bedtime, Mom reads a short story.'],
      ],
      ketPet: [
        ['schedule', 'n', '/ˈʃed.juːl/', 'lịch trình', 'Keeping a weekly schedule prevents last-minute stress.', 'tight schedule', 'scheduled / reschedule'],
        ['punctual', 'adj', '/ˈpʌŋk.tʃu.əl/', 'đúng giờ', 'Being punctual shows respect for teachers and classmates.', 'be punctual for', 'punctuality / punctually'],
        ['habit', 'n', '/ˈhæb.ɪt/', 'thói quen', 'Reading for twenty minutes daily is a rewarding habit.', 'form a habit', 'habitual / habitually'],
        ['balance', 'n', '/ˈbæl.əns/', 'sự cân bằng', 'Students need a healthy balance between study and rest.', 'strike a balance', 'balanced / imbalance'],
      ],
      fceCae: [
        ['circadian rhythm', 'n', '/sɜːˌkeɪ.di.ən ˈrɪð.əm/', 'nhịp sinh học', 'Late-night screen exposure disrupts the natural circadian rhythm.', 'regulate circadian rhythm', 'wind down (phrasal verb)'],
        ['procrastination', 'n', '/prəˌkræs.tɪˈneɪ.ʃən/', 'sự trì hoãn', 'Breaking projects into milestones curbs procrastination.', 'overcome procrastination', 'put off (phrasal verb)'],
        ['time management', 'n', '/taɪm ˈmæn.ɪdʒ.mənt/', 'quản lý thời gian', 'Effective time management frees space for creative pursuits.', 'master time management', 'burn the midnight oil (idiom)'],
        ['mindful', 'adj', '/ˈmaɪnd.fəl/', 'chánh niệm / tỉnh thức', 'A mindful morning routine improves focus throughout the day.', 'mindful approach', 'keep up with (phrasal verb)'],
      ],
    },
  },
  {
    index: 5,
    topicEn: 'Food and Drinks',
    topicVi: 'Thức ăn và Đồ uống',
    sceneTheme: 'kitchen',
    heroImage: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast,
    virtualWorldEnvId: 'vw-5',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce'],
    coreVocabByTier: {
      yle: [
        ['breakfast', 'n', '/ˈbrek.fəst/', 'bữa sáng', 'I eat eggs and bread for breakfast.'],
        ['pineapple', 'n', '/ˈpaɪn.æp.əl/', 'quả dứa', 'Would you like some sweet pineapple juice?'],
        ['delicious', 'adj', '/dɪˈlɪʃ.əs/', 'ngon miệng', 'This vegetable soup is warm and delicious.'],
        ['hungry', 'adj', '/ˈhʌŋ.ɡri/', 'đói bụng', 'I am hungry after playing football.'],
      ],
      ketPet: [
        ['ingredient', 'n', '/ɪnˈɡriː.di.ənt/', 'nguyên liệu', 'Fresh local ingredients make every dish healthier.', 'key ingredient', 'recipe / nutrition'],
        ['balanced diet', 'n', '/ˌbæl.ənst ˈdaɪ.ət/', 'chế độ ăn cân bằng', 'A balanced diet includes fruit, protein, and whole grains.', 'maintain a balanced diet', 'dietary / dietician'],
        ['vegetarian', 'adj', '/ˌvedʒ.ɪˈteə.ri.ən/', 'ăn chay', 'The café offers several tasty vegetarian sandwiches.', 'vegetarian option', 'vegetable / vegan'],
        ['portion', 'n', '/ˈpɔː.ʃən/', 'khẩu phần', 'Reasonable portions help reduce food waste.', 'generous portion', 'proportion'],
      ],
      fceCae: [
        ['culinary', 'adj', '/ˈkʌl.ɪ.nər.i/', 'thuộc ẩm thực', 'Regional culinary traditions reflect climate and history.', 'culinary heritage', 'cut back on (phrasal verb)'],
        ['processed food', 'n', '/ˌprəʊ.sest ˈfuːd/', 'thực phẩm chế biến sẵn', 'Heavy reliance on ultra-processed food raises health concerns.', 'limit processed food', 'food for thought (idiom)'],
        ['nutritional value', 'n', '/njuːˈtrɪʃ.ən.əl ˈvæl.juː/', 'giá trị dinh dưỡng', 'Transparent labelling clarifies the nutritional value of snacks.', 'assess nutritional value', 'live on (phrasal verb)'],
        ['food security', 'n', '/fuːd sɪˈkjʊə.rə.ti/', 'an ninh lương thực', 'Sustainable agriculture is essential for global food security.', 'ensure food security', 'run out of (phrasal verb)'],
      ],
    },
  },
  {
    index: 6,
    topicEn: 'Animals and Nature',
    topicVi: 'Động vật và Thiên nhiên',
    sceneTheme: 'zoo',
    heroImage: GENERATED_ILLUSTRATIONS.moversStory,
    virtualWorldEnvId: 'vw-4',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['giraffe', 'n', '/dʒɪˈrɑːf/', 'hươu cao cổ', 'The tall giraffe eats green leaves from the tree.'],
        ['dolphin', 'n', '/ˈdɒl.fɪn/', 'cá heo', 'Dolphins are clever animals that live in the sea.'],
        ['forest', 'n', '/ˈfɒr.ɪst/', 'khu rừng', 'Many colourful birds live in the forest.'],
        ['butterfly', 'n', '/ˈbʌt.ə.flaɪ/', 'con bướm', 'A yellow butterfly landed on the flower.'],
      ],
      ketPet: [
        ['habitat', 'n', '/ˈhæb.ɪ.tæt/', 'môi trường sống', 'Protecting wetland habitats saves migrating birds.', 'natural habitat', 'inhabit / inhabitant'],
        ['endangered', 'adj', '/ɪnˈdeɪn.dʒəd/', 'có nguy cơ tuyệt chủng', 'Sea turtles are endangered due to ocean plastic.', 'endangered species', 'danger / dangerous'],
        ['wildlife', 'n', '/ˈwaɪld.laɪf/', 'động vật hoang dã', 'National parks allow visitors to observe wildlife safely.', 'wildlife conservation', 'wild / wilderness'],
        ['ecosystem', 'n', '/ˈiː.kəʊˌsɪs.təm/', 'hệ sinh thái', 'Coral reefs support an extraordinary marine ecosystem.', 'fragile ecosystem', 'ecology / ecological'],
      ],
      fceCae: [
        ['biodiversity', 'n', '/ˌbaɪ.əʊ.daɪˈvɜː.sə.ti/', 'đa dạng sinh học', 'Deforestation poses an unprecedented threat to biodiversity.', 'preserve biodiversity', 'die out (phrasal verb)'],
        ['conservationist', 'n', '/ˌkɒn.səˈveɪ.ʃən.ɪst/', 'nhà bảo tồn', 'Conservationists collaborate with local villages to restore forests.', 'dedicated conservationist', 'in the wild (phrase)'],
        ['rewilding', 'n', '/ˌriːˈwaɪl.dɪŋ/', 'tái hoang dã hóa', 'Rewilding initiatives aim to restore natural ecological processes.', 'rewilding project', 'wipe out (phrasal verb)'],
        ['symbiotic', 'adj', '/ˌsɪm.baɪˈɒt.ɪk/', 'cộng sinh', 'Bees and flowering plants share a crucial symbiotic relationship.', 'symbiotic balance', 'tip of the iceberg (idiom)'],
      ],
    },
  },
  {
    index: 7,
    topicEn: 'Clothes and Fashion',
    topicVi: 'Trang phục và Thời trang',
    sceneTheme: 'market',
    heroImage: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    virtualWorldEnvId: 'vw-7',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce'],
    coreVocabByTier: {
      yle: [
        ['jacket', 'n', '/ˈdʒæk.ɪt/', 'áo khoác', 'Put on your warm blue jacket today.'],
        ['trainers', 'n', '/ˈtreɪ.nəz/', 'giày thể thao', 'I wear white trainers for sports class.'],
        ['scarf', 'n', '/skɑːf/', 'khăn quàng cổ', 'Her red scarf keeps her neck warm.'],
        ['striped', 'adj', '/straɪpt/', 'kẻ sọc', 'The boy is wearing a striped T-shirt.'],
      ],
      ketPet: [
        ['casual', 'adj', '/ˈkæʒ.u.əl/', 'thường ngày, thoải mái', 'Most teenagers prefer casual clothes at weekends.', 'casual wear', 'casually'],
        ['comfortable', 'adj', '/ˈkʌm.fə.tə.bəl/', 'thoải mái', 'Cotton fabrics feel cool and comfortable in summer.', 'feel comfortable in', 'comfort / uncomfortable'],
        ['try on', 'phr v', '/traɪ ɒn/', 'thử đồ', 'Can I try on this sweater in a medium size?', 'try on clothes', 'fit / suit / match'],
        ['fashionable', 'adj', '/ˈfæʃ.ən.ə.bəl/', 'hợp thời trang', 'Second-hand shops can be surprisingly fashionable.', 'fashionable trend', 'fashion / old-fashioned'],
      ],
      fceCae: [
        ['fast fashion', 'n', '/ˌfɑːst ˈfæʃ.ən/', 'thời trang nhanh', 'Critics argue that fast fashion accelerates textile waste.', 'impact of fast fashion', 'wear out (phrasal verb)'],
        ['ethical sourcing', 'n', '/ˈeθ.ɪ.kəl ˈsɔː.sɪŋ/', 'nguồn cung có đạo đức', 'Conscious consumers increasingly demand ethical sourcing.', 'commit to ethical sourcing', 'stand out from the crowd (idiom)'],
        ['self-expression', 'n', '/ˌself.ɪkˈspreʃ.ən/', 'sự thể hiện bản thân', 'Clothing often serves as a subtle medium of self-expression.', 'form of self-expression', 'dress up (phrasal verb)'],
        ['durability', 'n', '/ˌdʒʊə.rəˈbɪl.ə.ti/', 'độ bền', 'Investing in garment durability outweighs short-lived trends.', 'prioritize durability', 'go out of style (idiom)'],
      ],
    },
  },
  {
    index: 8,
    topicEn: 'Toys and Games',
    topicVi: 'Đồ chơi và Trò chơi',
    sceneTheme: 'playground',
    heroImage: GENERATED_ILLUSTRATIONS.startersPark,
    virtualWorldEnvId: 'vw-6',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket'],
    coreVocabByTier: {
      yle: [
        ['skateboard', 'n', '/ˈskeɪt.bɔːd/', 'ván trượt', 'Ben rides his green skateboard in the park.'],
        ['board game', 'n', '/ˈbɔːd ɡeɪm/', 'trò chơi bàn cờ', 'We play a fun board game on rainy days.'],
        ['teddy bear', 'n', '/ˈted.i beər/', 'gấu bông', 'The teddy bear is sitting on the bed.'],
        ['puzzle', 'n', '/ˈpʌz.əl/', 'trò ghép hình', 'Let’s finish this 50-piece animal puzzle.'],
      ],
      ketPet: [
        ['strategy', 'n', '/ˈstræt.ə.dʒi/', 'chiến thuật', 'Chess requires patience and smart strategy.', 'winning strategy', 'strategic / strategist'],
        ['cooperative', 'adj', '/kəʊˈɒp.ər.ə.tɪv/', 'mang tính hợp tác', 'Cooperative games build teamwork among classmates.', 'cooperative play', 'cooperate / cooperation'],
        ['competitive', 'adj', '/kəmˈpet.ɪ.tɪv/', 'cạnh tranh', 'Friendly matches stay enjoyable without being overly competitive.', 'competitive spirit', 'compete / competition'],
        ['imaginative', 'adj', '/ɪˈmædʒ.ɪ.nə.tɪv/', 'giàu trí tưởng tượng', 'Building blocks inspire imaginative play.', 'imaginative design', 'imagine / imagination'],
      ],
      fceCae: [
        ['gamification', 'n', '/ˌɡeɪ.mɪ.fɪˈkeɪ.ʃən/', 'trò chơi hóa', 'Gamification boosts learner engagement when aligned with clear goals.', 'educational gamification', 'level the playing field (idiom)'],
        ['cognitive', 'adj', '/ˈkɒɡ.nə.tɪv/', 'thuộc nhận thức', 'Puzzle-solving stimulates spatial and cognitive flexibility.', 'cognitive development', 'catch on (phrasal verb)'],
        ['recreation', 'n', '/ˌrek.riˈeɪ.ʃən/', 'giải trí lành mạnh', 'Unstructured outdoor recreation remains vital for child well-being.', 'recreational activity', 'join in (phrasal verb)'],
        ['moderation', 'n', '/ˌmɒd.əˈreɪ.ʃən/', 'sự điều độ', 'Video gaming can be enriching when practised in moderation.', 'in moderation', 'get carried away (phrasal verb)'],
      ],
    },
  },
  {
    index: 9,
    topicEn: 'Colours and Shapes',
    topicVi: 'Màu sắc và Hình khối',
    sceneTheme: 'classroom',
    heroImage: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
    virtualWorldEnvId: 'vw-3',
    recommendedLevels: ['starters', 'movers', 'flyers'],
    coreVocabByTier: {
      yle: [
        ['purple', 'adj', '/ˈpɜː.pəl/', 'màu tím', 'The girl has a purple backpack.'],
        ['triangle', 'n', '/ˈtraɪ.æŋ.ɡəl/', 'hình tam giác', 'Draw a yellow triangle on the paper.'],
        ['spotted', 'adj', '/ˈspɒt.ɪd/', 'chấm bi', 'Look at the spotted butterfly on the leaf!'],
        ['bright', 'adj', '/braɪt/', 'tươi sáng', 'She painted the sky bright blue.'],
      ],
      ketPet: [
        ['pattern', 'n', '/ˈpæt.ən/', 'họa tiết, hoa văn', 'The carpet has a traditional geometric pattern.', 'striped/floral pattern', 'patterned'],
        ['contrast', 'n', '/ˈkɒn.trɑːst/', 'độ tương phản', 'Strong colour contrast makes posters easier to read.', 'sharp contrast', 'contrasting'],
        ['shade', 'n', '/ʃeɪd/', 'sắc độ màu', 'We painted the studio a soft shade of green.', 'pale shade of', 'shaded'],
        ['symmetrical', 'adj', '/sɪˈmet.rɪ.kəl/', 'đối xứng', 'Snowflakes have wonderfully symmetrical shapes.', 'symmetrical design', 'symmetry'],
      ],
      fceCae: [
        ['palette', 'n', '/ˈpæl.ət/', 'bảng phối màu', 'Architects select a muted palette to create calm learning spaces.', 'colour palette', 'blend in with (phrasal verb)'],
        ['aesthetic', 'adj', '/iːsˈθet.ɪk/', 'thẩm mỹ', 'Visual clarity balances aesthetic appeal with legibility.', 'aesthetic harmony', 'stand out (phrasal verb)'],
        ['perception', 'n', '/pəˈsep.ʃən/', 'sự tri giác', 'Colour psychology subtly influences human mood and perception.', 'visual perception', 'catch one’s eye (idiom)'],
        ['geometric', 'adj', '/ˌdʒiː.əˈmet.rɪk/', 'hình học', 'Geometric proportions underpin both classical art and modern UI.', 'geometric precision', 'draw attention to (phrase)'],
      ],
    },
  },
  {
    index: 10,
    topicEn: 'Numbers and Time',
    topicVi: 'Con số và Thời gian',
    sceneTheme: 'classroom',
    heroImage: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
    virtualWorldEnvId: 'vw-8',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket'],
    coreVocabByTier: {
      yle: [
        ['quarter past', 'phr', '/ˈkwɔː.tər pɑːst/', 'hơn 15 phút', 'Our English lesson starts at quarter past eight.'],
        ['calendar', 'n', '/ˈkæl.ən.dər/', 'tờ lịch', 'Mark the school trip date on the calendar.'],
        ['twenty', 'num', '/ˈtwen.ti/', 'hai mươi', 'There are twenty desks in the classroom.'],
        ['weekend', 'n', '/ˌwiːkˈend/', 'cuối tuần', 'We visit our grandparents at the weekend.'],
      ],
      ketPet: [
        ['timetable', 'n', '/ˈtaɪmˌteɪ.bəl/', 'thời khóa biểu', 'Check the train timetable before leaving home.', 'bus/school timetable', 'timely'],
        ['deadline', 'n', '/ˈded.laɪn/', 'hạn chót', 'Submitting work ahead of the deadline reduces anxiety.', 'meet a deadline', 'overdue'],
        ['duration', 'n', '/djʊəˈreɪ.ʃən/', 'thời lượng', 'The speaking interview lasts a short duration of ten minutes.', 'for the duration of', 'durable'],
        ['decade', 'n', '/ˈdek.eɪd/', 'thập kỷ', 'Digital classrooms have evolved rapidly over the past decade.', 'over a decade', 'century'],
      ],
      fceCae: [
        ['chronological', 'adj', '/ˌkrɒn.əˈlɒdʒ.ɪ.kəl/', 'theo trình tự thời gian', 'Arrange the historical milestones in chronological order.', 'chronological sequence', 'in the nick of time (idiom)'],
        ['longevity', 'n', '/lɒnˈdʒev.ə.ti/', 'tuổi thọ / sự bền lâu', 'Preventive healthcare has significantly increased human longevity.', 'promote longevity', 'run out of time (phrase)'],
        ['statistical', 'adj', '/stəˈtɪs.tɪ.kəl/', 'mang tính thống kê', 'Journalists must verify statistical claims before publishing.', 'statistical evidence', 'add up (phrasal verb)'],
        ['fleeting', 'adj', '/ˈfliː.tɪŋ/', 'thoáng qua', 'Photography preserves fleeting moments across generations.', 'fleeting glimpse', 'ahead of schedule (phrase)'],
      ],
    },
  },
  {
    index: 11,
    topicEn: 'Weather and Seasons',
    topicVi: 'Thời tiết và Các mùa',
    sceneTheme: 'park',
    heroImage: GENERATED_ILLUSTRATIONS.primarySunnyPark,
    virtualWorldEnvId: 'vw-9',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce'],
    coreVocabByTier: {
      yle: [
        ['rainbow', 'n', '/ˈreɪn.bəʊ/', 'cầu vồng', 'Look at the bright rainbow after the rain!'],
        ['windy', 'adj', '/ˈwɪn.di/', 'có gió', 'It is a great windy day to fly a kite.'],
        ['autumn', 'n', '/ˈɔː.təm/', 'mùa thu', 'Orange leaves fall gently in autumn.'],
        ['umbrella', 'n', '/ʌmˈbrel.ə/', 'cái ô / dù', 'Take your umbrella because it looks cloudy.'],
      ],
      ketPet: [
        ['forecast', 'n', '/ˈfɔː.kɑːst/', 'dự báo thời tiết', 'According to the weather forecast, storms will clear by noon.', 'weather forecast', 'predict / prediction'],
        ['temperature', 'n', '/ˈtem.prə.tʃər/', 'nhiệt độ', 'Temperatures drop sharply in the mountains at night.', 'mild temperature', 'temperate'],
        ['humid', 'adj', '/ˈhjuː.mɪd/', 'ẩm ướt', 'Tropical summers are typically warm and humid.', 'humid climate', 'humidity'],
        ['breeze', 'n', '/briːz/', 'làn gió nhẹ', 'A cool sea breeze makes afternoon walks pleasant.', 'gentle breeze', 'breezy'],
      ],
      fceCae: [
        ['extreme weather', 'n', '/ɪkˈstriːm ˈweð.ər/', 'thời tiết cực đoan', 'Coastal cities are upgrading drainage to withstand extreme weather.', 'extreme weather event', 'clear up (phrasal verb)'],
        ['meteorology', 'n', '/ˌmiː.ti.əˈrɒl.ə.dʒi/', 'khí tượng học', 'Satellite imagery has revolutionized modern meteorology.', 'meteorological data', 'under the weather (idiom)'],
        ['microclimate', 'n', '/ˈmaɪ.krəʊˌklaɪ.mət/', 'vi khí hậu', 'Urban parks create a cooler microclimate during heatwaves.', 'urban microclimate', 'die down (phrasal verb)'],
        ['drought', 'n', '/draʊt/', 'hạn hán', 'Prolonged drought threatens both crops and freshwater reserves.', 'severe drought', 'weather the storm (idiom)'],
      ],
    },
  },
  {
    index: 12,
    topicEn: 'Sports and Hobbies',
    topicVi: 'Thể thao và Sở thích',
    sceneTheme: 'park',
    heroImage: GENERATED_ILLUSTRATIONS.primarySunnyPark,
    virtualWorldEnvId: 'vw-14',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['badminton', 'n', '/ˈbæd.mɪn.tən/', 'cầu lông', 'I play badminton with my dad after school.'],
        ['swimming', 'n', '/ˈswɪm.ɪŋ/', 'bơi lội', 'Swimming keeps my body strong and healthy.'],
        ['guitar', 'n', '/ɡɪˈtɑːr/', 'đàn ghi-ta', 'Lucy practises playing the guitar every evening.'],
        ['cycling', 'n', '/ˈsaɪ.klɪŋ/', 'đạp xe', 'We enjoy cycling along the park path.'],
      ],
      ketPet: [
        ['take up', 'phr v', '/teɪk ʌp/', 'bắt đầu một sở thích', 'I decided to take up photography this term.', 'take up a hobby', 'hobbyist / enthusiast'],
        ['tournament', 'n', '/ˈtʊə.nə.mənt/', 'giải đấu', 'Our school team reached the regional basketball tournament.', 'enter a tournament', 'championship'],
        ['stamina', 'n', '/ˈstæm.ɪ.nə/', 'sức bền', 'Regular jogging steadily improves stamina and mood.', 'build stamina', 'endurance'],
        ['creative', 'adj', '/kriˈeɪ.tɪv/', 'sáng tạo', 'Painting and pottery are wonderfully creative hobbies.', 'creative outlet', 'create / creativity'],
      ],
      fceCae: [
        ['sportsmanship', 'n', '/ˈspɔːts.mən.ʃɪp/', 'tinh thần thể thao cao thượng', 'True sportsmanship values fairness above winning at all costs.', 'exemplify sportsmanship', 'work out (phrasal verb)'],
        ['perseverance', 'n', '/ˌpɜː.sɪˈvɪə.rəns/', 'sự kiên trì', 'Mastering an instrument demands daily perseverance.', 'show perseverance', 'keep at it (phrasal verb)'],
        ['amateur', 'adj', '/ˈæm.ə.tər/', 'nghiệp dư', 'Community leagues give amateur athletes a welcoming stage.', 'amateur vs professional', 'throw in the towel (idiom)'],
        ['camaraderie', 'n', '/ˌkæm.əˈrɑː.dər.i/', 'tình đồng đội gắn kết', 'Team sports foster lifelong camaraderie across backgrounds.', 'sense of camaraderie', 'cheer someone on (phrasal verb)'],
      ],
    },
  },
  {
    index: 13,
    topicEn: 'Health and Well-being',
    topicVi: 'Sức khỏe và Tinh thần',
    sceneTheme: 'hospital',
    heroImage: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom,
    virtualWorldEnvId: 'vw-14',
    recommendedLevels: ['movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['headache', 'n', '/ˈhed.eɪk/', 'đau đầu', 'Drink some water and rest if you have a headache.'],
        ['exercise', 'n', '/ˈek.sə.saɪz/', 'tập thể dục', 'Morning exercise gives us lots of energy.'],
        ['dentist', 'n', '/ˈden.tɪst/', 'nha sĩ', 'We visit the dentist twice a year.'],
        ['sleep well', 'phr', '/sliːp wel/', 'ngủ ngon', 'Children need nine hours to sleep well.'],
      ],
      ketPet: [
        ['mental health', 'n', '/ˌmen.təl ˈhelθ/', 'sức khỏe tinh thần', 'Talking openly with trusted adults supports mental health.', 'protect mental health', 'well-being'],
        ['recover', 'v', '/rɪˈkʌv.ər/', 'hồi phục', 'Warm soup and rest helped him recover quickly from flu.', 'recover from illness', 'recovery'],
        ['active lifestyle', 'n', '/ˌæk.tɪv ˈlaɪf.staɪl/', 'lối sống năng động', 'Walking to school encourages an active lifestyle.', 'lead an active lifestyle', 'sedentary'],
        ['symptom', 'n', '/ˈsɪmp.təm/', 'triệu chứng', 'Tell the doctor clearly about every symptom you notice.', 'mild symptom', 'diagnosis'],
      ],
      fceCae: [
        ['preventive care', 'n', '/prɪˈven.tɪv keər/', 'chăm sóc dự phòng', 'Public health campaigns prioritize preventive care over emergency treatment.', 'invest in preventive care', 'get over an illness (phrasal verb)'],
        ['burnout', 'n', '/ˈbɜːn.aʊt/', 'kiệt sức', 'Unrealistic workloads can trigger academic burnout.', 'prevent burnout', 'recharge one’s batteries (idiom)'],
        ['holistic', 'adj', '/həʊˈlɪs.tɪk/', 'toàn diện', 'A holistic view of health unites physical, emotional, and social well-being.', 'holistic approach', 'cut down on stress (phrasal verb)'],
        ['resilience', 'n', '/rɪˈzɪl.jəns/', 'khả năng phục hồi tinh thần', 'Supportive communities nurture psychological resilience.', 'build resilience', 'in good shape (idiom)'],
      ],
    },
  },
  {
    index: 14,
    topicEn: 'Shopping',
    topicVi: 'Mua sắm',
    sceneTheme: 'market',
    heroImage: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    virtualWorldEnvId: 'vw-12',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce'],
    coreVocabByTier: {
      yle: [
        ['bookshop', 'n', '/ˈbʊk.ʃɒp/', 'hiệu sách', 'Let’s buy a comic at the corner bookshop.'],
        ['price', 'n', '/praɪs/', 'giá tiền', 'What is the price of this blue notebook?'],
        ['basket', 'n', '/ˈbɑː.skɪt/', 'giỏ hàng', 'Put four apples into the shopping basket.'],
        ['cashier', 'n', '/kæʃˈɪər/', 'thu ngân', 'Pay politely at the cashier desk.'],
      ],
      ketPet: [
        ['bargain', 'n', '/ˈbɑː.ɡɪn/', 'món hời / giá tốt', 'This backpack was half price—a real bargain!', 'find a bargain', 'discount / receipt'],
        ['refund', 'n', '/ˈriː.fʌnd/', 'hoàn tiền', 'Keep your receipt in case you need a refund.', 'ask for a refund', 'exchange'],
        ['customer service', 'n', '/ˌkʌs.tə.mər ˈsɜː.vɪs/', 'chăm sóc khách hàng', 'Helpful customer service makes shoppers return.', 'excellent customer service', 'complaint'],
        ['online shopping', 'n', '/ˌɒn.laɪn ˈʃɒp.ɪŋ/', 'mua sắm trực tuyến', 'Online shopping saves time, though you cannot test sizes.', 'compare prices online', 'delivery'],
      ],
      fceCae: [
        ['consumerism', 'n', '/kənˈsjuː.mə.rɪ.zəm/', 'chủ nghĩa tiêu dùng', 'Minimalist movements question unchecked consumerism.', 'curb consumerism', 'shop around (phrasal verb)'],
        ['impulse buying', 'n', '/ˈɪm.pʌls ˈbaɪ.ɪŋ/', 'mua sắm bốc đồng', 'Targeted flash sales are engineered to trigger impulse buying.', 'resist impulse buying', 'pay through the nose (idiom)'],
        ['brick-and-mortar', 'adj', '/ˌbrɪk.ənˈmɔː.tər/', 'cửa hàng truyền thống', 'Brick-and-mortar bookstores survive by hosting community events.', 'brick-and-mortar retail', 'sell out (phrasal verb)'],
        ['ethical consumer', 'n', '/ˈeθ.ɪ.kəl kənˈsjuː.mər/', 'người tiêu dùng có trách nhiệm', 'Ethical consumers check supply chains before purchasing.', 'empower ethical consumers', 'value for money (phrase)'],
      ],
    },
  },
  {
    index: 15,
    topicEn: 'Transport',
    topicVi: 'Giao thông và Phương tiện',
    sceneTheme: 'street',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-10',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['bicycle', 'n', '/ˈbaɪ.sɪ.kəl/', 'xe đạp', 'My sister rides a yellow bicycle to school.'],
        ['helicopter', 'n', '/ˈhel.ɪ.kɒp.tər/', 'trực thăng', 'A red helicopter is flying over the hills.'],
        ['bus stop', 'n', '/ˈbʌs stɒp/', 'trạm xe buýt', 'Wait safely at the bus stop near the gate.'],
        ['traffic light', 'n', '/ˈtræf.ɪk laɪt/', 'đèn giao thông', 'Stop when the traffic light turns red.'],
      ],
      ketPet: [
        ['commute', 'v', '/kəˈmjuːt/', 'đi làm/đi học hằng ngày', 'Thousands of commuters travel by metro every morning.', 'daily commute', 'commuter'],
        ['congestion', 'n', '/kənˈdʒes.tʃən/', 'tắc nghẽn giao thông', 'Dedicated cycle lanes help ease city traffic congestion.', 'traffic congestion', 'congested'],
        ['public transport', 'n', '/ˌpʌb.lɪk ˈtræn.spɔːt/', 'giao thông công cộng', 'Reliable public transport reduces air pollution.', 'use public transport', 'passenger / fare'],
        ['pedestrian', 'n', '/pəˈdes.tri.ən/', 'người đi bộ', 'Always cross the street at the pedestrian crossing.', 'pedestrian zone', 'pavement'],
      ],
      fceCae: [
        ['infrastructure', 'n', '/ˈɪn.frəˌstrʌk.tʃər/', 'cơ sở hạ tầng', 'High-speed rail infrastructure reshapes regional economies.', 'transport infrastructure', 'get around (phrasal verb)'],
        ['zero-emission', 'adj', '/ˌzɪə.rəʊ.ɪˈmɪʃ.ən/', 'không phát thải', 'Cities are transitioning bus fleets to zero-emission vehicles.', 'zero-emission transit', 'cut down on emissions (phrasal verb)'],
        ['autonomous vehicle', 'n', '/ɔːˈtɒn.ə.məs ˈviː.ə.kəl/', 'phương tiện tự hành', 'Autonomous vehicles raise both safety promises and legal questions.', 'deploy autonomous vehicles', 'hit the road (idiom)'],
        ['urban mobility', 'n', '/ˈɜː.bən məʊˈbɪl.ə.ti/', 'di chuyển đô thị', 'Micro-mobility scooters complement traditional urban mobility.', 'sustainable urban mobility', 'hold up traffic (phrasal verb)'],
      ],
    },
  },
  {
    index: 16,
    topicEn: 'Travel and Holidays',
    topicVi: 'Du lịch và Kỳ nghỉ',
    sceneTheme: 'airport',
    heroImage: GENERATED_ILLUSTRATIONS.airportTerminal,
    virtualWorldEnvId: 'vw-22',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['suitcase', 'n', '/ˈsuːt.keɪs/', 'va-li', 'Pack your sunglasses in the blue suitcase.'],
        ['beach', 'n', '/biːtʃ/', 'bãi biển', 'We built a huge sandcastle on the beach.'],
        ['passport', 'n', '/ˈpɑːs.pɔːt/', 'hộ chiếu', 'Show your passport at the airport desk.'],
        ['postcard', 'n', '/ˈpəʊst.kɑːd/', 'bưu thiếp', 'I sent a sunny postcard to my grandma.'],
      ],
      ketPet: [
        ['boarding pass', 'n', '/ˈbɔː.dɪŋ pɑːs/', 'thẻ lên máy bay', 'Please keep your boarding pass ready at Gate 12.', 'show a boarding pass', 'check in / take off'],
        ['itinerary', 'n', '/aɪˈtɪn.ər.ər.i/', 'lịch trình chuyến đi', 'Our travel itinerary includes a museum visit and boat tour.', 'plan an itinerary', 'sightseeing'],
        ['accommodation', 'n', '/əˌkɒm.əˈdeɪ.ʃən/', 'nơi lưu trú', 'We booked cosy family accommodation near the bay.', 'book accommodation', 'accommodate'],
        ['souvenir', 'n', '/ˌsuː.vənˈɪər/', 'quà lưu niệm', 'She bought a handmade ceramic lantern as a souvenir.', 'local souvenir', 'memorable'],
      ],
      fceCae: [
        ['overtourism', 'n', '/ˌəʊ.vəˈtʊə.rɪ.zəm/', 'quá tải du lịch', 'Historic towns impose visitor caps to combat overtourism.', 'mitigate overtourism', 'set off (phrasal verb)'],
        ['cultural immersion', 'n', '/ˈkʌl.tʃər.əl ɪˈmɜː.ʃən/', 'hòa mình vào văn hóa bản địa', 'Homestays offer deeper cultural immersion than resort chains.', 'authentic cultural immersion', 'off the beaten track (idiom)'],
        ['carbon footprint', 'n', '/ˌkɑː.bən ˈfʊt.prɪnt/', 'dấu chân các-bon', 'Overnight trains let travellers shrink their carbon footprint.', 'offset a carbon footprint', 'stop over (phrasal verb)'],
        ['hospitality', 'n', '/ˌhɒs.pɪˈtæl.ə.ti/', 'lòng hiếu khách / ngành dịch vụ', 'Warm local hospitality leaves a lasting impression on visitors.', 'hospitality sector', 'broaden one’s horizons (idiom)'],
      ],
    },
  },
  {
    index: 17,
    topicEn: 'Places in Town',
    topicVi: 'Địa điểm trong Thành phố',
    sceneTheme: 'street',
    heroImage: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    virtualWorldEnvId: 'vw-11',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet'],
    coreVocabByTier: {
      yle: [
        ['post office', 'n', '/ˈpəʊst ˌɒf.ɪs/', 'bưu điện', 'The post office is opposite the park.'],
        ['cinema', 'n', '/ˈsɪn.ə.mə/', 'rạp chiếu phim', 'Let’s meet outside the cinema at four.'],
        ['museum', 'n', '/mjuːˈziː.əm/', 'bảo tàng', 'We saw dinosaur bones at the city museum.'],
        ['opposite', 'prep', '/ˈɒp.ə.zɪt/', 'đối diện', 'The café is opposite the library.'],
      ],
      ketPet: [
        ['neighbourhood', 'n', '/ˈneɪ.bə.hʊd/', 'khu phố lân cận', 'Our neighbourhood is peaceful and full of green trees.', 'lively neighbourhood', 'neighbour / community'],
        ['landmark', 'n', '/ˈlænd.mɑːk/', 'công trình biểu tượng', 'The old stone bridge is the town’s most famous landmark.', 'historic landmark', 'monument'],
        ['directions', 'n', '/daɪˈrek.ʃənz/', 'chỉ đường', 'Excuse me, could you give me directions to the station?', 'ask for directions', 'go straight ahead'],
        ['facility', 'n', '/fəˈsɪl.ə.ti/', 'tiện ích, cơ sở vật chất', 'The youth centre has modern sports facilities.', 'public facilities', 'amenities'],
      ],
      fceCae: [
        ['urban regeneration', 'n', '/ˈɜː.bən rɪˌdʒen.əˈreɪ.ʃən/', 'tái thiết đô thị', 'Urban regeneration turned abandoned docks into cultural hubs.', 'promote urban regeneration', 'spring up (phrasal verb)'],
        ['civic space', 'n', '/ˈsɪv.ɪk speɪs/', 'không gian công cộng', 'Accessible civic spaces encourage interaction across age groups.', 'vibrant civic space', 'a stone’s throw away (idiom)'],
        ['gentrification', 'n', '/ˌdʒen.trɪ.fɪˈkeɪ.ʃən/', 'quá trình chỉnh trang nâng giá khu phố', 'Residents debate whether gentrification displaces long-time shopkeepers.', 'effects of gentrification', 'run down (phrasal verb)'],
        ['walkability', 'n', '/ˌwɔː.kəˈbɪl.ə.ti/', 'khả năng đi bộ thuận tiện', 'Urbanists measure walkability when ranking liveable cities.', 'enhance walkability', 'hustle and bustle (idiom)'],
      ],
    },
  },
  {
    index: 18,
    topicEn: 'Jobs and Occupations',
    topicVi: 'Nghề nghiệp và Công việc',
    sceneTheme: 'office-interview',
    heroImage: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    virtualWorldEnvId: 'vw-27',
    recommendedLevels: ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['firefighter', 'n', '/ˈfaɪəˌfaɪ.tər/', 'lính cứu hỏa', 'The brave firefighter helps keep our town safe.'],
        ['pilot', 'n', '/ˈpaɪ.lət/', 'phi công', 'My uncle is a pilot who flies big planes.'],
        ['chef', 'n', '/ʃef/', 'đầu bếp', 'The chef wears a tall white hat in the kitchen.'],
        ['nurse', 'n', '/nɜːs/', 'y tá', 'The kind nurse looks after patients at the clinic.'],
      ],
      ketPet: [
        ['colleague', 'n', '/ˈkɒl.iːɡ/', 'đồng nghiệp', 'Good teamwork starts with listening to every colleague.', 'work with colleagues', 'collaborate'],
        ['part-time', 'adj', '/ˌpɑːtˈtaɪm/', 'bán thời gian', 'Older students sometimes take a part-time summer job.', 'part-time role', 'full-time / volunteer'],
        ['qualification', 'n', '/ˌkwɒl.ɪ.fɪˈkeɪ.ʃən/', 'bằng cấp, trình độ', 'Language certificates are valuable qualifications for work.', 'gain a qualification', 'qualify / qualified'],
        ['responsibility', 'n', '/rɪˌspɒn.səˈbɪl.ə.ti/', 'trách nhiệm', 'Managing a project teaches real-world responsibility.', 'take responsibility for', 'responsible'],
      ],
      fceCae: [
        ['entrepreneurship', 'n', '/ˌɒn.trə.prəˈnɜː.ʃɪp/', 'tinh thần khởi nghiệp', 'Youth entrepreneurship programmes nurture problem-solving skills.', 'foster entrepreneurship', 'take on a role (phrasal verb)'],
        ['remote work', 'n', '/rɪˈməʊt wɜːk/', 'làm việc từ xa', 'Hybrid and remote work reshape how teams build trust.', 'adapt to remote work', 'climb the career ladder (idiom)'],
        ['transferable skills', 'n', '/trænsˈfɜː.rə.bəl skɪlz/', 'kỹ năng chuyển đổi linh hoạt', 'Communication and analysis are prized transferable skills.', 'develop transferable skills', 'carry out (phrasal verb)'],
        ['job satisfaction', 'n', '/dʒɒb ˌsæt.ɪsˈfæk.ʃən/', 'sự hài lòng với công việc', 'Meaningful impact often predicts job satisfaction more than salary alone.', 'achieve job satisfaction', 'burn out (phrasal verb)'],
      ],
    },
  },
  {
    index: 19,
    topicEn: 'Festivals and Celebrations',
    topicVi: 'Lễ hội và Dịp kỷ niệm',
    sceneTheme: 'park',
    heroImage: GENERATED_ILLUSTRATIONS.flyersMuseum,
    virtualWorldEnvId: 'vw-16',
    recommendedLevels: ['movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['lantern', 'n', '/ˈlæn.tən/', 'đèn lồng', 'Children carry glowing star lanterns in autumn.'],
        ['fireworks', 'n', '/ˈfaɪə.wɜːks/', 'pháo hoa', 'Bright fireworks lit up the New Year sky.'],
        ['parade', 'n', '/pəˈreɪd/', 'diễu hành', 'A colourful music parade walked down the street.'],
        ['present', 'n', '/ˈprez.ənt/', 'món quà', 'I wrapped a birthday present for my friend.'],
      ],
      ketPet: [
        ['tradition', 'n', '/trəˈdɪʃ.ən/', 'truyền thống', 'Sharing traditional dishes brings relatives together.', 'keep a tradition alive', 'traditional'],
        ['celebration', 'n', '/ˌsel.əˈbreɪ.ʃən/', 'lễ kỷ niệm', 'The village hosted a lively harvest celebration.', 'join the celebration', 'celebrate'],
        ['atmosphere', 'n', '/ˈæt.mə.sfɪər/', 'bầu không khí', 'Music and lanterns created a joyful festive atmosphere.', 'festive atmosphere', 'atmospheric'],
        ['custom', 'n', '/ˈkʌs.təm/', 'phong tục', 'Giving lucky envelopes is a cherished New Year custom.', 'local custom', 'customary'],
      ],
      fceCae: [
        ['intangible heritage', 'n', '/ɪnˈtæn.dʒə.bəl ˈher.ɪ.tɪdʒ/', 'di sản phi vật thể', 'Folk music festivals safeguard intangible cultural heritage.', 'preserve intangible heritage', 'pass down (phrasal verb)'],
        ['commercialization', 'n', '/kəˌmɜː.ʃəl.aɪˈzeɪ.ʃən/', 'sự thương mại hóa', 'Some worry that commercialization dilutes traditional meanings.', 'resist commercialization', 'get into the spirit of (idiom)'],
        ['commemorate', 'v', '/kəˈmem.ə.reɪt/', 'tưởng niệm, kỷ niệm', 'Annual ceremonies commemorate pivotal historical achievements.', 'commemorate an event', 'look forward to (phrasal verb)'],
        ['social cohesion', 'n', '/ˌsəʊ.ʃəl kəʊˈhiː.ʒən/', 'sự gắn kết xã hội', 'Shared public festivities reinforce social cohesion in diverse cities.', 'strengthen social cohesion', 'bring people together (phrase)'],
      ],
    },
  },
  {
    index: 20,
    topicEn: 'Technology',
    topicVi: 'Công nghệ',
    sceneTheme: 'ai-lab',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-26',
    recommendedLevels: ['flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['tablet', 'n', '/ˈtæb.lət/', 'máy tính bảng', 'I practise listening on my tablet at home.'],
        ['robot', 'n', '/ˈrəʊ.bɒt/', 'rô-bốt', 'Our science club built a tiny walking robot.'],
        ['keyboard', 'n', '/ˈkiː.bɔːd/', 'bàn phím', 'Type the new English word on the keyboard.'],
        ['screen', 'n', '/skriːn/', 'màn hình', 'Take a break from the screen every half hour.'],
      ],
      ketPet: [
        ['application', 'n', '/ˌæp.lɪˈkeɪ.ʃən/', 'ứng dụng', 'Language applications help learners review words offline.', 'educational app', 'download / update'],
        ['device', 'n', '/dɪˈvaɪs/', 'thiết bị', 'Smart devices connect students to digital libraries.', 'digital device', 'gadget'],
        ['cybersecurity', 'n', '/ˌsaɪ.bə.sɪˈkjʊə.rə.ti/', 'an ninh mạng', 'Strong passwords are the first rule of cybersecurity.', 'online safety', 'privacy'],
        ['innovation', 'n', '/ˌɪn.əˈveɪ.ʃən/', 'sự đổi mới sáng tạo', 'Solar batteries represent a breakthrough innovation.', 'technological innovation', 'innovate / innovative'],
      ],
      fceCae: [
        ['digital divide', 'n', '/ˌdɪdʒ.ɪ.təl dɪˈvaɪd/', 'khoảng cách số', 'Expanding rural broadband narrows the global digital divide.', 'bridge the digital divide', 'keep pace with (phrase)'],
        ['obsolescence', 'n', '/ˌɒb.səlˈes.əns/', 'sự lỗi thời', 'Planned obsolescence accelerates electronic waste worldwide.', 'planned obsolescence', 'phase out (phrasal verb)'],
        ['ubiquitous', 'adj', '/juːˈbɪk.wɪ.təs/', 'phổ biến khắp nơi', 'Cloud computing has become ubiquitous in modern workplaces.', 'ubiquitous presence', 'cutting-edge (idiom)'],
        ['data privacy', 'n', '/ˈdeɪ.tə ˈprɪv.ə.si/', 'quyền riêng tư dữ liệu', 'Strict regulation is needed to uphold citizen data privacy.', 'safeguard data privacy', 'log in / opt out (phrasal verb)'],
      ],
    },
  },
  {
    index: 21,
    topicEn: 'Communication',
    topicVi: 'Giao tiếp và Ngôn ngữ',
    sceneTheme: 'classroom',
    heroImage: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom,
    virtualWorldEnvId: 'vw-20',
    recommendedLevels: ['ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['message', 'n', '/ˈmes.ɪdʒ/', 'tin nhắn', 'I sent a kind birthday message to my cousin.'],
        ['listen', 'v', '/ˈlɪs.ən/', 'lắng nghe', 'Listen carefully before you answer the question.'],
        ['smile', 'v', '/smaɪl/', 'mỉm cười', 'A warm smile helps you make new friends.'],
        ['language', 'n', '/ˈlæŋ.ɡwɪdʒ/', 'ngôn ngữ', 'English is a useful international language.'],
      ],
      ketPet: [
        ['body language', 'n', '/ˈbɒd.i ˌlæŋ.ɡwɪdʒ/', 'ngôn ngữ cơ thể', 'Eye contact and open body language show confidence.', 'read body language', 'gesture / expression'],
        ['misunderstanding', 'n', '/ˌmɪs.ʌn.dəˈstæn.dɪŋ/', 'sự hiểu lầm', 'Asking clarifying questions prevents misunderstandings.', 'clear up a misunderstanding', 'misunderstand'],
        ['fluent', 'adj', '/ˈfluː.ənt/', 'trôi chảy', 'Daily speaking practice helps learners become more fluent.', 'speak fluently', 'fluency'],
        ['express', 'v', '/ɪkˈspres/', 'diễn đạt', 'Use linking words to express your opinion clearly.', 'express an opinion', 'expression / expressive'],
      ],
      fceCae: [
        ['nuance', 'n', '/ˈnjuː.ɑːns/', 'sắc thái tinh tế', 'Advanced speakers convey nuance through tone and word choice.', 'subtle nuance', 'get a point across (phrasal verb)'],
        ['articulate', 'adj', '/ɑːˈtɪk.jə.lət/', 'diễn đạt mạch lạc, rõ ràng', 'Articulate presenters adapt their register to the audience.', 'highly articulate', 'speak the same language (idiom)'],
        ['intercultural', 'adj', '/ˌɪn.təˈkʌl.tʃər.əl/', 'liên văn hóa', 'Intercultural competence is essential in global teams.', 'intercultural dialogue', 'break the ice (idiom)'],
        ['active listening', 'n', '/ˌæk.tɪv ˈlɪs.ən.ɪŋ/', 'lắng nghe chủ động', 'Active listening turns debates into constructive exchanges.', 'practise active listening', 'pick up on (phrasal verb)'],
      ],
    },
  },
  {
    index: 22,
    topicEn: 'Environment',
    topicVi: 'Môi trường',
    sceneTheme: 'eco-tourism',
    heroImage: GENERATED_ILLUSTRATIONS.flyersStory,
    virtualWorldEnvId: 'vw-17',
    recommendedLevels: ['movers', 'flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['recycle', 'v', '/ˌriːˈsaɪ.kəl/', 'tái chế', 'We recycle paper and plastic bottles at school.'],
        ['clean water', 'n', '/kliːn ˈwɔː.tər/', 'nước sạch', 'Turn off the tap to save clean water.'],
        ['plant trees', 'phr', '/plɑːnt triːz/', 'trồng cây', 'Students plant young trees around the yard.'],
        ['rubbish bin', 'n', '/ˈrʌb.ɪʃ bɪn/', 'thùng rác', 'Put empty wrappers in the rubbish bin.'],
      ],
      ketPet: [
        ['renewable energy', 'n', '/rɪˌnjuː.ə.bəl ˈen.ə.dʒi/', 'năng lượng tái tạo', 'Wind turbines and solar panels generate renewable energy.', 'invest in renewable energy', 'solar / wind power'],
        ['pollution', 'n', '/pəˈluː.ʃən/', 'ô nhiễm', 'Cycling short distances cuts urban air pollution.', 'reduce pollution', 'pollute / pollutant'],
        ['reusable', 'adj', '/ˌriːˈjuː.zə.bəl/', 'tái sử dụng được', 'Carry a reusable water bottle instead of single-use plastic.', 'reusable bag', 'reuse / disposable'],
        ['conservation', 'n', '/ˌkɒn.səˈveɪ.ʃən/', 'sự bảo tồn', 'Water conservation matters especially during dry months.', 'energy conservation', 'conserve'],
      ],
      fceCae: [
        ['carbon neutrality', 'n', '/ˌkɑː.bən njuːˈtræl.ə.ti/', 'trung hòa các-bon', 'Nations are setting ambitious roadmaps toward carbon neutrality.', 'achieve carbon neutrality', 'use up (phrasal verb)'],
        ['degradation', 'n', '/ˌdeɡ.rəˈdeɪ.ʃən/', 'sự suy thoái', 'Soil degradation undermines agricultural yields across regions.', 'environmental degradation', 'a drop in the ocean (idiom)'],
        ['circular economy', 'n', '/ˌsɜː.kjə.lər ɪˈkɒn.ə.mi/', 'kinh tế tuần hoàn', 'A circular economy designs products for repair and reuse.', 'transition to a circular economy', 'phase out fossil fuels (phrasal verb)'],
        ['mitigation', 'n', '/ˌmɪt.ɪˈɡeɪ.ʃən/', 'sự giảm nhẹ tác động', 'Climate mitigation must proceed alongside coastal adaptation.', 'mitigation strategy', 'stem the tide (idiom)'],
      ],
    },
  },
  {
    index: 23,
    topicEn: 'Culture and Heritage',
    topicVi: 'Văn hóa và Di sản',
    sceneTheme: 'heritage-museum',
    heroImage: GENERATED_ILLUSTRATIONS.flyersMuseum,
    virtualWorldEnvId: 'vw-23',
    recommendedLevels: ['flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['statue', 'n', '/ˈstætʃ.uː/', 'bức tượng', 'There is an ancient stone statue in the museum.'],
        ['music', 'n', '/ˈmjuː.zɪk/', 'âm nhạc', 'Traditional music tells stories of the past.'],
        ['painting', 'n', '/ˈpeɪn.tɪŋ/', 'bức tranh', 'We admired a colourful silk painting in the hall.'],
        ['castle', 'n', '/ˈkɑː.səl/', 'lâu đài', 'The old castle stands on top of the hill.'],
      ],
      ketPet: [
        ['heritage', 'n', '/ˈher.ɪ.tɪdʒ/', 'di sản', 'Ancient temples and folk songs are part of our heritage.', 'cultural heritage', 'inherit / historic'],
        ['exhibition', 'n', '/ˌek.sɪˈbɪʃ.ən/', 'triển lãm', 'The museum opened an interactive pottery exhibition.', 'visit an exhibition', 'exhibit / artefact'],
        ['craftsmanship', 'n', '/ˈkrɑːfts.mən.ʃɪp/', 'tay nghề thủ công tinh xảo', 'Handwoven textiles showcase remarkable craftsmanship.', 'traditional craftsmanship', 'artisan'],
        ['preserve', 'v', '/prɪˈzɜːv/', 'gìn giữ, bảo tồn', 'Digital archives help preserve fragile manuscripts.', 'preserve history', 'preservation'],
      ],
      fceCae: [
        ['cultural identity', 'n', '/ˈkʌl.tʃər.əl aɪˈden.tə.ti/', 'bản sắc văn hóa', 'Language revitalization strengthens indigenous cultural identity.', 'maintain cultural identity', 'hand down (phrasal verb)'],
        ['patrimony', 'n', '/ˈpæt.rɪ.mə.ni/', 'di sản cha ông để lại', 'Restoring historic architecture safeguards national patrimony.', 'architectural patrimony', 'stand the test of time (idiom)'],
        ['curation', 'n', '/kjʊəˈreɪ.ʃən/', 'công tác giám tuyển', 'Thoughtful curation connects historical artefacts with contemporary audiences.', 'museum curation', 'bring to life (idiom)'],
        ['globalization', 'n', '/ˌɡləʊ.bəl.aɪˈzeɪ.ʃən/', 'toàn cầu hóa', 'Globalization enriches artistic exchange while challenging local customs.', 'impact of globalization', 'blend together (phrasal verb)'],
      ],
    },
  },
  {
    index: 24,
    topicEn: 'Science and Discovery',
    topicVi: 'Khoa học và Khám phá',
    sceneTheme: 'ai-lab',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-24',
    recommendedLevels: ['flyers', 'ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['planet', 'n', '/ˈplæn.ɪt/', 'hành tinh', 'Earth is our green and blue planet.'],
        ['telescope', 'n', '/ˈtel.ɪ.skəʊp/', 'kính thiên văn', 'We looked at the bright moon through a telescope.'],
        ['experiment', 'n', '/ɪkˈsper.ɪ.mənt/', 'thí nghiệm', 'Our class did a fun water experiment today.'],
        ['inventor', 'n', '/ɪnˈven.tər/', 'nhà phát minh', 'Inventors ask clever questions to solve problems.'],
      ],
      ketPet: [
        ['laboratory', 'n', '/ləˈbɒr.ə.tər.i/', 'phòng thí nghiệm', 'Wear safety glasses inside the science laboratory.', 'research laboratory', 'scientist / scientific'],
        ['evidence', 'n', '/ˈev.ɪ.dəns/', 'bằng chứng', 'Researchers gather reliable evidence before drawing conclusions.', 'scientific evidence', 'prove / proof'],
        ['breakthrough', 'n', '/ˈbreɪk.θruː/', 'bước đột phá', 'Clean water filtration was a life-saving breakthrough.', 'major breakthrough', 'discovery'],
        ['hypothesis', 'n', '/haɪˈpɒθ.ə.sɪs/', 'giả thuyết', 'Students test a hypothesis by observing carefully.', 'test a hypothesis', 'theory'],
      ],
      fceCae: [
        ['empirical', 'adj', '/ɪmˈpɪr.ɪ.kəl/', 'dựa trên thực nghiệm', 'Peer-reviewed journals insist on rigorous empirical validation.', 'empirical findings', 'carry out trials (phrasal verb)'],
        ['interdisciplinary', 'adj', '/ˌɪn.təˈdɪs.ə.plɪ.nər.i/', 'liên ngành', 'Climate modelling relies on interdisciplinary collaboration.', 'interdisciplinary research', 'break new ground (idiom)'],
        ['peer review', 'n', '/ˌpɪə rɪˈvjuː/', 'phản biện khoa học', 'Independent peer review maintains integrity in published science.', 'undergo peer review', 'rule out (phrasal verb)'],
        ['curiosity-driven', 'adj', '/ˌkjʊə.riˈɒs.ə.ti ˈdrɪv.ən/', 'thúc đẩy bởi sự tò mò', 'Curiosity-driven basic science often sparks unforeseen applications.', 'curiosity-driven inquiry', 'push the boundaries (idiom)'],
      ],
    },
  },
  {
    index: 25,
    topicEn: 'Future Careers',
    topicVi: 'Nghề nghiệp Tương lai',
    sceneTheme: 'office-interview',
    heroImage: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    virtualWorldEnvId: 'vw-28',
    recommendedLevels: ['ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['dream job', 'n', '/driːm dʒɒb/', 'nghề nghiệp mơ ước', 'My dream job is to design green parks.'],
        ['engineer', 'n', '/ˌen.dʒɪˈnɪər/', 'kỹ sư', 'An engineer builds bridges and solar cars.'],
        ['artist', 'n', '/ˈɑː.tɪst/', 'họa sĩ / nghệ sĩ', 'She wants to be a storybook artist.'],
        ['scientist', 'n', '/ˈsaɪ.ən.tɪst/', 'nhà khoa học', 'A marine scientist studies ocean animals.'],
      ],
      ketPet: [
        ['career path', 'n', '/kəˈrɪər pɑːθ/', 'lộ trình nghề nghiệp', 'Exploring internships helps teenagers choose a career path.', 'choose a career path', 'ambition'],
        ['internship', 'n', '/ˈɪn.tɜːn.ʃɪp/', 'kỳ thực tập', 'A summer internship provides hands-on workplace insight.', 'complete an internship', 'mentor'],
        ['adaptable', 'adj', '/əˈdæp.tə.bəl/', 'dễ thích nghi', 'Being adaptable is vital as new professions emerge.', 'highly adaptable', 'adapt / adaptability'],
        ['interview', 'n', '/ˈɪn.tə.vjuː/', 'buổi phỏng vấn', 'Prepare clear examples before attending a job interview.', 'job interview', 'candidate / interviewer'],
      ],
      fceCae: [
        ['reskilling', 'n', '/ˌriːˈskɪl.ɪŋ/', 'đào tạo lại kỹ năng', 'Automation underscores the importance of continuous reskilling.', 'workforce reskilling', 'branch out (phrasal verb)'],
        ['employability', 'n', '/ɪmˌplɔɪ.əˈbɪl.ə.ti/', 'khả năng tuyển dụng', 'Cross-cultural communication markedly enhances graduate employability.', 'boost employability', 'get one’s foot in the door (idiom)'],
        ['portfolio career', 'n', '/pɔːtˈfəʊ.li.əʊ kəˈrɪər/', 'sự nghiệp đa vai trò', 'Many creatives build a portfolio career combining design and teaching.', 'pursue a portfolio career', 'take on (phrasal verb)'],
        ['mentorship', 'n', '/ˈmen.tɔː.ʃɪp/', 'sự cố vấn nghề nghiệp', 'Structured mentorship accelerates early-career confidence.', 'seek mentorship', 'think outside the box (idiom)'],
      ],
    },
  },
  {
    index: 26,
    topicEn: 'Media and Entertainment',
    topicVi: 'Truyền thông và Giải trí',
    sceneTheme: 'cafe',
    heroImage: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom,
    virtualWorldEnvId: 'vw-16',
    recommendedLevels: ['ket', 'pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['cartoon', 'n', '/kɑːˈtuːn/', 'phim hoạt hình', 'We watched a funny animal cartoon together.'],
        ['concert', 'n', '/ˈkɒn.sət/', 'buổi hòa nhạc', 'The school band played at the spring concert.'],
        ['magazine', 'n', '/ˌmæɡ.əˈziːn/', 'tạp chí', 'This children’s magazine has nature stories.'],
        ['actor', 'n', '/ˈæk.tər/', 'diễn viên', 'The young actor remembered every line on stage.'],
      ],
      ketPet: [
        ['documentary', 'n', '/ˌdɒk.jəˈmen.tər.i/', 'phim tài liệu', 'We watched a fascinating wildlife documentary last night.', 'nature documentary', 'soundtrack / episode'],
        ['headline', 'n', '/ˈhed.laɪn/', 'tiêu đề báo', 'Always read beyond the headline before sharing news.', 'front-page headline', 'journalist'],
        ['review', 'n', '/rɪˈvjuː/', 'bài đánh giá', 'Her film review praised the acting and photography.', 'write a review', 'recommend / plot'],
        ['podcast', 'n', '/ˈpɒd.kɑːst/', 'chương trình phát thanh số', 'Listening to English podcasts builds natural rhythm.', 'educational podcast', 'broadcast'],
      ],
      fceCae: [
        ['media literacy', 'n', '/ˈmiː.di.ə ˈlɪt.ər.ə.si/', 'năng lực đọc hiểu truyền thông', 'Schools teach media literacy to help youths evaluate sources critically.', 'cultivate media literacy', 'check out (phrasal verb)'],
        ['misinformation', 'n', '/ˌmɪs.ɪn.fəˈmeɪ.ʃən/', 'thông tin sai lệch', 'Rapid sharing algorithms can amplify misinformation effortlessly.', 'combat misinformation', 'take with a pinch of salt (idiom)'],
        ['editorial independence', 'n', '/ˌed.ɪˈtɔː.ri.əl ˌɪn.dɪˈpen.dəns/', 'độc lập biên tập', 'Quality journalism relies on editorial independence and fact-checking.', 'uphold editorial independence', 'come across (phrasal verb)'],
        ['streaming era', 'n', '/ˈstriː.mɪŋ ˈɪə.rə/', 'kỷ nguyên phát trực tuyến', 'The streaming era has transformed cinema attendance and storytelling.', 'in the streaming era', 'binge-watch (compound verb)'],
      ],
    },
  },
  {
    index: 27,
    topicEn: 'Social Relationships',
    topicVi: 'Mối quan hệ Xã hội',
    sceneTheme: 'cafe',
    heroImage: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom,
    virtualWorldEnvId: 'vw-21',
    recommendedLevels: ['pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['neighbour', 'n', '/ˈneɪ.bər/', 'hàng xóm', 'Our kind neighbour shares mangoes from her garden.'],
        ['teamwork', 'n', '/ˈtiːm.wɜːk/', 'làm việc nhóm', 'Good teamwork helped us build the science model.'],
        ['polite', 'adj', '/pəˈlaɪt/', 'lịch sự', 'Saying please and thank you is polite.'],
        ['share', 'v', '/ʃeər/', 'chia sẻ', 'Friends share pencils and ideas in class.'],
      ],
      ketPet: [
        ['volunteer', 'v', '/ˌvɒl.ənˈtɪər/', 'tình nguyện', 'Students volunteer at the community library on Saturdays.', 'volunteer work', 'voluntary / charity'],
        ['trustworthy', 'adj', '/ˈtrʌstˌwɜː.ði/', 'đáng tin cậy', 'A trustworthy friend keeps promises and listens kindly.', 'be trustworthy', 'trust / loyal'],
        ['peer pressure', 'n', '/ˈpɪə ˌpreʃ.ər/', 'áp lực đồng trang lứa', 'Confident teenagers learn how to resist negative peer pressure.', 'handle peer pressure', 'influence'],
        ['compromise', 'n', '/ˈkɒm.prə.maɪz/', 'sự thỏa hiệp', 'Healthy friendships rely on fairness and compromise.', 'reach a compromise', 'cooperate'],
      ],
      fceCae: [
        ['civic engagement', 'n', '/ˈsɪv.ɪk ɪnˈɡeɪdʒ.mənt/', 'sự tham gia cộng đồng', 'Youth volunteering deepens long-term civic engagement.', 'promote civic engagement', 'reach out to (phrasal verb)'],
        ['mutual respect', 'n', '/ˈmjuː.tʃu.əl rɪˈspekt/', 'sự tôn trọng lẫn nhau', 'Constructive dialogue rests on mutual respect even amid disagreement.', 'foster mutual respect', 'meet halfway (idiom)'],
        ['social isolation', 'n', '/ˌsəʊ.ʃəl ˌaɪ.səˈleɪ.ʃən/', 'sự cô lập xã hội', 'Community clubs help alleviate social isolation among older residents.', 'alleviate social isolation', 'fall out with (phrasal verb)'],
        ['altruism', 'n', '/ˈæl.tru.ɪ.zəm/', 'lòng vị tha', 'Everyday acts of altruism quietly strengthen neighbourhood trust.', 'genuine altruism', 'go the extra mile (idiom)'],
      ],
    },
  },
  {
    index: 28,
    topicEn: 'Global Issues',
    topicVi: 'Các vấn đề Toàn cầu',
    sceneTheme: 'heritage-museum',
    heroImage: GENERATED_ILLUSTRATIONS.caeAcademicDebate,
    virtualWorldEnvId: 'vw-29',
    recommendedLevels: ['pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['world', 'n', '/wɜːld/', 'thế giới', 'Children around the world love learning and playing.'],
        ['help', 'v', '/help/', 'giúp đỡ', 'We can help our planet by saving energy.'],
        ['peace', 'n', '/piːs/', 'hòa bình', 'People everywhere hope to live in peace.'],
        ['earth', 'n', '/ɜːθ/', 'Trái Đất', 'Let’s keep the Earth green and clean.'],
      ],
      ketPet: [
        ['climate change', 'n', '/ˈklaɪ.mət tʃeɪndʒ/', 'biến đổi khí hậu', 'Young people worldwide discuss practical responses to climate change.', 'tackle climate change', 'global warming'],
        ['international', 'adj', '/ˌɪn.təˈnæʃ.ən.əl/', 'quốc tế', 'International cooperation speeds up medical research.', 'international partnership', 'global'],
        ['inequality', 'n', '/ˌɪn.ɪˈkwɒl.ə.ti/', 'bất bình đẳng', 'Access to quality schooling helps reduce social inequality.', 'bridge inequality', 'equal / equality'],
        ['clean energy', 'n', '/kliːn ˈen.ə.dʒi/', 'năng lượng sạch', 'Communities are switching to affordable clean energy.', 'invest in clean energy', 'sustainable'],
      ],
      fceCae: [
        ['multilateral', 'adj', '/ˌmʌl.tiˈlæt.ər.əl/', 'đa phương', 'Transboundary challenges require sustained multilateral agreements.', 'multilateral cooperation', 'step up efforts (phrasal verb)'],
        ['humanitarian', 'adj', '/hjuːˌmæn.ɪˈteə.ri.ən/', 'nhân đạo', 'Humanitarian aid agencies coordinate rapid disaster relief.', 'humanitarian response', 'a wake-up call (idiom)'],
        ['geopolitical', 'adj', '/ˌdʒiː.əʊ.pəˈlɪt.ɪ.kəl/', 'địa chính trị', 'Supply chains are increasingly shaped by geopolitical stability.', 'geopolitical shift', 'bring about change (phrasal verb)'],
        ['equitable access', 'n', '/ˈek.wɪ.tə.bəl ˈæk.ses/', 'tiếp cận công bằng', 'Equitable access to education unlocks regional prosperity.', 'guarantee equitable access', 'common ground (idiom)'],
      ],
    },
  },
  {
    index: 29,
    topicEn: 'Sustainable Living',
    topicVi: 'Lối sống Bền vững',
    sceneTheme: 'eco-tourism',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-30',
    recommendedLevels: ['pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['solar', 'adj', '/ˈsəʊ.lər/', 'năng lượng mặt trời', 'Solar panels on the roof make clean electricity.'],
        ['garden', 'n', '/ˈɡɑː.dən/', 'khu vườn', 'We grow fresh herbs in our balcony garden.'],
        ['save', 'v', '/seɪv/', 'tiết kiệm', 'Switch off lights to save electricity.'],
        ['nature', 'n', '/ˈneɪ.tʃər/', 'thiên nhiên', 'Respect animals and plants when visiting nature.'],
      ],
      ketPet: [
        ['eco-friendly', 'adj', '/ˌiː.kəʊˈfrend.li/', 'thân thiện môi trường', 'Bamboo toothbrushes are a simple eco-friendly swap.', 'eco-friendly habit', 'sustainable'],
        ['compost', 'v', '/ˈkɒm.pɒst/', 'ủ phân hữu cơ', 'Our school garden composts fruit peelings into rich soil.', 'compost food waste', 'organic'],
        ['local produce', 'n', '/ˌləʊ.kəl ˈprɒd.juːs/', 'nông sản địa phương', 'Buying local produce supports farmers and reduces transport.', 'seasonal local produce', 'fresh'],
        ['energy-efficient', 'adj', '/ˌen.ə.dʒi.ɪˈfɪʃ.ənt/', 'tiết kiệm năng lượng', 'LED bulbs are far more energy-efficient than old lamps.', 'energy-efficient home', 'efficiency'],
      ],
      fceCae: [
        ['net-zero', 'adj', '/ˌnetˈzɪə.rəʊ/', 'phát thải ròng bằng 0', 'Net-zero architecture combines passive cooling with rooftop solar.', 'net-zero target', 'cut back on waste (phrasal verb)'],
        ['stewardship', 'n', '/ˈstjuː.əd.ʃɪp/', 'trách nhiệm quản lý gìn giữ', 'Environmental stewardship connects everyday choices with future generations.', 'ecological stewardship', 'practice what you preach (idiom)'],
        ['biodegradable', 'adj', '/ˌbaɪ.əʊ.dɪˈɡreɪ.də.bəl/', 'phân hủy sinh học', 'Biodegradable packaging offers a promising alternative to plastics.', 'biodegradable material', 'break down naturally (phrasal verb)'],
        ['ecotourism', 'n', '/ˈiː.kəʊˌtʊə.rɪ.zəm/', 'du lịch sinh thái', 'Well-managed ecotourism funds conservation while empowering local guides.', 'responsible ecotourism', 'leave no trace (idiom)'],
      ],
    },
  },
  {
    index: 30,
    topicEn: 'Artificial Intelligence and the Future',
    topicVi: 'Trí tuệ nhân tạo và Tương lai',
    sceneTheme: 'ai-lab',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-26',
    recommendedLevels: ['pet', 'fce', 'cae'],
    coreVocabByTier: {
      yle: [
        ['smart city', 'n', '/smɑːt ˈsɪt.i/', 'thành phố thông minh', 'A smart city uses clean buses and green parks.'],
        ['future', 'n', '/ˈfjuː.tʃər/', 'tương lai', 'What kind of schools will we have in the future?'],
        ['helper', 'n', '/ˈhel.pər/', 'trợ lý / người giúp đỡ', 'A friendly robot helper tidies the science table.'],
        ['idea', 'n', '/aɪˈdɪə/', 'ý tưởng', 'Students share bright ideas for tomorrow’s world.'],
      ],
      ketPet: [
        ['automation', 'n', '/ˌɔː.təˈmeɪ.ʃən/', 'tự động hóa', 'Automation handles repetitive tasks so people focus on creativity.', 'workplace automation', 'automate / automatic'],
        ['algorithm', 'n', '/ˈæl.ɡə.rɪ.ðəm/', 'thuật toán', 'Recommendation algorithms suggest videos based on your history.', 'smart algorithm', 'data / software'],
        ['virtual reality', 'n', '/ˌvɜː.tʃu.əl riˈæl.ə.ti/', 'thực tế ảo', 'Virtual reality lets students explore historic sites interactively.', 'virtual simulation', 'interactive'],
        ['ethical', 'adj', '/ˈeθ.ɪ.kəl/', 'có đạo đức', 'Developers must follow ethical rules when building smart tools.', 'ethical guideline', 'ethics / responsible'],
      ],
      fceCae: [
        ['algorithmic bias', 'n', '/ˌæl.ɡəˈrɪð.mɪk ˈbaɪ.əs/', 'thiên kiến thuật toán', 'Auditing datasets is crucial to eliminate algorithmic bias.', 'address algorithmic bias', 'keep a close eye on (idiom)'],
        ['human-in-the-loop', 'adj', '/ˌhjuː.mən.ɪn.ðəˈluːp/', 'có con người kiểm soát', 'Medical diagnostics rely on human-in-the-loop oversight for safety.', 'human-in-the-loop governance', 'hand over control (phrasal verb)'],
        ['augmentation', 'n', '/ˌɔːɡ.menˈteɪ.ʃən/', 'sự tăng cường năng lực', 'Thoughtful AI serves as cognitive augmentation rather than human replacement.', 'human augmentation', 'double-edged sword (idiom)'],
        ['accountability', 'n', '/əˌkaʊn.təˈbɪl.ə.ti/', 'trách nhiệm giải trình', 'Clear legal accountability ensures public confidence in autonomous systems.', 'ensure accountability', 'weigh up the pros and cons (phrasal verb)'],
      ],
    },
  },
];

/**
 * Generates genuinely CEFR-differentiated Cambridge Thematic Learning Units across all 7 levels.
 * Each level receives its own tailored language level, grammar structures, Use of English (FCE/CAE),
 * exam-aligned Listening/Reading/Writing/Speaking prompts, and clear Official Format vs Supplementary tags.
 */
function buildCambridgeUnit(topic: CambridgeTopicMeta, level: CambridgeLevel): CambridgeThematicUnit {
  const meta = LEVEL_META[level];
  const code = `${meta.shortName.toUpperCase()}-T${String(topic.index).padStart(2, '0')}`;
  const isYLE = meta.isYLE;
  const isKetPet = level === 'ket' || level === 'pet';
  const isFceCae = level === 'fce' || level === 'cae';

  // Select genuinely level-tiered vocabulary
  const vocab = isYLE
    ? topic.coreVocabByTier.yle.map(([word, pos, phonetic, meaningVi, example], idx) => ({
        id: `${code}-v${idx + 1}`,
        word,
        partOfSpeech: pos,
        phonetic,
        meaningVi,
        example,
        objectKey: 'book',
      }))
    : isKetPet
      ? topic.coreVocabByTier.ketPet.map(([word, pos, phonetic, meaningVi, example, coll, wf], idx) => ({
          id: `${code}-v${idx + 1}`,
          word,
          partOfSpeech: pos,
          phonetic,
          meaningVi,
          example,
          objectKey: 'book',
          collocations: [coll],
          wordFamily: wf.split(' / '),
        }))
      : topic.coreVocabByTier.fceCae.map(([word, pos, phonetic, meaningVi, example, coll, idiom], idx) => ({
          id: `${code}-v${idx + 1}`,
          word,
          partOfSpeech: pos,
          phonetic,
          meaningVi,
          example,
          objectKey: 'book',
          collocations: [coll],
          phrasalVerbOrIdiom: idiom,
        }));

  const v0 = vocab[0];
  const v1 = vocab[1];
  const v2 = vocab[2];
  const v3 = vocab[3];

  // Level-tailored Pronunciation
  const pronunciationMap: Record<CambridgeLevel, CambridgeThematicUnit['pronunciation']> = {
    starters: {
      focus: `Clear Single Sounds & Word Recognition (${v0.word}, ${v1.word})`,
      category: 'vowels',
      ruleVi: 'Phát âm rõ ràng âm đầu và âm cuối của từng từ vựng ngắn; nghe và nhắc lại chậm rãi.',
      practiceWords: vocab.map((v) => ({ word: v.word, phonetic: v.phonetic, highlight: v.word.slice(0, 3) })),
    },
    movers: {
      focus: `Short & Long Vowels in Everyday Sentences (${topic.topicEn})`,
      category: 'vowels',
      ruleVi: 'Phân biệt nguyên âm ngắn/dài và đọc rõ âm cuối -s/-ed khi miêu tả tranh A1 Movers.',
      practiceWords: vocab.map((v) => ({ word: v.word, phonetic: v.phonetic, highlight: v.word.slice(0, 4) })),
    },
    flyers: {
      focus: `Word Stress & Story Connectors (${topic.topicEn})`,
      category: 'word-stress',
      ruleVi: 'Nhấn đúng trọng âm chính ở từ có 2–3 âm tiết và nối mượt các từ nối kể chuyện (First, Then, Suddenly).',
      practiceWords: vocab.map((v) => ({ word: v.word, phonetic: v.phonetic, highlight: v.word })),
    },
    ket: {
      focus: `Sentence Stress & Question Intonation (A2 Key)`,
      category: 'sentence-stress',
      ruleVi: 'Nhấn vào từ mang thông tin chính (content words) và lên giọng tự nhiên ở câu hỏi Yes/No trong Speaking Part 1–2.',
      practiceWords: vocab.map((v) => ({ word: v.word, phonetic: v.phonetic, highlight: v.word })),
    },
    pet: {
      focus: `Connected Speech & Natural Intonation (B1 Preliminary)`,
      category: 'linking',
      ruleVi: 'Nối phụ âm cuối với nguyên âm đầu từ tiếp theo (linking) và giữ nhịp đều khi miêu tả tranh 1 phút (Extended Turn).',
      practiceWords: vocab.map((v) => ({ word: v.word, phonetic: v.phonetic, highlight: v.word })),
    },
    fce: {
      focus: `Contrastive Stress & Discourse Intonation (B2 First)`,
      category: 'intonation',
      ruleVi: 'Dùng trọng âm tương phản (contrastive stress) khi so sánh 2 bức tranh ở Part 2 và thương lượng ở Part 3.',
      practiceWords: vocab.map((v) => ({ word: v.word, phonetic: v.phonetic, highlight: v.word })),
    },
    cae: {
      focus: `Nuanced Intonation, Hedging & Academic Stress (C1 Advanced)`,
      category: 'intonation',
      ruleVi: 'Kiểm soát ngữ điệu rào đón lịch sự (hedging), nhấn trọng âm từ học thuật đa âm tiết và phân tách cụm ý rõ ràng.',
      practiceWords: vocab.map((v) => ({ word: v.word, phonetic: v.phonetic, highlight: v.word })),
    },
  };

  // Level-tailored Grammar
  const grammarByLevel: Record<CambridgeLevel, CambridgeThematicUnit['grammar']> = {
    starters: [
      {
        id: `${code}-g1`,
        title: 'There is / There are + Prepositions of Place',
        formula: 'There is a [singular] + in/on/under/next to ... | There are [plural] ...',
        explanationVi: 'Dùng "There is" cho 1 đồ vật và "There are" cho từ 2 đồ vật trở lên khi giới thiệu tranh.',
        examples: [v0.example, `There is a ${v1.word} next to the table.`],
        commonMistake: 'Tránh nhầm "There is two books" -> Phải dùng "There are two books".',
      },
    ],
    movers: [
      {
        id: `${code}-g1`,
        title: 'Present Continuous vs. Past Simple for Picture Stories',
        formula: 'S + is/are + V-ing (mô tả tranh) | S + V-ed/V2 (kể lại chuỗi sự kiện)',
        explanationVi: 'Dùng hiện tại tiếp diễn để mô tả hành động đang diễn ra trong tranh và quá khứ đơn khi kể chuyện 4 tranh.',
        examples: [v0.example, `Yesterday, we talked about ${topic.topicEn.toLowerCase()} in class.`],
        commonMistake: 'Tránh quên động từ to-be: "He reading" -> "He is reading".',
      },
    ],
    flyers: [
      {
        id: `${code}-g1`,
        title: 'Past Continuous + Past Simple & Question Formation',
        formula: 'While S + was/were + V-ing, S + V-ed | Wh-word + did/does + S + V?',
        explanationVi: 'Kết hợp 2 thì quá khứ giúp bài kể chuyện 5 tranh tự nhiên và hỗ trợ đặt câu hỏi Information Exchange.',
        examples: [v0.example, `While they were exploring ${topic.topicEn.toLowerCase()}, something unexpected happened.`],
        commonMistake: 'Tránh sai trật tự câu hỏi: "Where it is?" -> "Where is it?"',
      },
    ],
    ket: [
      {
        id: `${code}-g1`,
        title: 'Present Perfect (Experience) & Comparative Structures (A2)',
        formula: 'Have/Has + S + ever + V3? | more + adj + than / not as + adj + as',
        explanationVi: 'Dùng hiện tại hoàn thành khi nói về trải nghiệm và so sánh hơn khi thảo luận 5 gợi ý ở KET Speaking Part 2.',
        examples: [v0.example, `Learning about ${v1.word} is more engaging than reading lists alone.`],
        commonMistake: 'Tránh dùng "more better" -> Chỉ dùng "better".',
      },
    ],
    pet: [
      {
        id: `${code}-g1`,
        title: 'Modal Verbs of Deduction, Advice & Relative Clauses (B1)',
        formula: 'must / might / can’t + V | who / which / where (defining relative clauses)',
        explanationVi: 'Dùng động từ khuyết thiếu suy đoán khi miêu tả tranh PET Part 2 ("They might be celebrating...") và mệnh đề quan hệ để mở rộng câu.',
        examples: [
          v0.example,
          `This is a place where students who care about ${topic.topicEn.toLowerCase()} can collaborate.`,
        ],
        commonMistake: 'Tránh lặp đại từ: "The friend who I met him" -> "The friend who I met".',
      },
    ],
    fce: [
      {
        id: `${code}-g1`,
        title: 'Mixed Conditionals, Passive Reporting & Speculation (B2)',
        formula: 'If + Past Perfect, would + V | It is widely believed that ... | must have + V3',
        explanationVi: 'Cấu trúc trọng tâm cho FCE Use of English Part 4 (Key Word Transformation) và bài viết Essay bậc B2.',
        examples: [
          v0.example,
          `It is widely recognized that ${v0.word} plays a decisive role in ${topic.topicEn.toLowerCase()}.`,
        ],
        commonMistake: 'Tránh dùng "would" trong mệnh đề If loại 2/3.',
      },
    ],
    cae: [
      {
        id: `${code}-g1`,
        title: 'Negative Inversion, Cleft Sentences & Participle Clauses (C1)',
        formula: 'Not only + aux + S + V, but ... | What stands out is ... | Having + V3, S + V',
        explanationVi: 'Tạo sắc thái học thuật tinh tế và tính mạch lạc cao cho C1 Advanced Writing (Essay/Proposal) và Use of English.',
        examples: [
          `Not only does ${v0.word} shape ${topic.topicEn.toLowerCase()}, but it also redefines long-term priorities.`,
          `Having examined ${v1.word}, policymakers can design more balanced solutions.`,
        ],
        commonMistake: 'Tránh quên đảo ngữ sau "Not only / Seldom / Little": "Not only it helps" -> "Not only does it help".',
      },
    ],
  };

  // Level-tailored Listening Script & Questions
  const listeningConfig: Record<CambridgeLevel, CambridgeThematicUnit['listening']> = {
    starters: {
      title: `Listening Practice: ${topic.topicEn} (Pre A1)`,
      examPart: 'Pre A1 Starters Listening – Listen & Identify (Bổ trợ)',
      taskType: 'Nghe mô tả ngắn và chọn thông tin đúng',
      materialCategory: 'original-practice',
      script: `Hello! Today we are talking about ${topic.topicEn}. Look at the picture. ${v0.example} Also, ${v1.example} My favourite word today is ${v2.word}.`,
      questions: [
        {
          id: `${code}-lq1`,
          type: 'mcq',
          prompt: `Which word does the speaker mention as today's favourite word?`,
          options: [v2.word, v0.word, v3.word, 'window'],
          answer: v2.word,
          explanationVi: `Người nói nêu rõ: "My favourite word today is ${v2.word}."`,
          difficulty: 'basic',
        },
      ],
    },
    movers: {
      title: `Listening Practice: ${topic.topicEn} Conversation (A1)`,
      examPart: 'A1 Movers Listening – Part 3/4 Style (Luyện tập mô phỏng)',
      taskType: 'Nghe hội thoại ngắn và xác định chi tiết',
      materialCategory: 'original-practice',
      script: `Teacher: Hi Sam! Did you enjoy our project on ${topic.topicEn}? Sam: Yes! ${v0.example} At first I thought ${v1.word} was tricky, but ${v2.example} Next week we want to draw a poster about ${v3.word}.`,
      questions: [
        {
          id: `${code}-lq1`,
          type: 'mcq',
          prompt: `What will Sam's class draw a poster about next week?`,
          options: [v3.word, v0.word, v1.word, v2.word],
          answer: v3.word,
          explanationVi: `Sam nói cuối đoạn: "Next week we want to draw a poster about ${v3.word}."`,
          difficulty: 'basic',
        },
      ],
    },
    flyers: {
      title: `Listening Practice: ${topic.topicEn} Club Announcement (A2)`,
      examPart: 'A2 Flyers Listening – Part 2 Note Completion Style',
      taskType: 'Nghe thông báo và chọn thông tin chi tiết',
      materialCategory: 'original-practice',
      script: `Welcome to the Flyers English Club! This Saturday afternoon, our theme is ${topic.topicEn}. Remember: ${v0.example} Please bring one photo showing ${v1.word}. Our activity starts at 2:30 p.m. in Room 4, and we will discuss ${v2.word}.`,
      questions: [
        {
          id: `${code}-lq1`,
          type: 'mcq',
          prompt: `What should club members bring on Saturday afternoon?`,
          options: [`A photo showing ${v1.word}`, `A book about ${v3.word}`, 'A lunchbox', 'A blue umbrella'],
          answer: `A photo showing ${v1.word}`,
          explanationVi: `Thông báo nêu rõ: "Please bring one photo showing ${v1.word}."`,
          difficulty: 'standard',
        },
      ],
    },
    ket: {
      title: `Listening Practice: Everyday Dialogue on ${topic.topicEn} (A2 Key)`,
      examPart: 'A2 Key for Schools Listening – Part 3 Multiple Choice Style',
      taskType: 'Nghe hội thoại giữa 2 học sinh và chọn đáp án đúng',
      materialCategory: 'original-practice',
      script: `Mia: Are you ready for Friday's presentation on ${topic.topicEn}, Liam? Liam: Almost! I focused on ${v0.word} because ${v0.example} Mia: Great idea! I was going to talk only about ${v1.word}, yet adding ${v2.word} makes it much clearer for our classmates.`,
      questions: [
        {
          id: `${code}-lq1`,
          type: 'mcq',
          prompt: `Why did Mia decide to add "${v2.word}" to the presentation?`,
          options: [
            'To make the topic clearer for classmates',
            'Because the teacher removed her first slide',
            'Because Liam forgot his notes',
            'To shorten the presentation to two minutes',
          ],
          answer: 'To make the topic clearer for classmates',
          explanationVi: `Mia giải thích: "adding ${v2.word} makes it much clearer for our classmates."`,
          difficulty: 'standard',
        },
      ],
    },
    pet: {
      title: `Listening Practice: Teen Radio Interview on ${topic.topicEn} (B1 Preliminary)`,
      examPart: 'B1 Preliminary for Schools Listening – Part 4 Interview Style',
      taskType: 'Nghe phỏng vấn hiểu ý chính và quan điểm người nói',
      materialCategory: 'original-practice',
      script: `Interviewer: Welcome to Youth Voices! Today, Elena shares her experience with ${topic.topicEn}. Elena: Many people assume ${v1.word} is the biggest factor, and it certainly helps. However, what truly surprised me was how ${v0.word} changed our group’s results. ${v0.example} For anyone starting out, I’d recommend focusing on ${v3.word} step by step rather than rushing.`,
      questions: [
        {
          id: `${code}-lq1`,
          type: 'mcq',
          prompt: `What surprised Elena most during her experience with ${topic.topicEn}?`,
          options: [
            `How much ${v0.word} changed her group's results`,
            `That ${v1.word} had no effect at all`,
            'That rushing helped her finish earlier',
            'That nobody wanted to join Youth Voices',
          ],
          answer: `How much ${v0.word} changed her group's results`,
          explanationVi: `Elena nhấn mạnh: "what truly surprised me was how ${v0.word} changed our group's results."`,
          difficulty: 'standard',
        },
      ],
    },
    fce: {
      title: `Listening Practice: Podcast Discussion on ${topic.topicEn} (B2 First)`,
      examPart: 'B2 First for Schools Listening – Part 3/4 Discussion Style',
      taskType: 'Nghe thảo luận nhận diện thái độ, sự đồng thuận và lập luận',
      materialCategory: 'original-practice',
      script: `Host: Today we examine ${topic.topicEn} with researcher Daniel Park. Daniel: Although headlines focus heavily on ${v0.word}, evidence suggests that ${v1.word} is equally decisive. ${v0.example} What concerns me slightly is when schools adopt trends without measuring real outcomes. Still, I remain optimistic whenever students engage critically with ${v2.word}.`,
      questions: [
        {
          id: `${code}-lq1`,
          type: 'mcq',
          prompt: `What is Daniel Park's main reservation regarding current trends in ${topic.topicEn}?`,
          options: [
            'Adopting trends without evaluating real outcomes',
            'Students showing too much interest in the topic',
            'Headlines ignoring the subject completely',
            'A lack of academic vocabulary in textbooks',
          ],
          answer: 'Adopting trends without evaluating real outcomes',
          explanationVi: `Daniel nêu rõ băn khoăn: "What concerns me slightly is when schools adopt trends without measuring real outcomes."`,
          difficulty: 'advanced',
        },
      ],
    },
    cae: {
      title: `Listening Practice: Academic Seminar Extract on ${topic.topicEn} (C1 Advanced)`,
      examPart: 'C1 Advanced Listening – Part 3 Long Interview Style',
      taskType: 'Nghe phân tích học thuật, suy luận sắc thái và hàm ý',
      materialCategory: 'original-practice',
      script: `Moderator: Professor Lin, your latest paper reframes ${topic.topicEn} through the lens of ${v0.word}. Prof. Lin: Precisely. ${v0.example} Early commentators dismissed ${v1.word} as peripheral, yet longitudinal studies reveal it underpins long-term stability. That said, we should guard against simplistic blanket solutions; context-sensitive policy regarding ${v3.word} invariably yields stronger results.`,
      questions: [
        {
          id: `${code}-lq1`,
          type: 'mcq',
          prompt: `What does Professor Lin imply about early commentators' views on ${v1.word}?`,
          options: [
            'They underestimated its foundational long-term role',
            'They exaggerated its importance in longitudinal data',
            'They preferred context-sensitive policies over blanket ones',
            'They agreed completely with her latest findings',
          ],
          answer: 'They underestimated its foundational long-term role',
          explanationVi: `Giáo sư Lin nói: "Early commentators dismissed ${v1.word} as peripheral, yet longitudinal studies reveal it underpins long-term stability."`,
          difficulty: 'advanced',
        },
      ],
    },
  };

  // Level-tailored Reading Passage & Questions
  const readingConfig: Record<CambridgeLevel, CambridgeThematicUnit['reading']> = {
    starters: {
      title: `My Picture Story: ${topic.topicEn}`,
      examPart: 'Pre A1 Starters Reading & Writing – Part 1/2 Style',
      taskType: 'Đọc câu ngắn & xác định đúng/sai',
      materialCategory: 'original-practice',
      passage: `Look at this bright scene about ${topic.topicEn}. ${v0.example} ${v1.example} ${v2.example} Everyone is happy and smiling.`,
      questions: [
        {
          id: `${code}-rq1`,
          type: 'mcq',
          prompt: `Read the text. Which statement is TRUE?`,
          options: [v0.example, 'Everyone in the story is sad.', 'Nobody likes learning English.', 'The room is completely empty.'],
          answer: v0.example,
          explanationVi: `Câu "${v0.example}" xuất hiện trực tiếp trong đoạn đọc.`,
          difficulty: 'basic',
        },
      ],
    },
    movers: {
      title: `Short Story: A Day with ${topic.topicEn}`,
      examPart: 'A1 Movers Reading & Writing – Part 4/5 Style',
      taskType: 'Đọc đoạn văn ngắn và tìm thông tin chi tiết',
      materialCategory: 'original-practice',
      passage: `Last weekend, Anna and her brother spent the morning exploring ${topic.topicEn}. First, ${v0.example} After that, they noticed something interesting about ${v1.word}. ${v2.example} By lunchtime, Anna wrote four new words in her notebook so she could share them with her class on Monday.`,
      questions: [
        {
          id: `${code}-rq1`,
          type: 'mcq',
          prompt: `Why did Anna write four new words in her notebook?`,
          options: [
            'To share them with her class on Monday',
            'Because she lost her homework sheet',
            'To send a postcard to her uncle',
            'Because it started raining heavily',
          ],
          answer: 'To share them with her class on Monday',
          explanationVi: `Đoạn văn viết: "Anna wrote four new words in her notebook so she could share them with her class on Monday."`,
          difficulty: 'basic',
        },
      ],
    },
    flyers: {
      title: `School Magazine Article: Discovering ${topic.topicEn}`,
      examPart: 'A2 Flyers Reading & Writing – Part 5/6 Style',
      taskType: 'Đọc hiểu chi tiết và ý chính bài báo học sinh',
      materialCategory: 'original-practice',
      passage: `Every month, Oakwood Primary publishes a student magazine, and this issue focuses on ${topic.topicEn}. Our young reporters interviewed three families and learned useful facts. ${v0.example} Furthermore, ${v1.example} Most students agreed that learning about ${v2.word} helps them understand the world better.`,
      questions: [
        {
          id: `${code}-rq1`,
          type: 'mcq',
          prompt: `What did most Oakwood Primary students agree on?`,
          options: [
            `Learning about ${v2.word} helps them understand the world better`,
            'The magazine should stop printing photos',
            'Only teachers should write articles',
            'Three families refused to answer questions',
          ],
          answer: `Learning about ${v2.word} helps them understand the world better`,
          explanationVi: `Câu cuối nêu rõ: "Most students agreed that learning about ${v2.word} helps them understand the world better."`,
          difficulty: 'standard',
        },
      ],
    },
    ket: {
      title: `Teen Blog: Why ${topic.topicEn} Matters Today`,
      examPart: 'A2 Key for Schools Reading – Part 3 Multiple Choice Style',
      taskType: 'Đọc blog thiếu niên và chọn ý đúng theo chi tiết',
      materialCategory: 'original-practice',
      passage: `When our school launched a club about ${topic.topicEn}, only six students joined in the first week. However, once we started practical workshops on ${v0.word} and ${v1.word}, membership tripled! ${v0.example} Many members say that discussing ${v2.word} with friends makes English feel useful outside textbooks.`,
      questions: [
        {
          id: `${code}-rq1`,
          type: 'mcq',
          prompt: `What caused the school club's membership to triple?`,
          options: [
            `Starting practical workshops on ${v0.word} and ${v1.word}`,
            'Making attendance compulsory for all students',
            'Giving away free tablets every Friday',
            'Moving the club online permanently',
          ],
          answer: `Starting practical workshops on ${v0.word} and ${v1.word}`,
          explanationVi: `Bài đọc nêu: "once we started practical workshops on ${v0.word} and ${v1.word}, membership tripled!"`,
          difficulty: 'standard',
        },
      ],
    },
    pet: {
      title: `Feature Article: Rethinking ${topic.topicEn} for Teenagers`,
      examPart: 'B1 Preliminary for Schools Reading – Part 3 Comprehension Style',
      taskType: 'Đọc hiểu quan điểm, mục đích tác giả và thông tin chi tiết',
      materialCategory: 'original-practice',
      passage: `Over the past few years, teenagers have approached ${topic.topicEn} in noticeably fresh ways. Rather than simply following old routines, young people actively ask how ${v0.word} fits into everyday life. ${v0.example} Teachers observe that when students explore ${v1.word} through real projects, both confidence and collaboration improve. Nevertheless, experts remind families that ${v3.word} still requires steady guidance and patience.`,
      questions: [
        {
          id: `${code}-rq1`,
          type: 'mcq',
          prompt: `What is the writer's overall attitude toward teenagers' new approach to ${topic.topicEn}?`,
          options: [
            'Encouraging, while noting the continuing need for steady guidance',
            'Strongly critical of project-based learning',
            'Doubtful that teenagers care about real-world issues',
            'Convinced that families should avoid giving advice',
          ],
          answer: 'Encouraging, while noting the continuing need for steady guidance',
          explanationVi: `Tác giả khen sự tự tin & hợp tác cải thiện, đồng thời lưu ý "still requires steady guidance and patience."`,
          difficulty: 'standard',
        },
      ],
    },
    fce: {
      title: `Editorial Essay: Balancing Progress and Responsibility in ${topic.topicEn}`,
      examPart: 'B2 First for Schools Reading – Part 5 Inference & Attitude Style',
      taskType: 'Đọc hiểu suy luận, thái độ người viết và lập luận phức hợp',
      materialCategory: 'original-practice',
      passage: `Debates surrounding ${topic.topicEn} rarely yield effortless consensus. Proponents highlight how ${v0.word} opens doors that were unimaginable a generation ago. ${v0.example} Yet sceptics point out that without attention to ${v1.word}, rapid change can inadvertently widen gaps between communities. Perhaps the most constructive path lies neither in uncritical enthusiasm nor in rigid resistance, but in thoughtful engagement with ${v2.word} grounded in shared values.`,
      questions: [
        {
          id: `${code}-rq1`,
          type: 'mcq',
          prompt: `Which approach to ${topic.topicEn} does the author ultimately advocate?`,
          options: [
            'Balanced, values-based engagement rather than extreme enthusiasm or resistance',
            'Rejecting all recent developments to protect older habits',
            'Leaving decisions entirely to commercial market forces',
            'Ignoring sceptics who mention community gaps',
          ],
          answer: 'Balanced, values-based engagement rather than extreme enthusiasm or resistance',
          explanationVi: `Câu kết luận chỉ rõ: "neither in uncritical enthusiasm nor in rigid resistance, but in thoughtful engagement..."`,
          difficulty: 'advanced',
        },
      ],
    },
    cae: {
      title: `Academic Review: Systemic Perspectives on ${topic.topicEn}`,
      examPart: 'C1 Advanced Reading – Part 5/6 Cross-Text & Nuanced Inference Style',
      taskType: 'Đọc học thuật bậc C1: suy luận sâu, sắc thái tác giả và đánh giá lập luận',
      materialCategory: 'original-practice',
      passage: `Contemporary scholarship on ${topic.topicEn} increasingly moves away from isolated case studies toward systemic analysis. ${v0.example} While popular commentary tends to frame ${v1.word} as a binary choice between innovation and tradition, empirical researchers underscore its interdependence with ${v2.word}. Crucially, sustainable outcomes hinge not merely on technical ingenuity, but on institutional transparency and ${v3.word}—factors that rarely make headlines yet determine whether initiatives endure.`,
      questions: [
        {
          id: `${code}-rq1`,
          type: 'mcq',
          prompt: `Why does the author contrast "popular commentary" with "empirical researchers"?`,
          options: [
            'To show that public debates often oversimplify interconnected systemic realities',
            'To argue that empirical researchers ignore innovation completely',
            'To prove that headlines accurately predict which initiatives endure',
            'To suggest isolated case studies are superior to systemic analysis',
          ],
          answer: 'To show that public debates often oversimplify interconnected systemic realities',
          explanationVi: `Tác giả đối lập cách nhìn nhị nguyên giản đơn của bình luận đại chúng ("binary choice") với sự phụ thuộc lẫn nhau trong nghiên cứu thực nghiệm.`,
          difficulty: 'advanced',
        },
      ],
    },
  };

  // Use of English exclusively for FCE & CAE (per Section V & XIV)
  const useOfEnglish: CambridgeThematicUnit['useOfEnglish'] = isFceCae
    ? {
        taskLabel:
          level === 'fce'
            ? 'B2 First Use of English – Word Formation & Key Word Transformation'
            : 'C1 Advanced Use of English – Open Cloze, Word Formation & Inversion',
        taskType: level === 'fce' ? 'key-word-transformation' : 'word-formation',
        instructions:
          level === 'fce'
            ? 'Hoàn thành câu biến đổi từ loại và viết lại câu giữ nguyên nghĩa (sử dụng 2–5 từ bao gồm từ gợi ý in hoa).'
            : 'Hoàn thành câu học thuật bậc C1 với cấu trúc đảo ngữ, danh từ hóa và biến đổi từ vựng chính xác (3–6 từ).',
        questions: [
          {
            id: `${code}-uoe1`,
            type: 'word-formation',
            prompt:
              level === 'fce'
                ? `Complete with the correct form: Understanding ${topic.topicEn.toLowerCase()} requires active ________ (PARTICIPATE) from every learner.`
                : `Complete with the correct form: Without clear ________ (ACCOUNTABLE), even well-funded reforms in ${topic.topicEn.toLowerCase()} risk losing public trust.`,
            options:
              level === 'fce'
                ? ['participation', 'participate', 'participant', 'participating']
                : ['accountability', 'accountable', 'accountant', 'accounting'],
            answer: level === 'fce' ? 'participation' : 'accountability',
            explanationVi:
              level === 'fce'
                ? 'Sau tính từ "active" cần danh từ chỉ sự tham gia: "participation".'
                : 'Sau tính từ "clear" cần danh từ chỉ trách nhiệm giải trình: "accountability".',
            difficulty: 'advanced',
            examPart: level === 'fce' ? 'FCE Use of English Part 3' : 'CAE Use of English Part 3',
            materialCategory: 'original-practice',
          },
          {
            id: `${code}-uoe2`,
            type: 'rewrite',
            prompt:
              level === 'fce'
                ? `Key Word Transformation (WISH): "I regret not learning more about ${v0.word} earlier." -> I ________________ more about ${v0.word} earlier.`
                : `Key Word Transformation (ONLY): "${v0.word} improves outcomes and strengthens teamwork." -> Not ________________ outcomes, but it also strengthens teamwork.`,
            answer:
              level === 'fce'
                ? 'wish I had learnt'
                : `only does ${v0.word} improve`,
            explanationVi:
              level === 'fce'
                ? 'Cấu trúc tiếc nuối trong quá khứ: wish + S + had + V3 ("wish I had learnt/learned").'
                : 'Đảo ngữ với "Not only": Not only + trợ động từ + S + V nguyên mẫu.',
            difficulty: 'advanced',
            examPart: level === 'fce' ? 'FCE Use of English Part 4' : 'CAE Use of English Part 4',
            materialCategory: 'original-practice',
          },
        ],
      }
    : undefined;

  // Level-tailored Writing Task & Genre
  const writingConfig: Record<CambridgeLevel, CambridgeThematicUnit['writing']> = {
    starters: {
      examPart: 'Pre A1 Starters – Word & Short Sentence Writing',
      writingGenre: 'word-sentence',
      materialCategory: 'supplementary',
      wordTarget: { min: 15, max: 35 },
      taskPrompt: `Write 3 short sentences about ${topic.topicEn} using at least two new words (${v0.word}, ${v1.word}).`,
      outlineHints: ['Câu 1: Giới thiệu người/vật trong tranh.', 'Câu 2: Mô tả màu sắc hoặc vị trí.', 'Câu 3: Nói sở thích của em.'],
      usefulPhrases: ['There is a...', 'I like...', 'In the picture, ...'],
      modelParagraph: `${v0.example} ${v1.example} I like ${topic.topicEn.toLowerCase()} very much!`,
      rubricCriteria: ['Đúng chính tả từ vựng cơ bản', 'Có dấu chấm câu và viết hoa đầu câu', 'Đúng chủ đề'],
      sentenceTransformations: [
        {
          id: `${code}-w1`,
          original: `is / There / a / ${v0.word} / here / .`,
          cue: 'Sắp xếp từ thành câu đúng:',
          answer: `There is a ${v0.word} here.`,
          explanationVi: 'Cấu trúc giới thiệu cơ bản: There is + a/an + danh từ số ít.',
        },
      ],
    },
    movers: {
      examPart: 'A1 Movers Reading & Writing – Part 6 Picture Sentences',
      writingGenre: 'picture-story',
      materialCategory: 'original-practice',
      wordTarget: { min: 25, max: 55 },
      taskPrompt: `Write 4 sentences describing a scene about ${topic.topicEn}. Mention what people are doing and where things are.`,
      outlineHints: ['Dùng hiện tại tiếp diễn (is/are + V-ing).', 'Thêm ít nhất 1 giới từ vị trí (on/under/next to).'],
      usefulPhrases: ['In this picture, ...', 'Next to the..., there is...', 'They look happy because...'],
      modelParagraph: `${v0.example} ${v1.example} ${v2.example} Everyone is having a wonderful time together.`,
      rubricCriteria: ['Hoàn thành đủ số câu yêu cầu', 'Dùng đúng thì hiện tại tiếp diễn', 'Từ vựng rõ ràng, đúng chính tả'],
      sentenceTransformations: [
        {
          id: `${code}-w1`,
          original: `She likes ${topic.topicEn.toLowerCase()}. (Rewrite with "favourite")`,
          cue: 'Her favourite...',
          answer: `Her favourite topic is ${topic.topicEn.toLowerCase()}.`,
          explanationVi: 'Diễn đạt sở thích với "Her favourite ... is ...".',
        },
      ],
    },
    flyers: {
      examPart: 'A2 Flyers Reading & Writing – Part 7 Picture Story (20+ words)',
      writingGenre: 'picture-story',
      materialCategory: 'original-practice',
      wordTarget: { min: 30, max: 65 },
      taskPrompt: `Write a short story (at least 30 words) about an exciting moment related to ${topic.topicEn}. Use First, Then, and Finally.`,
      outlineHints: ['Mở đầu: Nhân vật ở đâu, đang làm gì?', 'Diễn biến: Điều bất ngờ gì xảy ra?', 'Kết thúc: Nhân vật cảm thấy thế nào?'],
      usefulPhrases: ['First, ...', 'Suddenly, ...', 'After that, ...', 'In the end, everyone felt...'],
      modelParagraph: `First, Mia and Leo were learning about ${topic.topicEn.toLowerCase()}. ${v0.example} Then they discovered ${v1.word} together. Finally, they smiled proudly and shared their story with the whole class.`,
      rubricCriteria: ['Kết nối hợp lý các sự kiện câu chuyện', 'Dùng đúng thì quá khứ hoặc hiện tại nhất quán', 'Tối thiểu 20–30 từ rõ ý'],
      sentenceTransformations: [
        {
          id: `${code}-w1`,
          original: `Tom finished his drawing. Then he showed it to the teacher.`,
          cue: 'After Tom...',
          answer: `After Tom finished his drawing, he showed it to the teacher.`,
          explanationVi: 'Nối 2 sự kiện quá khứ bằng liên từ "After".',
        },
      ],
    },
    ket: {
      examPart: 'A2 Key for Schools Writing – Part 6 Email (25+ words)',
      writingGenre: 'email',
      materialCategory: 'original-practice',
      wordTarget: { min: 35, max: 70 },
      taskPrompt: `Write an email to your English friend Sam about ${topic.topicEn}. Answer 3 points: (1) Why you like this topic, (2) What you did recently, (3) Invite Sam to join an activity with you.`,
      outlineHints: ['Chào thân mật (Hi Sam,)', 'Trả lời đủ cả 3 yêu cầu đề bài', 'Ký tên cuối thư (See you soon, ...)'],
      usefulPhrases: ['Hi Sam,', 'I’m writing to tell you about...', 'Would you like to join me...?', 'Write back soon!'],
      modelParagraph: `Hi Sam,\nI’m really enjoying our new project on ${topic.topicEn} at school! Yesterday we talked about ${v0.word}, and ${v1.example} Would you like to come to our club meeting on Saturday afternoon so we can prepare a poster together?\nSee you soon,\nLinh`,
      rubricCriteria: ['Content: Đáp ứng đủ cả 3 ý trong đề', 'Organisation: Có mở đầu và kết thư rõ ràng', 'Language: Từ vựng & ngữ pháp A2 chính xác'],
      sentenceTransformations: [
        {
          id: `${code}-w1`,
          original: `Let's join the club about ${topic.topicEn.toLowerCase()} on Saturday!`,
          cue: 'Would you like...',
          answer: `Would you like to join the club about ${topic.topicEn.toLowerCase()} on Saturday?`,
          explanationVi: 'Lời mời lịch sự ở trình độ A2: Would you like + to V?',
        },
      ],
    },
    pet: {
      examPart: 'B1 Preliminary for Schools Writing – Part 2 Article (~100 words)',
      writingGenre: 'article',
      materialCategory: 'original-practice',
      wordTarget: { min: 90, max: 120 },
      taskPrompt: `You see this announcement in an international student magazine: "Articles wanted! Tell us about ${topic.topicEn} in your daily life. Why is it important to young people, and what advice would you give to others?" Write your article in about 100 words.`,
      outlineHints: ['Tiêu đề hấp dẫn thu hút người đọc', 'Đoạn 1: Mở đầu trực tiếp bằng câu hỏi hoặc trải nghiệm thực', 'Đoạn 2: Giải thích tầm quan trọng với từ vựng B1', 'Đoạn 3: Đưa lời khuyên thiết thực và kết gọn'],
      usefulPhrases: ['Have you ever wondered why...?', 'In my experience, ...', 'What really makes a difference is...', 'If you want to..., I strongly recommend...'],
      modelParagraph: `Why ${topic.topicEn} Deserves Our Attention\n\nHave you ever noticed how much ${topic.topicEn.toLowerCase()} shapes our everyday choices? For teenagers today, understanding ${v0.word} is far more than a classroom topic. ${v0.example}\n\nIn my experience, paying attention to ${v1.word} builds confidence and helps us solve real problems with friends. Although busy schedules sometimes get in the way, small regular steps work wonders. If you want to get more out of ${topic.topicEn.toLowerCase()}, start by focusing on ${v3.word} this week—you might be pleasantly surprised by the results!`,
      rubricCriteria: ['Content: Trả lời trọn vẹn câu hỏi bài báo', 'Communicative Achievement: Giọng văn lôi cuốn đúng kiểu Article', 'Organisation: Chia đoạn mạch lạc, dùng từ nối B1', 'Language: Đa dạng cấu trúc & từ vựng B1'],
      sentenceTransformations: [
        {
          id: `${code}-w1`,
          original: `It is a good idea to focus on ${v3.word} step by step.`,
          cue: 'I recommend...',
          answer: `I recommend focusing on ${v3.word} step by step.`,
          explanationVi: 'Sau "recommend" dùng V-ing (hoặc that + S + V).',
        },
      ],
    },
    fce: {
      examPart: 'B2 First for Schools Writing – Part 1 Essay (140–190 words)',
      writingGenre: 'essay',
      materialCategory: 'original-practice',
      wordTarget: { min: 140, max: 190 },
      taskPrompt: `In your English class you have been talking about ${topic.topicEn}. Now your teacher has asked you to write an essay: "What are the most effective ways for young people to respond to changes in ${topic.topicEn}?" Write about: (1) ${v0.word}, (2) ${v1.word}, (3) your own idea. (140–190 words)`,
      outlineHints: ['Introduction: Dẫn dắt bối cảnh trung lập, nêu mục tiêu bài luận', 'Body 1 & 2: Phân tích 2 gợi ý kèm ví dụ cụ thể', 'Body 3: Triển khai ý riêng của thí sinh', 'Conclusion: Tổng hợp và chốt quan điểm rõ ràng'],
      usefulPhrases: ['There is ongoing debate regarding...', 'On the one hand, ... On the other hand, ...', 'A further crucial factor is...', 'Taking all these points into account, ...'],
      modelParagraph: `In recent years, ${topic.topicEn.toLowerCase()} has become a central issue for schools and families alike. Deciding how young people should respond thoughtfully requires examining several key dimensions.\n\nFirst and foremost, ${v0.word} plays an undeniable role. ${v0.example} When students understand this foundation, they are far better equipped to make informed everyday decisions. Equally significant is ${v1.word}. ${v1.example} Ignoring this aspect often leads to short-sighted habits that are difficult to reverse later.\n\nBeyond these two points, community guidance is also indispensable. Schools and parents can create open spaces where teenagers discuss ${v2.word} critically rather than passively following online trends.\n\nTaking all these factors into account, the most effective approach combines personal awareness with supportive education. Only by balancing ${v0.word} with practical action can young people shape a positive future.`,
      rubricCriteria: ['Content: Đủ cả 2 ý gợi ý + 1 ý tự chọn', 'Communicative Achievement: Văn phong học thuật trang trọng', 'Organisation: Bố cục 4 đoạn mạch lạc, liên kết ý tốt', 'Language: Từ vựng B2, collocations & câu phức đa dạng'],
      sentenceTransformations: [
        {
          id: `${code}-w1`,
          original: `People widely believe that ${v0.word} influences modern youth.`,
          cue: 'It is widely believed...',
          answer: `It is widely believed that ${v0.word} influences modern youth.`,
          explanationVi: 'Cấu trúc bị động khách quan phổ biến trong FCE Essay.',
        },
      ],
    },
    cae: {
      examPart: 'C1 Advanced Writing – Part 1 Essay / Part 2 Proposal (220–260 words)',
      writingGenre: 'essay',
      materialCategory: 'original-practice',
      wordTarget: { min: 220, max: 260 },
      taskPrompt: `Your seminar has debated priorities for ${topic.topicEn}. Write an essay discussing TWO of the following aspects—${v0.word}, ${v1.word}, or ${v3.word}—explaining which should take priority and providing compelling reasons to support your judgement. (220–260 words)`,
      outlineHints: ['Introduction: Đặt vấn đề sắc sảo theo văn phong học thuật C1', 'Body 1: Phân tích sâu khía cạnh thứ nhất + phản biện nhỏ', 'Body 2: Phân tích khía cạnh thứ hai và so sánh tương quan', 'Conclusion: Đưa ra đánh giá trọng tâm dứt khoát (không lặp nguyên câu mở bài)'],
      usefulPhrases: ['Rarely has the debate surrounding... been more pressing.', 'While proponents rightly point to..., it would be short-sighted to overlook...', 'Not only does this foster..., but it also mitigates...', 'On balance, prioritising... represents the most viable course of action.'],
      modelParagraph: `Rarely has the debate surrounding ${topic.topicEn.toLowerCase()} been more pressing. As societies navigate rapid structural change, decision-makers must evaluate where limited attention and funding will yield the greatest long-term impact. Two dimensions merit particularly close scrutiny: ${v0.word} and ${v3.word}.\n\nProponents of prioritising ${v0.word} advance a persuasive case. ${v0.example} Moreover, embedding awareness early reduces costly corrective measures further down the line. Yet focusing exclusively on individual attitudes risks overlooking broader structural barriers. Without consistent institutional standards, even well-intentioned local efforts can lose momentum.\n\nBy contrast, addressing ${v3.word} tackles the underlying framework within which daily choices occur. ${v3.example} Not only does a coherent strategy encourage wider participation, but it also ensures that progress does not depend solely on privileged communities. Admittedly, systemic reform takes longer to implement and demands sustained political will.\n\nOn balance, although ${v0.word} remains a vital catalyst, prioritising ${v3.word} offers the most durable foundation. Once transparent, equitable structures are established, individual initiative around ${v1.word} and ${v2.word} can flourish far more effectively.`,
      rubricCriteria: ['Content: Thảo luận sâu đúng 2 khía cạnh & nêu rõ ưu tiên', 'Communicative Achievement: Sắc thái học thuật C1 thuyết phục', 'Organisation: Mạch lập luận chặt chẽ, chuyển ý tinh tế', 'Language: Từ vựng C1, đảo ngữ, rào đón & collocations chính xác'],
      sentenceTransformations: [
        {
          id: `${code}-w1`,
          original: `The debate surrounding ${topic.topicEn.toLowerCase()} has rarely been more pressing.`,
          cue: 'Rarely...',
          answer: `Rarely has the debate surrounding ${topic.topicEn.toLowerCase()} been more pressing.`,
          explanationVi: 'Đảo ngữ với trạng từ phủ định "Rarely" ở đầu câu giúp tăng hiệu lực lập luận bậc C1.',
        },
      ],
    },
  };

  // Level-tailored Speaking prompts
  const speakingByLevel: Record<CambridgeLevel, CambridgeThematicUnit['speaking']> = {
    starters: {
      examPart: 'Pre A1 Starters Speaking – Part 1–4 Practice',
      scenario: `Chỉ đồ vật và trả lời câu hỏi ngắn về chủ đề ${topic.topicVi}.`,
      roleplayRoles: ['Examiner / Giáo viên', 'Candidate / Học sinh'],
      prompts: [
        {
          id: `${code}-sp1`,
          prompt: `Look at the picture. What can you see? Tell me about ${v0.word}.`,
          vietnameseHint: 'Nói 1–2 câu ngắn gọn, rõ ràng.',
          modelAnswer: v0.example,
          pattern: 'I can see ... / There is a ...',
        },
        {
          id: `${code}-sp2`,
          prompt: `Do you like ${topic.topicEn.toLowerCase()}? Who do you share this with?`,
          vietnameseHint: 'Trả lời Yes/No và thêm 1 chi tiết.',
          modelAnswer: `Yes, I do! I like it with my family and friends.`,
          pattern: 'Yes, I do. I like ... with ...',
        },
      ],
    },
    movers: {
      examPart: 'A1 Movers Speaking – Find Differences & Personal Questions',
      scenario: `Mô tả bức tranh và trả lời câu hỏi mở về ${topic.topicVi}.`,
      roleplayRoles: ['Examiner', 'Candidate'],
      prompts: [
        {
          id: `${code}-sp1`,
          prompt: `Tell me about ${topic.topicEn.toLowerCase()} in your life. When do you usually enjoy it?`,
          vietnameseHint: 'Trả lời 2–3 câu hoàn chỉnh.',
          modelAnswer: `${v0.example} I usually enjoy it on weekends with my family.`,
          pattern: 'I usually ... because ...',
        },
      ],
    },
    flyers: {
      examPart: 'A2 Flyers Speaking – Picture Story & Personal Extension',
      scenario: `Kể lại trải nghiệm ngắn có mở đầu – diễn biến – kết thúc về ${topic.topicVi}.`,
      roleplayRoles: ['Examiner', 'Candidate'],
      prompts: [
        {
          id: `${code}-sp1`,
          prompt: `Tell me about a memorable time related to ${topic.topicEn.toLowerCase()}. What happened?`,
          vietnameseHint: 'Sử dụng thì quá khứ và từ nối First, Then, Finally.',
          modelAnswer: `Last month, we had a great day. ${v0.example} Finally, everyone felt very happy!`,
          pattern: 'First, ... Then, ... Finally, ...',
        },
      ],
    },
    ket: {
      examPart: 'A2 Key for Schools Speaking – Part 1 & Part 2 Discussion',
      scenario: `Phỏng vấn cá nhân & thảo luận cặp bậc A2 về chủ đề ${topic.topicVi}.`,
      roleplayRoles: ['Candidate A', 'Candidate B'],
      prompts: [
        {
          id: `${code}-sp1`,
          prompt: `Tell me something about ${topic.topicEn.toLowerCase()} in your daily life.`,
          vietnameseHint: 'Mở rộng câu trả lời tối thiểu 3 câu, đưa lý do.',
          modelAnswer: `I think ${topic.topicEn.toLowerCase()} is very interesting. ${v0.example} What I like most is ${v2.word} because it makes my day better.`,
          pattern: 'I think ... because ... / What I like most is ...',
        },
      ],
    },
    pet: {
      examPart: 'B1 Preliminary for Schools Speaking – Part 2 Extended Turn & Part 3 Discussion',
      scenario: `Mô tả tình huống 1 phút & thảo luận cặp giải quyết vấn đề về ${topic.topicVi}.`,
      roleplayRoles: ['Candidate A', 'Candidate B'],
      prompts: [
        {
          id: `${code}-sp1`,
          prompt: `Describe a typical situation connected with ${topic.topicEn.toLowerCase()} and explain why ${v0.word} matters to teenagers.`,
          vietnameseHint: 'Nói liền mạch khoảng 45–60 giây, dùng từ nối (Moreover, In my view).',
          modelAnswer: `In this situation, we can see how ${topic.topicEn.toLowerCase()} affects young people. ${v0.example} Moreover, ${v1.example} Personally, I believe focusing on ${v3.word} helps students stay balanced and confident.`,
          pattern: 'In this situation... / Moreover... / Personally, I believe...',
        },
      ],
    },
    fce: {
      examPart: 'B2 First for Schools Speaking – Part 2 Long Turn & Part 4 Discussion',
      scenario: `So sánh hai góc nhìn & thảo luận sâu bậc B2 về ${topic.topicVi}.`,
      roleplayRoles: ['Candidate A', 'Candidate B'],
      prompts: [
        {
          id: `${code}-sp1`,
          prompt: `Compare two different approaches to ${topic.topicEn.toLowerCase()}. To what extent does ${v0.word} improve people’s lives?`,
          vietnameseHint: 'So sánh điểm giống & khác, suy đoán bằng might/could và đưa quan điểm rõ ràng.',
          modelAnswer: `Both approaches aim to improve ${topic.topicEn.toLowerCase()}, whereas the first relies heavily on ${v0.word}, the second emphasizes ${v1.word}. ${v0.example} On balance, I would argue that combining both produces far more lasting benefits.`,
          pattern: 'Whereas ... / On the other hand ... / On balance, I would argue that ...',
        },
      ],
    },
    cae: {
      examPart: 'C1 Advanced Speaking – Part 3 Collaborative Evaluation & Part 4 Debate',
      scenario: `Đánh giá đa chiều & tranh biện học thuật bậc C1 về ${topic.topicVi}.`,
      roleplayRoles: ['Candidate A', 'Candidate B'],
      prompts: [
        {
          id: `${code}-sp1`,
          prompt: `Some argue that ${v0.word} is the decisive factor in shaping the future of ${topic.topicEn.toLowerCase()}, while others prioritize ${v3.word}. Where do you stand?`,
          vietnameseHint: 'Sử dụng ngôn ngữ học thuật C1 (hedging, concession, synthesis).',
          modelAnswer: `That is a nuanced question. While there is a compelling case for ${v0.word}—as ${v0.example.toLowerCase()}—it would be overly simplistic to treat it in isolation. Ultimately, ${v3.word} provides the institutional backbone needed for genuine progress.`,
          pattern: 'While there is a compelling case for ..., it would be overly simplistic to ... Ultimately, ...',
        },
      ],
    },
  };

  return {
    id: code,
    programId: 'cambridge-english',
    code,
    cambridgeLevel: level,
    cefrLevel: meta.cefr as CEFRLevel,
    topicIndex: topic.index,
    topicEn: topic.topicEn,
    topicVi: topic.topicVi,
    title: `${topic.index}. ${topic.topicEn}`,
    titleVi: topic.topicVi,
    durationMinutes: isYLE ? 30 : isKetPet ? 40 : 45,
    difficulty: isYLE ? 'foundation' : isKetPet ? 'standard' : 'advanced',
    materialCategory: 'original-practice',
    sceneTheme: topic.sceneTheme,
    heroImage: topic.heroImage,
    styleTier: meta.styleTier as VisualStyleTier,
    learningObjectives: [
      `Nắm vững từ vựng trọng tâm bậc ${meta.cefr} (${meta.shortName}) về chủ đề ${topic.topicVi}.`,
      `Thực hành đồng bộ Listening, Speaking, Reading${meta.hasUseOfEnglish ? ' & Use of English' : ''}, Writing và Pronunciation.`,
      `Phân biệt rõ hoạt động bổ trợ và định dạng bài thi ${meta.fullName}.`,
    ],
    instructions: `Học liệu bổ trợ tự biên soạn theo mục tiêu ngôn ngữ CEFR ${meta.cefr} (${meta.fullName}). Chọn từng thẻ kỹ năng để nghe, nói, đọc, viết và luyện tập.`,
    vocabulary: vocab,
    pronunciation: pronunciationMap[level],
    grammar: grammarByLevel[level],
    useOfEnglish,
    listening: listeningConfig[level],
    speaking: speakingByLevel[level],
    reading: readingConfig[level],
    writing: writingConfig[level],
    virtualWorldEnvId: topic.virtualWorldEnvId,
    mediaAssets: [topic.heroImage],
    assessmentRubric: isYLE
      ? ['Vocabulary & Pronunciation', 'Grammar & Sentence Clarity', 'Interaction & Task Completion']
      : ['Grammar & Vocabulary', 'Discourse Management', 'Pronunciation', 'Interactive Communication'],
    source: 'ENGLISH SMART Original Cambridge Practice Curriculum',
    license: 'Internal Educational Use — Not an official Cambridge University Press & Assessment publication',
    version: 2,
    createdAt: 1795950000000,
    updatedAt: 1795959200000,
  };
}

/**
 * Complete 7-Level Thematic Library covering all 30 topics across appropriate Cambridge levels.
 * Every level has rich, non-duplicated thematic units tailored to its exact CEFR level.
 */
export const CAMBRIDGE_THEMATIC_UNITS: CambridgeThematicUnit[] = (() => {
  const units: CambridgeThematicUnit[] = [];
  const allLevels: CambridgeLevel[] = ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'];
  for (const level of allLevels) {
    // Include all topics recommended for this level (ensuring every level has at least 15–26 rich thematic units, and all 30 topics exist across the 7 levels)
    const matching = CAMBRIDGE_30_TOPICS.filter((t) => t.recommendedLevels.includes(level));
    for (const topic of matching) {
      units.push(buildCambridgeUnit(topic, level));
    }
  }
  return units;
})();

export function getThematicUnitsByLevel(level: CambridgeLevel): CambridgeThematicUnit[] {
  return CAMBRIDGE_THEMATIC_UNITS.filter((u) => u.cambridgeLevel === level);
}

export function getThematicUnitById(id: string): CambridgeThematicUnit | undefined {
  return CAMBRIDGE_THEMATIC_UNITS.find((u) => u.id === id);
}
