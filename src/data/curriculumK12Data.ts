import type { CurriculumUnit, K12GradeId, SceneThemeId, VisualStyleTier } from '../types';
import { GENERATED_ILLUSTRATIONS } from './assets';

interface UnitSeed {
  gradeNumber: number;
  unitNumber: number;
  title: string;
  titleVi: string;
  topic: string;
  cefrTarget: string;
  sceneTheme: SceneThemeId;
  heroImage: string;
  virtualWorldEnvId?: string;
  examPrepTag?: 'grade-9-entrance' | 'grade-12-national';
  vocab: Array<[string, string, string, string, string]>; // word, phonetic, meaningVi, example, objectKey
  pronunciation: { focus: string; ruleVi: string; words: Array<[string, string, string]> };
  grammar: {
    title: string;
    formula: string;
    explanationVi: string;
    examples: string[];
    commonMistake: string;
  };
  listeningScript: string;
  listeningQ: { prompt: string; options: string[]; answer: string; explanationVi: string };
  speakingScenario: string;
  roleplayRoles: [string, string];
  speakingPrompt: { prompt: string; hint: string; modelAnswer: string; pattern: string };
  readingTitle: string;
  readingPassage: string;
  readingQ: { prompt: string; options: string[]; answer: string; explanationVi: string };
  writingPrompt: string;
  modelParagraph: string;
  rewrite: { original: string; cue: string; answer: string; explanationVi: string };
}

function buildUnit(seed: UnitSeed): CurriculumUnit {
  const grade = `grade-${seed.gradeNumber}` as K12GradeId;
  const stage: CurriculumUnit['stage'] =
    seed.gradeNumber <= 5 ? 'primary' : seed.gradeNumber <= 9 ? 'lower-secondary' : 'upper-secondary';
  const styleTier: VisualStyleTier =
    stage === 'primary' ? 'primary-cartoon' : stage === 'lower-secondary' ? 'thcs-stylized' : 'thpt-semirealistic';
  const code = `G${seed.gradeNumber}-U${seed.unitNumber}`;

  return {
    id: code,
    code,
    stage,
    grade,
    gradeNumber: seed.gradeNumber,
    unitNumber: seed.unitNumber,
    title: `Unit ${seed.unitNumber}: ${seed.title}`,
    titleVi: seed.titleVi,
    topic: seed.topic,
    textbookAlignment: `GDPT 2018 · Global Success Lớp ${seed.gradeNumber} (Học liệu bổ trợ tương tác)`,
    isSupplementary: true,
    durationMinutes: seed.gradeNumber >= 10 ? 45 : seed.gradeNumber >= 6 ? 40 : 35,
    cefrTarget: seed.cefrTarget,
    sceneTheme: seed.sceneTheme,
    heroImage: seed.heroImage,
    styleTier,
    objectives: [
      `Nắm vững từ vựng và phát âm trọng tâm chủ đề "${seed.title}" (${seed.titleVi}).`,
      `Vận dụng chính xác cấu trúc "${seed.grammar.title}" trong Nghe – Nói – Đọc – Viết.`,
      `Thực hành giao tiếp ngữ cảnh thực tế và hoàn thành bài viết/viết lại câu chuẩn GDPT 2018.`,
    ],
    vocabulary: seed.vocab.map(([word, phonetic, meaningVi, example, objectKey], i) => ({
      id: `${code}-v${i + 1}`,
      word,
      phonetic,
      meaningVi,
      example,
      objectKey,
    })),
    pronunciation: {
      focus: seed.pronunciation.focus,
      ruleVi: seed.pronunciation.ruleVi,
      practiceWords: seed.pronunciation.words.map(([word, phonetic, highlight]) => ({
        word,
        phonetic,
        highlight,
      })),
    },
    grammar: [seed.grammar],
    listening: {
      title: `Listening Practice – ${seed.title}`,
      script: seed.listeningScript,
      questions: [
        {
          id: `${code}-l1`,
          type: 'listening-mcq',
          skill: 'listening',
          cognitiveLevel: 'thong-hieu',
          prompt: seed.listeningQ.prompt,
          options: seed.listeningQ.options,
          answer: seed.listeningQ.answer,
          explanationVi: seed.listeningQ.explanationVi,
        },
      ],
    },
    speaking: {
      scenario: seed.speakingScenario,
      roleplayRoles: seed.roleplayRoles,
      prompts: [
        {
          id: `${code}-s1`,
          prompt: seed.speakingPrompt.prompt,
          hint: seed.speakingPrompt.hint,
          modelAnswer: seed.speakingPrompt.modelAnswer,
          sentencePattern: seed.speakingPrompt.pattern,
        },
        {
          id: `${code}-s2`,
          prompt: `Share one personal example or opinion connected to "${seed.title}".`,
          hint: `Use at least two vocabulary words from Unit ${seed.unitNumber}.`,
          modelAnswer: `In my daily life, ${seed.title.toLowerCase()} plays an important role because it helps me learn and connect with people around me.`,
          sentencePattern: 'In my view, ... is important because ...',
        },
      ],
    },
    reading: {
      title: seed.readingTitle,
      passage: seed.readingPassage,
      questions: [
        {
          id: `${code}-r1`,
          type: 'reading-mcq',
          skill: 'reading',
          cognitiveLevel: 'thong-hieu',
          prompt: seed.readingQ.prompt,
          options: seed.readingQ.options,
          answer: seed.readingQ.answer,
          explanationVi: seed.readingQ.explanationVi,
        },
      ],
    },
    writing: {
      taskPrompt: seed.writingPrompt,
      outlineHints: [
        'Mở đoạn: Giới thiệu chủ đề rõ ràng bằng 1 câu chủ đề (Topic sentence).',
        `Thân đoạn: Sử dụng ít nhất 3 từ vựng của Unit ${seed.unitNumber} và cấu trúc ${seed.grammar.title}.`,
        'Kết đoạn: Nêu cảm nhận cá nhân hoặc đề xuất hành động cụ thể.',
      ],
      modelParagraph: seed.modelParagraph,
      sentenceTransformations: [
        {
          id: `${code}-rw1`,
          original: seed.rewrite.original,
          cue: seed.rewrite.cue,
          answer: seed.rewrite.answer,
          explanationVi: seed.rewrite.explanationVi,
        },
      ],
    },
    virtualWorldEnvId: seed.virtualWorldEnvId,
    examPrepTag: seed.examPrepTag,
  };
}

const UNIT_SEEDS: UnitSeed[] = [
  // ================= THPT – LỚP 10 (DEFAULT ENTRY GRADE) =================
  {
    gradeNumber: 10,
    unitNumber: 1,
    title: 'Family Life',
    titleVi: 'Đời sống gia đình & Chia sẻ việc nhà',
    topic: 'Family',
    cefrTarget: 'B1',
    sceneTheme: 'kitchen',
    heroImage: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    virtualWorldEnvId: 'vw-21',
    vocab: [
      ['breadwinner', '/ˈbredwɪnə(r)/', 'trụ cột gia đình', 'Both my parents are breadwinners in our family.', 'bag'],
      ['homemaker', '/ˈhəʊmmeɪkə(r)/', 'người nội trợ', 'Being a homemaker requires strong time-management skills.', 'cake'],
      ['household chores', '/ˈhaʊshəʊld tʃɔːz/', 'việc nhà', 'Sharing household chores strengthens family bonds.', 'book'],
      ['gratitude', '/ˈɡrætɪtjuːd/', 'lòng biết ơn', 'We express gratitude to our parents every day.', 'flower'],
      ['strengthen', '/ˈstreŋθn/', 'củng cố, làm bền chặt', 'Family dinners strengthen communication among members.', 'cup'],
    ],
    pronunciation: {
      focus: 'Consonant blends /br/, /kr/, /tr/',
      ruleVi: 'Phát âm liền mạch hai phụ âm đầu, không chèn nguyên âm /ə/ ở giữa (bread, crash, tree).',
      words: [
        ['breadwinner', '/ˈbredwɪnə(r)/', 'br'],
        ['create', '/kriˈeɪt/', 'kr'],
        ['truthful', '/ˈtruːθfl/', 'tr'],
      ],
    },
    grammar: {
      title: 'Present Simple vs. Present Continuous',
      formula: 'S + V(s/es) (thói quen) | S + am/is/are + V-ing (đang diễn ra / tạm thời)',
      explanationVi: 'Dùng Hiện tại đơn cho thói quen chia việc nhà hằng ngày; dùng Hiện tại tiếp diễn cho hành động đang diễn ra lúc nói hoặc tình huống tạm thời.',
      examples: [
        'My sister usually washes the dishes after dinner.',
        'Today she is studying for a test, so I am washing the dishes instead.',
      ],
      commonMistake: 'Tránh chia Hiện tại tiếp diễn với động từ chỉ trạng thái như know, believe, love.',
    },
    listeningScript:
      'In Nam’s family, everyone shares the housework equally. His father cooks dinner on weekdays, his mother manages the groceries, and Nam takes out the rubbish and waters the plants. This week, his mother is attending a conference, so Nam and his father are preparing all the meals together.',
    listeningQ: {
      prompt: 'Why are Nam and his father preparing all the meals this week?',
      options: [
        'Because his mother is attending a conference.',
        'Because Nam wants to become a chef.',
        'Because they moved to a new house.',
        'Because his sister is on holiday.',
      ],
      answer: 'Because his mother is attending a conference.',
      explanationVi: 'Đoạn nghe nêu rõ: "This week, his mother is attending a conference, so Nam and his father are preparing all the meals together."',
    },
    speakingScenario: 'Thảo luận nhóm THPT về việc phân công việc nhà bình đẳng giữa các thành viên trong gia đình hiện đại.',
    roleplayRoles: ['Học sinh A (Người điều phối)', 'Học sinh B (Thành viên thảo luận)'],
    speakingPrompt: {
      prompt: 'Do you think teenagers should share household chores? Give two clear reasons.',
      hint: 'Mention life skills, responsibility, and family bonding.',
      modelAnswer: 'Yes, I strongly believe teenagers should share household chores because it teaches independence and shows gratitude to our parents.',
      pattern: 'I strongly believe that ... because it teaches ... and ...',
    },
    readingTitle: 'Shared Responsibilities, Stronger Families',
    readingPassage:
      'Modern studies show that children who take part in daily housework develop better teamwork and emotional resilience. When parents and teenagers divide tasks such as cooking, doing the laundry, and tidying up, no single member feels overwhelmed. Moreover, working side by side creates natural moments to talk and listen, building lasting trust at home.',
    readingQ: {
      prompt: 'According to the passage, what is a key benefit when families divide housework?',
      options: [
        'No single family member feels overwhelmed and trust grows.',
        'Teenagers spend less time at school.',
        'Parents never need to cook again.',
        'Children earn more pocket money automatically.',
      ],
      answer: 'No single family member feels overwhelmed and trust grows.',
      explanationVi: 'Đoạn đọc khẳng định việc chia sẻ giúp không ai bị quá tải và tạo thời gian trò chuyện, tăng sự tin cậy.',
    },
    writingPrompt: 'Write a 120–150 word paragraph about your family routines and how sharing chores benefits your family.',
    modelParagraph:
      'In my family, we follow clear daily routines that keep our home warm and organised. Every morning, my parents prepare breakfast while I tidy my study desk and pack my school bag. In the evening, we always eat dinner together without phones and share stories about our day. Sharing household chores teaches me responsibility and strengthens our family bond.',
    rewrite: {
      original: 'My brother does the washing-up every evening, and today he is also cooking soup.',
      cue: 'Every evening, the washing-up ...',
      answer: 'Every evening, the washing-up is done by my brother.',
      explanationVi: 'Chuyển câu bị động thì hiện tại đơn: S + is/are + V3/ed + by O.',
    },
  },
  {
    gradeNumber: 10,
    unitNumber: 2,
    title: 'Humans and the Environment',
    titleVi: 'Con người và Môi trường xanh',
    topic: 'Nature',
    cefrTarget: 'B1',
    sceneTheme: 'smart-city',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-24',
    vocab: [
      ['carbon footprint', '/ˌkɑːbən ˈfʊtprɪnt/', 'dấu chân carbon', 'Cycling to school reduces our carbon footprint.', 'bike'],
      ['eco-friendly', '/ˌiːkəʊ ˈfrendli/', 'thân thiện với môi trường', 'Our club encourages eco-friendly habits.', 'flower'],
      ['organic', '/ɔːˈɡænɪk/', 'hữu cơ', 'Organic vegetables are grown without harmful chemicals.', 'apple'],
      ['renewable energy', '/rɪˈnjuːəbl ˈenədʒi/', 'năng lượng tái tạo', 'Solar panels produce clean renewable energy.', 'clock'],
      ['sustainable', '/səˈsteɪnəbl/', 'bền vững', 'Young people can lead sustainable lifestyles.', 'tree'],
    ],
    pronunciation: {
      focus: 'Consonant clusters /kl/, /pl/, /gr/, /pr/',
      ruleVi: 'Phát âm rõ âm thứ hai (/l/ hoặc /r/) trong cụm phụ âm đầu: clean, plastic, green, protect.',
      words: [
        ['clean', '/kliːn/', 'kl'],
        ['planet', '/ˈplænɪt/', 'pl'],
        ['green', '/ɡriːn/', 'gr'],
        ['protect', '/prəˈtekt/', 'pr'],
      ],
    },
    grammar: {
      title: 'Will vs. Be Going To & Passive Voice',
      formula: 'will + V (quyết định tức thì / dự đoán) | be going to + V (kế hoạch sẵn) | be + V3/ed',
      explanationVi: 'Phân biệt kế hoạch bảo vệ môi trường đã chuẩn bị trước (be going to) với lời hứa hoặc quyết định ngay lúc nói (will).',
      examples: [
        'Our school Youth Union is going to plant 200 trees this Sunday.',
        'Plastic bottles are recycled into useful materials.',
      ],
      commonMistake: 'Không dùng "will" cho kế hoạch đã lên lịch cụ thể có sự chuẩn bị sẵn.',
    },
    listeningScript:
      'This Saturday, Grade 10 students are going to launch a Zero-Waste Campus Day. Reusable water bottles will replace single-use plastic cups at the canteen, and solar-powered bins will be placed in the school yard.',
    listeningQ: {
      prompt: 'What will replace single-use plastic cups at the school canteen?',
      options: ['Reusable water bottles', 'Paper bags', 'Glass jars', 'Metal straws'],
      answer: 'Reusable water bottles',
      explanationVi: 'Bài nghe nêu rõ: "Reusable water bottles will replace single-use plastic cups at the canteen."',
    },
    speakingScenario: 'Trình bày đề xuất xây dựng chiến dịch "Trường học xanh" trước Hội đồng học sinh THPT.',
    roleplayRoles: ['Trưởng nhóm Môi trường', 'Đại diện lớp 10'],
    speakingPrompt: {
      prompt: 'What practical actions should your school take to reduce its carbon footprint?',
      hint: 'Suggest turning off unused lights, sorting waste, and planting trees.',
      modelAnswer: 'First, we should turn off lights and fans when leaving classrooms. Second, we are going to set up sorting bins for paper and plastic.',
      pattern: 'First, we should ... Second, we are going to ...',
    },
    readingTitle: 'Small Green Choices, Big Global Impact',
    readingPassage:
      'Cutting down emissions does not only depend on large factories. Everyday student choices—such as bringing reusable bottles, turning off standby appliances, and choosing public transport—add up quickly across a whole city. Schools that run weekly recycling drives report up to a forty percent drop in plastic waste within one semester.',
    readingQ: {
      prompt: 'How much plastic waste can schools cut within one semester by running weekly recycling drives?',
      options: ['Up to 40%', 'Exactly 10%', 'Over 90%', 'About 5%'],
      answer: 'Up to 40%',
      explanationVi: 'Văn bản nêu rõ: "report up to a forty percent drop in plastic waste within one semester."',
    },
    writingPrompt: 'Write a 130-word proposal suggesting three practical ways to make your school greener.',
    modelParagraph:
      'Making our school greener starts with simple, consistent habits. First, every classroom should switch off lights and projectors during breaks to save electricity. Second, students are going to bring reusable water bottles instead of buying single-use plastics. Finally, each class can adopt a small garden corner to improve air quality and raise environmental awareness.',
    rewrite: {
      original: 'Students collect plastic bottles in the school yard every Friday.',
      cue: 'Plastic bottles ...',
      answer: 'Plastic bottles are collected in the school yard every Friday.',
      explanationVi: 'Bị động hiện tại đơn với chủ ngữ số nhiều: Plastic bottles + are + collected.',
    },
  },
  {
    gradeNumber: 10,
    unitNumber: 5,
    title: 'Inventions & Smart Technology',
    titleVi: 'Phát minh & Công nghệ thông minh',
    topic: 'Jobs',
    cefrTarget: 'B1',
    sceneTheme: 'ai-lab',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-26',
    vocab: [
      ['artificial intelligence', '/ˌɑːtɪfɪʃl ɪnˈtelɪdʒəns/', 'trí tuệ nhân tạo', 'Artificial intelligence helps analyse medical scans quickly.', 'camera'],
      ['device', '/dɪˈvaɪs/', 'thiết bị', 'A digital tablet is a versatile learning device.', 'book'],
      ['experiment', '/ɪkˈsperɪmənt/', 'thí nghiệm', 'Students conducted an experiment in the STEM lab.', 'clock'],
      ['valuable', '/ˈvæljuəbl/', 'có giá trị', 'The Internet is a valuable tool for independent learning.', 'bag'],
      ['software', '/ˈsɒftweə(r)/', 'phần mềm', 'Educational software allows interactive speaking practice.', 'guitar'],
    ],
    pronunciation: {
      focus: 'Stress in three-syllable nouns',
      ruleVi: 'Nhiều danh từ 3 âm tiết nhấn trọng âm ở âm tiết thứ nhất (IN-ter-net, SOF-tware, E-ner-gy) hoặc âm thứ hai (in-VEN-tion, com-PU-ter).',
      words: [
        ['invention', '/ɪnˈvenʃn/', 'VEN'],
        ['computer', '/kəmˈpjuːtə(r)/', 'PU'],
        ['internet', '/ˈɪntənet/', 'IN'],
      ],
    },
    grammar: {
      title: 'Present Perfect & Gerunds / To-infinitives',
      formula: 'S + have/has + V3/ed | be used for + V-ing / be used to + V',
      explanationVi: 'Dùng Hiện tại hoàn thành để nêu tác động của phát minh đến hiện tại; dùng V-ing hoặc to-V để mô tả công dụng thiết bị.',
      examples: [
        'Smartphones have transformed how students search for information.',
        'This app is used for practising English pronunciation.',
      ],
      commonMistake: 'Không viết "is used for practise" — sau giới từ "for" phải là V-ing.',
    },
    listeningScript:
      'Over the past decade, digital learning platforms have changed classrooms across Viet Nam. Interactive apps are used for practising speaking, checking pronunciation, and sharing project slides instantaneously.',
    listeningQ: {
      prompt: 'What are interactive educational apps used for according to the recording?',
      options: [
        'Practising speaking, checking pronunciation, and sharing slides',
        'Replacing teachers completely',
        'Playing video games during exams',
        'Printing paper textbooks only',
      ],
      answer: 'Practising speaking, checking pronunciation, and sharing slides',
      explanationVi: 'Bài nghe liệt kê 3 công dụng: practising speaking, checking pronunciation, and sharing project slides.',
    },
    speakingScenario: 'Thuyết trình ngắn trước lớp về một phát minh làm thay đổi cách học tập của học sinh lớp 10.',
    roleplayRoles: ['Người thuyết trình', 'Bạn đặt câu hỏi phản biện'],
    speakingPrompt: {
      prompt: 'Which modern invention is the most useful for high school students and why?',
      hint: 'Name the invention, describe what it is used for, and mention responsible use.',
      modelAnswer: 'In my opinion, the laptop is the most useful invention because it is used for researching academic materials, collaborating on slides, and practising English online.',
      pattern: 'In my opinion, ... is the most useful invention because it is used for + V-ing.',
    },
    readingTitle: 'How Smart Inventions Empower Modern Learners',
    readingPassage:
      'From interactive whiteboards to voice-recording tools, educational inventions have opened new doors for learners everywhere. Students in remote areas can now listen to native-speed audio, practise dialogues repeatedly, and explore 3D virtual labs without expensive physical equipment. Still, experts remind us that technology works best when paired with curiosity and critical thinking.',
    readingQ: {
      prompt: 'What do experts emphasize alongside educational technology?',
      options: ['Curiosity and critical thinking', 'Buying the most expensive device', 'Avoiding group work', 'Memorising without practice'],
      answer: 'Curiosity and critical thinking',
      explanationVi: 'Câu cuối bài đọc nêu rõ: "technology works best when paired with curiosity and critical thinking."',
    },
    writingPrompt: 'Write a paragraph (120–150 words) about the benefits of one invention in education.',
    modelParagraph:
      'Interactive learning applications have brought remarkable benefits to high school students. First, they are used for reviewing vocabulary and practising listening anywhere, even offline. Second, instant feedback encourages learners to correct pronunciation mistakes immediately without feeling shy. When used responsibly, digital tools save time and inspire lifelong learning.',
    rewrite: {
      original: 'People use solar panels to generate clean electricity.',
      cue: 'Solar panels are used for ...',
      answer: 'Solar panels are used for generating clean electricity.',
      explanationVi: 'Cấu trúc chỉ công dụng: be used for + V-ing.',
    },
  },
  {
    gradeNumber: 10,
    unitNumber: 10,
    title: 'Ecotourism',
    titleVi: 'Du lịch sinh thái bền vững',
    topic: 'Holidays',
    cefrTarget: 'B1',
    sceneTheme: 'eco-tourism',
    heroImage: GENERATED_ILLUSTRATIONS.flyersStory,
    virtualWorldEnvId: 'vw-30',
    vocab: [
      ['ecotourism', '/ˈiːkəʊtʊərɪzəm/', 'du lịch sinh thái', 'Ecotourism supports wildlife conservation and local communities.', 'tree'],
      ['responsible', '/rɪˈspɒnsəbl/', 'có trách nhiệm', 'Responsible tourists never leave litter in national parks.', 'bag'],
      ['biodiversity', '/ˌbaɪəʊdaɪˈvɜːsəti/', 'đa dạng sinh học', 'Cuc Phuong National Park protects rich biodiversity.', 'flower'],
      ['craft village', '/krɑːft ˈvɪlɪdʒ/', 'làng nghề thủ công', 'Buying handmade souvenirs helps local craft villages.', 'hat'],
      ['preserve', '/prɪˈzɜːv/', 'bảo tồn', 'We must preserve natural habitats for future generations.', 'camera'],
    ],
    pronunciation: {
      focus: 'Intonation in statements & Wh-questions',
      ruleVi: 'Xuống giọng ở cuối câu trần thuật và câu hỏi Wh- để tạo sắc thái tự tin, tự nhiên.',
      words: [
        ['ecotourism', '/ˈiːkəʊtʊərɪzəm/', 'E-co'],
        ['biodiversity', '/ˌbaɪəʊdaɪˈvɜːsəti/', 'VER'],
        ['preserve', '/prɪˈzɜːv/', 'SERVE'],
      ],
    },
    grammar: {
      title: 'Conditional Sentences Types 1 & 2',
      formula: 'Type 1: If + S + V(s/es), S + will + V | Type 2: If + S + V2/ed, S + would + V',
      explanationVi: 'Dùng câu điều kiện loại 1 cho kết quả có thật trong tương lai; loại 2 cho giả định không có thật ở hiện tại.',
      examples: [
        'If tourists follow trail rules, wildlife habitats will stay safe.',
        'If I were a tour guide in Ha Long Bay, I would encourage zero-plastic boat trips.',
      ],
      commonMistake: 'Không dùng "will" hoặc "would" trong mệnh đề "If".',
    },
    listeningScript:
      'Welcome to our eco-tour in Trang An. If visitors stay on marked trails and avoid single-use plastics, the limestone ecosystems will remain unspoiled. Local boat rowers also earn steady incomes directly from eco-friendly tours.',
    listeningQ: {
      prompt: 'How does ecotourism in Trang An benefit local people?',
      options: [
        'Local boat rowers earn steady incomes.',
        'Hotels are built inside caves.',
        'Visitors feed wild animals freely.',
        'Cars can drive directly into forests.',
      ],
      answer: 'Local boat rowers earn steady incomes.',
      explanationVi: 'Đoạn nghe nêu rõ: "Local boat rowers also earn steady incomes directly from eco-friendly tours."',
    },
    speakingScenario: 'Đóng vai hướng dẫn viên du lịch sinh thái tư vấn cho du khách quốc tế tại Việt Nam.',
    roleplayRoles: ['Hướng dẫn viên sinh thái', 'Du khách quốc tế'],
    speakingPrompt: {
      prompt: 'If you designed an eco-tour in Viet Nam, what three rules would you give tourists?',
      hint: 'Use Conditional Type 1 or Type 2.',
      modelAnswer: 'If I organised an eco-tour, I would ask visitors to carry refillable bottles, respect local customs, and buy souvenirs directly from local artisans.',
      pattern: 'If I organised ..., I would ask visitors to ...',
    },
    readingTitle: 'Travelling Lightly in Viet Nam’s National Parks',
    readingPassage:
      'Unlike mass tourism, ecotourism focuses on low-impact travel that educates visitors while funding conservation. In Phong Nha and Cat Tien, small guided groups learn about endangered species and stay in community homestays. When tourists spend money locally, residents have a stronger incentive to protect forests and rivers.',
    readingQ: {
      prompt: 'Why do local residents have a stronger incentive to protect nature under ecotourism?',
      options: [
        'Because eco-tourists spend money locally and support community homestays.',
        'Because national parks close all year.',
        'Because tourists build new factories.',
        'Because entry tickets are free.',
      ],
      answer: 'Because eco-tourists spend money locally and support community homestays.',
      explanationVi: 'Bài đọc chỉ rõ nguồn thu địa phương tạo động lực trực tiếp để người dân bảo vệ rừng và sông suối.',
    },
    writingPrompt: 'Write a 130-word website post promoting an eco-friendly day trip in your province.',
    modelParagraph:
      'Discover nature responsibly on our one-day community eco-tour! Visitors cycle along quiet village roads, plant native trees, and enjoy fresh organic meals cooked by local hosts. If you travel with curiosity and respect, your journey will both refresh your mind and help preserve our natural heritage.',
    rewrite: {
      original: 'Tourists throw litter on the beach, so marine life is harmed.',
      cue: 'If tourists didn’t throw litter on the beach, ...',
      answer: 'If tourists didn’t throw litter on the beach, marine life would not be harmed.',
      explanationVi: 'Câu điều kiện loại 2 diễn tả tình huống giả định trái ngược hiện tại.',
    },
  },

  // ================= THPT – LỚP 11 =================
  {
    gradeNumber: 11,
    unitNumber: 3,
    title: 'Cities of the Future',
    titleVi: 'Đô thị thông minh của tương lai',
    topic: 'Places',
    cefrTarget: 'B1+',
    sceneTheme: 'smart-city',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-25',
    vocab: [
      ['urban centre', '/ˈɜːbən ˈsentə(r)/', 'trung tâm đô thị', 'Smart sensors reduce traffic jams in the urban centre.', 'car'],
      ['pedestrian zone', '/pəˈdestriən zəʊn/', 'khu vực đi bộ', 'A wide pedestrian zone encourages walking and community life.', 'tree'],
      ['infrastructure', '/ˈɪnfrəstrʌktʃə(r)/', 'cơ sở hạ tầng', 'Green infrastructure includes cycle lanes and rooftop gardens.', 'bike'],
      ['livable', '/ˈlɪvəbl/', 'đáng sống', 'Clean air and safe parks make a city truly livable.', 'flower'],
      ['roof garden', '/ruːf ˈɡɑːdn/', 'vườn trên mái', 'Roof gardens cool tall buildings naturally.', 'tree'],
    ],
    pronunciation: {
      focus: 'Linking final consonants to initial vowels',
      ruleVi: 'Nối phụ âm cuối với nguyên âm đầu từ kế tiếp để nói trôi chảy (urban_area, green_energy).',
      words: [
        ['urban area', '/ˈɜːbən ˈeəriə/', 'n-a'],
        ['smart infrastructure', '/smɑːt ˈɪnfrəstrʌktʃə/', 't-i'],
        ['livable city', '/ˈlɪvəbl ˈsɪti/', 'LIV'],
      ],
    },
    grammar: {
      title: 'Stative Verbs & Linking Verbs',
      formula: 'S + look / seem / become / remain / sound + Adjective',
      explanationVi: 'Động từ nối (linking verbs) đi kèm tính từ để mô tả trạng thái đô thị; động từ trạng thái thường không chia tiếp diễn.',
      examples: [
        'Future sky-trams look sleek and environmentally friendly.',
        'The city feels much quieter after electric buses replaced old ones.',
      ],
      commonMistake: 'Tránh dùng trạng từ sau linking verb (sai: "looks beautifully" -> đúng: "looks beautiful").',
    },
    listeningScript:
      'City planners predict that by 2050, smart cities will combine high-rise vertical farms with pedestrian-only boulevards. Electric sky-trams will connect suburbs to offices in minutes, making urban life cleaner and far less stressful.',
    listeningQ: {
      prompt: 'How will suburbs connect to offices in future smart cities?',
      options: ['By electric sky-trams', 'By diesel trucks', 'By private helicopters only', 'By ferries'],
      answer: 'By electric sky-trams',
      explanationVi: 'Bài nghe nói rõ: "Electric sky-trams will connect suburbs to offices in minutes."',
    },
    speakingScenario: 'Bảo vệ bản thiết kế Đô thị xanh 2050 trước hội đồng kiến trúc sư trẻ.',
    roleplayRoles: ['Kiến trúc sư đô thị', 'Nhà đầu tư xanh'],
    speakingPrompt: {
      prompt: 'What makes a city of the future both smart and livable?',
      hint: 'Balance technology (sensors, clean transit) with human spaces (parks, pedestrian zones).',
      modelAnswer: 'A future city becomes truly livable when smart transit and renewable energy work together with green parks and safe pedestrian zones.',
      pattern: 'A future city becomes livable when ... works together with ...',
    },
    readingTitle: 'Designing Green Skylines for People',
    readingPassage:
      'The smartest cities are not merely filled with screens and robots; they are designed around human well-being. Rooftop gardens absorb rainwater and lower street temperatures, while sensor-guided traffic lights cut waiting times for buses and cyclists. Citizens also use digital apps to report broken streetlights and vote on neighbourhood park upgrades.',
    readingQ: {
      prompt: 'What two environmental roles do rooftop gardens serve in the passage?',
      options: [
        'Absorbing rainwater and lowering street temperatures',
        'Generating noise and blocking sunlight',
        'Replacing schools and hospitals',
        'Increasing car parking spaces',
      ],
      answer: 'Absorbing rainwater and lowering street temperatures',
      explanationVi: 'Đoạn văn nêu trực tiếp: "Rooftop gardens absorb rainwater and lower street temperatures."',
    },
    writingPrompt: 'Write an essay paragraph (140–160 words) describing two key features of your ideal future city.',
    modelParagraph:
      'My ideal city of the future looks vibrant, clean, and people-centred. First, public transport runs completely on renewable electricity, linking residential neighbourhoods with schools and workplaces effortlessly. Second, every apartment building features lush roof gardens and pedestrian pathways lined with shade trees. As a result, residents stay healthy while keeping carbon emissions close to zero.',
    rewrite: {
      original: 'The new pedestrian plaza has a very peaceful appearance.',
      cue: 'The new pedestrian plaza looks ...',
      answer: 'The new pedestrian plaza looks very peaceful.',
      explanationVi: 'Sử dụng linking verb "looks" + tính từ "very peaceful".',
    },
  },
  {
    gradeNumber: 11,
    unitNumber: 4,
    title: 'ASEAN and Viet Nam',
    titleVi: 'ASEAN và Vai trò của Việt Nam',
    topic: 'Festivals',
    cefrTarget: 'B1+',
    sceneTheme: 'heritage-museum',
    heroImage: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    virtualWorldEnvId: 'vw-29',
    vocab: [
      ['cultural exchange', '/ˈkʌltʃrəl ɪksˈtʃeɪndʒ/', 'giao lưu văn hóa', 'Youth forums promote cultural exchange across ASEAN.', 'book'],
      ['leadership skills', '/ˈliːdəʃɪp skɪlz/', 'kỹ năng lãnh đạo', 'Volunteering abroad builds confidence and leadership skills.', 'bag'],
      ['regional', '/ˈriːdʒənl/', 'thuộc khu vực', 'Viet Nam actively contributes to regional peace and growth.', 'clock'],
      ['solidarity', '/ˌsɒlɪˈdærəti/', 'tình đoàn kết', 'Solidarity helps member states overcome shared challenges.', 'flower'],
      ['apply for', '/əˈplaɪ fɔː(r)/', 'nộp đơn xin', 'Many Grade 11 students apply for ASEAN youth scholarships.', 'pencil'],
    ],
    pronunciation: {
      focus: 'Elision of vowels in fast natural speech',
      ruleVi: 'Lược nhẹ âm nguyên âm không nhấn trong giao tiếp tự nhiên (different, library, history).',
      words: [
        ['different', '/ˈdɪfrənt/', 'dif-rənt'],
        ['community', '/kəˈmjuːnəti/', 'MU'],
        ['solidarity', '/ˌsɒlɪˈdærəti/', 'DA'],
      ],
    },
    grammar: {
      title: 'Gerunds as Subjects and Objects',
      formula: 'V-ing + V(số ít) ... | S + enjoy / suggest / be interested in + V-ing',
      explanationVi: 'Danh động từ (V-ing) làm chủ ngữ của câu hoặc tân ngữ sau các động từ/giới từ nhất định.',
      examples: [
        'Participating in the ASEAN Youth Programme broadens our worldview.',
        'She is interested in learning about Southeast Asian traditions.',
      ],
      commonMistake: 'Khi V-ing làm chủ ngữ, động từ chính phải chia ở dạng số ít.',
    },
    listeningScript:
      'The ASEAN Youth Volunteer Programme invites high school students from ten member countries to collaborate on community projects. Joining the programme improves English fluency and builds lasting regional friendships.',
    listeningQ: {
      prompt: 'What is a major outcome of joining the ASEAN Youth Volunteer Programme?',
      options: [
        'Improving English fluency and building regional friendships',
        'Working only inside one classroom',
        'Learning ancient Latin grammar',
        'Replacing high school exams',
      ],
      answer: 'Improving English fluency and building regional friendships',
      explanationVi: 'Bài nghe nhấn mạnh: "improves English fluency and builds lasting regional friendships."',
    },
    speakingScenario: 'Phỏng vấn ứng viên đại diện học sinh Việt Nam tham dự Diễn đàn Thanh niên ASEAN.',
    roleplayRoles: ['Ban tuyển chọn ASEAN', 'Học sinh ứng tuyển'],
    speakingPrompt: {
      prompt: 'Why is learning English essential for young Vietnamese citizens in the ASEAN community?',
      hint: 'Use gerunds as subjects (e.g., Speaking English well opens...).',
      modelAnswer: 'Speaking English confidently enables Vietnamese youth to share our culture, collaborate on regional projects, and access international scholarships.',
      pattern: 'V-ing + enables young people to ...',
    },
    readingTitle: 'Youth Voices Across Southeast Asia',
    readingPassage:
      'Since joining ASEAN in 1995, Viet Nam has hosted numerous cultural festivals, academic competitions, and youth exchanges. Because English serves as the working language of ASEAN, mastering communication skills empowers students to represent their homeland proudly and work together on climate action, digital education, and heritage preservation.',
    readingQ: {
      prompt: 'What role does English play within ASEAN according to the passage?',
      options: [
        'It serves as the working language of ASEAN.',
        'It is only used by tour guides.',
        'It replaced all local languages.',
        'It is optional for youth forums.',
      ],
      answer: 'It serves as the working language of ASEAN.',
      explanationVi: 'Bài đọc nêu: "English serves as the working language of ASEAN."',
    },
    writingPrompt: 'Write a 140-word proposal for a school ASEAN Cultural Exchange Day.',
    modelParagraph:
      'Organising an ASEAN Cultural Exchange Day at our school would be both inspiring and educational. Participating in traditional costume exhibitions, food booths, and English quiz shows helps students appreciate Southeast Asian diversity. By hosting this event, our school strengthens cultural understanding and encourages practical English communication.',
    rewrite: {
      original: 'It is rewarding to volunteer for community education projects.',
      cue: 'Volunteering for ...',
      answer: 'Volunteering for community education projects is rewarding.',
      explanationVi: 'Đưa danh động từ (V-ing) lên làm chủ ngữ của câu.',
    },
  },
  {
    gradeNumber: 11,
    unitNumber: 6,
    title: 'Preserving Our Heritage',
    titleVi: 'Bảo tồn Di sản Văn hóa & Thiên nhiên',
    topic: 'Places',
    cefrTarget: 'B1+',
    sceneTheme: 'heritage-museum',
    heroImage: GENERATED_ILLUSTRATIONS.flyersMuseum,
    virtualWorldEnvId: 'vw-23',
    vocab: [
      ['cultural heritage', '/ˈkʌltʃrəl ˈherɪtɪdʒ/', 'di sản văn hóa', 'Hoi An Ancient Town is a world cultural heritage site.', 'camera'],
      ['restore', '/rɪˈstɔː(r)/', 'trùng tu, khôi phục', 'Architects worked carefully to restore the ancient temple.', 'book'],
      ['folk singing', '/fəʊk ˈsɪŋɪŋ/', 'dân ca', 'Quan Ho folk singing is cherished across Viet Nam.', 'guitar'],
      ['appreciate', '/əˈpriːʃieɪt/', 'trân trọng', 'Virtual museum tours help teenagers appreciate local history.', 'clock'],
      ['monument', '/ˈmɒnjumənt/', 'di tích, tượng đài', 'Every historic monument tells a vivid story.', 'hat'],
    ],
    pronunciation: {
      focus: 'Intonation in statements, commands & lists',
      ruleVi: 'Lên giọng nhẹ ở các mục liệt kê đầu và xuống giọng dứt khoát ở mục cuối cùng.',
      words: [
        ['heritage', '/ˈherɪtɪdʒ/', 'HE'],
        ['monument', '/ˈmɒnjumənt/', 'MO'],
        ['preserve', '/prɪˈzɜːv/', 'SERVE'],
      ],
    },
    grammar: {
      title: 'To-Infinitive Clauses (Purpose & Noun Modifiers)',
      formula: 'S + V + to-V (mục đích) | the first / last / only + N + to-V',
      explanationVi: 'Dùng mệnh đề to-infinitive để diễn đạt mục đích bảo tồn hoặc rút gọn mệnh đề quan hệ sau the first/only/superlative.',
      examples: [
        'Students created a bilingual website to promote Hue Imperial City.',
        'Trang An was the first mixed World Heritage Site in Southeast Asia to be recognised by UNESCO.',
      ],
      commonMistake: 'Dùng "to + V nguyên mẫu", không thêm -ing sau "to" chỉ mục đích.',
    },
    listeningScript:
      'A group of Grade 11 students launched a digital heritage map to introduce historic temples and traditional folk music to young audiences. Visitors scan QR codes at each site to hear bilingual audio guides.',
    listeningQ: {
      prompt: 'How do visitors listen to bilingual audio guides on the students’ heritage map?',
      options: ['By scanning QR codes at each site', 'By buying paper tapes', 'By calling a radio station', 'By visiting a cinema'],
      answer: 'By scanning QR codes at each site',
      explanationVi: 'Bài nghe nêu: "Visitors scan QR codes at each site to hear bilingual audio guides."',
    },
    speakingScenario: 'Đề xuất cách ứng dụng công nghệ số để giới thiệu di sản địa phương tới bạn bè quốc tế.',
    roleplayRoles: ['Trưởng dự án Di sản', 'Phóng viên học đường'],
    speakingPrompt: {
      prompt: 'How can high school students use digital media to preserve local heritage?',
      hint: 'Use to-infinitive clauses of purpose (to share, to record, to attract).',
      modelAnswer: 'Students can produce short bilingual videos and virtual 3D exhibits to bring traditional crafts and historic stories closer to young people.',
      pattern: 'Students can ... to + V ...',
    },
    readingTitle: 'Bringing Ancient Stories to the Digital Generation',
    readingPassage:
      'Preserving heritage does not mean locking history behind glass walls. Across Viet Nam, young volunteers interview village artisans, digitise ancient folk songs, and organise interactive museum workshops. These creative initiatives ensure that timeless traditions stay alive and meaningful in the twenty-first century.',
    readingQ: {
      prompt: 'What is the main message of the passage?',
      options: [
        'Youth creativity and digital tools keep traditional heritage alive today.',
        'Heritage sites should forbid young visitors.',
        'Only foreign experts can restore monuments.',
        'Folk songs are no longer performed.',
      ],
      answer: 'Youth creativity and digital tools keep traditional heritage alive today.',
      explanationVi: 'Toàn bộ đoạn đọc nhấn mạnh việc giới trẻ kết hợp sáng tạo và số hóa để giúp di sản sống động.',
    },
    writingPrompt: 'Write a 140-word leaflet inviting tourists to explore a cultural heritage site in Viet Nam.',
    modelParagraph:
      'Step into centuries of artistry at Hoi An Ancient Town! Stroll along lantern-lit streets to admire preserved wooden merchant houses and visit traditional tailor workshops. Our community invites travellers to join eco-walking tours to support local artisans and keep this UNESCO World Heritage Site radiant for generations.',
    rewrite: {
      original: 'Minh was the first student who designed a 3D tour of our local museum.',
      cue: 'Minh was the first student ...',
      answer: 'Minh was the first student to design a 3D tour of our local museum.',
      explanationVi: 'Rút gọn mệnh đề quan hệ sau "the first + N" bằng "to + V".',
    },
  },

  // ================= THPT – LỚP 12 (ÔN THI TỐT NGHIỆP THPT) =================
  {
    gradeNumber: 12,
    unitNumber: 1,
    title: 'Life Stories We Admire',
    titleVi: 'Những câu chuyện cuộc đời truyền cảm hứng',
    topic: 'Jobs',
    cefrTarget: 'B2',
    sceneTheme: 'office-interview',
    heroImage: GENERATED_ILLUSTRATIONS.thptHeroClassroom,
    virtualWorldEnvId: 'vw-27',
    examPrepTag: 'grade-12-national',
    vocab: [
      ['admire', '/ədˈmaɪə(r)/', 'ngưỡng mộ', 'We admire doctors who dedicate their lives to rural healthcare.', 'book'],
      ['devote', '/dɪˈvəʊt/', 'cống hiến', 'Professor Ton That Tung devoted his career to liver surgery.', 'clock'],
      ['visionary', '/ˈvɪʒənri/', 'có tầm nhìn xa', 'A visionary leader anticipates future challenges early.', 'camera'],
      ['resilience', '/rɪˈzɪliəns/', 'nghị lực, sức bật', 'Her resilience after setbacks inspired thousands of students.', 'flower'],
      ['achievement', '/əˈtʃiːvmənt/', 'thành tựu', 'His scientific achievement earned worldwide recognition.', 'bag'],
    ],
    pronunciation: {
      focus: 'Diphthongs /eɪ/ and /əʊ/',
      ruleVi: 'Phân biệt rõ nguyên âm đôi /eɪ/ (great, dedication) và /əʊ/ (devote, hero) — dạng câu hỏi thường gặp trong đề thi Tốt nghiệp THPT.',
      words: [
        ['dedication', '/ˌdedɪˈkeɪʃn/', 'eɪ'],
        ['devote', '/dɪˈvəʊt/', 'əʊ'],
        ['achievement', '/əˈtʃiːvmənt/', 'CHIEVE'],
      ],
    },
    grammar: {
      title: 'Past Simple vs. Past Continuous (Trọng tâm thi THPT)',
      formula: 'While + S + was/were + V-ing, S + V2/ed | When + S + V2/ed, S + was/were + V-ing',
      explanationVi: 'Phối hợp Quá khứ tiếp diễn (hành động nền đang diễn ra) và Quá khứ đơn (sự kiện xen vào hoặc chuỗi hành động liên tiếp).',
      examples: [
        'While Marie Curie was conducting experiments in Paris, she discovered radium.',
        'He graduated from university and immediately volunteered in a highland school.',
      ],
      commonMistake: 'Nhầm lẫn giữa chuỗi hành động liên tiếp (cùng chia Quá khứ đơn) với hành động đang diễn ra bị xen ngang.',
    },
    listeningScript:
      'Dr. Dang Thuy Tram worked tirelessly as a young surgeon during wartime. While she was treating wounded patients in difficult conditions, she kept a heartfelt diary that still inspires Vietnamese youth today.',
    listeningQ: {
      prompt: 'What did Dr. Dang Thuy Tram write while treating patients?',
      options: ['A heartfelt diary', 'A chemistry textbook', 'A travel guidebook', 'A novel about space'],
      answer: 'A heartfelt diary',
      explanationVi: 'Đoạn nghe nêu rõ: "she kept a heartfelt diary that still inspires Vietnamese youth today."',
    },
    speakingScenario: 'Thuyết trình học thuật lớp 12 về một nhân vật lịch sử hoặc nhà khoa học Việt Nam mà em ngưỡng mộ.',
    roleplayRoles: ['Diễn giả lớp 12', 'Giám khảo hỏi đáp'],
    speakingPrompt: {
      prompt: 'Describe a person whose life story inspires you and explain what lesson you take from them.',
      hint: 'Use Past Simple & Past Continuous accurately.',
      modelAnswer: 'I deeply admire Professor Ngo Bao Chau. While he was pursuing demanding mathematical research, he stayed humble and later helped build a strong research institute for young Vietnamese scholars.',
      pattern: 'I deeply admire ... While he/she was ..., he/she ...',
    },
    readingTitle: 'Turning Adversity into Purpose',
    readingPassage:
      'Inspiring biographies rarely describe an effortless road to success. Whether in medicine, education, or technology, remarkable individuals often faced limited resources and fierce doubt. What set them apart was a clear sense of service: they measured achievement not by personal fame, but by how many lives their work improved.',
    readingQ: {
      prompt: 'According to the passage, how did inspiring individuals measure their achievement?',
      options: [
        'By how many lives their work improved',
        'By their social media followers',
        'By avoiding every setback',
        'By working completely alone',
      ],
      answer: 'By how many lives their work improved',
      explanationVi: 'Câu cuối bài đọc chỉ rõ: "they measured achievement not by personal fame, but by how many lives their work improved."',
    },
    writingPrompt: 'Write a 150-word biography paragraph of a national or international figure you admire (GDPT 2018 Grade 12 format).',
    modelParagraph:
      'One figure I truly admire is teacher Nguyen Ngoc Ky, whose extraordinary determination touched generations of Vietnamese learners. After losing the use of his arms in childhood, he refused to give up his dream of studying and practised writing with his feet every day. While he was overcoming physical barriers, he excelled academically and became an inspiring educator. His resilience reminds me that perseverance can transform any obstacle into strength.',
    rewrite: {
      original: 'She was researching renewable batteries when she received an international grant.',
      cue: 'While she ...',
      answer: 'While she was researching renewable batteries, she received an international grant.',
      explanationVi: 'Chuyển cấu trúc when -> while đặt trước mệnh đề Quá khứ tiếp diễn.',
    },
  },
  {
    gradeNumber: 12,
    unitNumber: 6,
    title: 'Artificial Intelligence & Career Choices',
    titleVi: 'Trí tuệ nhân tạo & Định hướng nghề nghiệp',
    topic: 'Jobs',
    cefrTarget: 'B2',
    sceneTheme: 'ai-lab',
    heroImage: GENERATED_ILLUSTRATIONS.thptFutureCity,
    virtualWorldEnvId: 'vw-28',
    examPrepTag: 'grade-12-national',
    vocab: [
      ['automate', '/ˈɔːtəmeɪt/', 'tự động hóa', 'AI tools automate repetitive administrative tasks.', 'clock'],
      ['adaptability', '/əˌdæptəˈbɪləti/', 'khả năng thích ứng', 'Adaptability is a top skill in the modern job market.', 'book'],
      ['critical thinking', '/ˌkrɪtɪkl ˈθɪŋkɪŋ/', 'tư duy phản biện', 'Human empathy and critical thinking cannot be replaced easily.', 'camera'],
      ['career path', '/kəˈrɪə pɑːθ/', 'lộ trình nghề nghiệp', 'Choosing a career path requires knowing your strengths.', 'bag'],
      ['lifelong learning', '/ˌlaɪflɒŋ ˈlɜːnɪŋ/', 'học tập suốt đời', 'Lifelong learning keeps professionals competitive.', 'pencil'],
    ],
    pronunciation: {
      focus: 'Homophones & Academic Stress Patterns',
      ruleVi: 'Nhận diện trọng âm từ học thuật đuôi -tion, -ity, -ic (nhấn ngay trước hậu tố) — dạng bài chắc chắn xuất hiện trong đề thi THPT.',
      words: [
        ['adaptability', '/əˌdæptəˈbɪləti/', 'BI'],
        ['automation', '/ˌɔːtəˈmeɪʃn/', 'MA'],
        ['analytic', '/ˌænəˈlɪtɪk/', 'LY'],
      ],
    },
    grammar: {
      title: 'Active & Passive Causatives (Have / Get something done)',
      formula: 'S + have + O(person) + V | S + get + O(person) + to-V | S + have/get + O(thing) + V3/ed',
      explanationVi: 'Cấu trúc sai khiến chủ động và bị động rất hay gặp trong bài đọc hiểu và viết lại câu đề thi Tốt nghiệp THPT.',
      examples: [
        'Companies have AI systems analyse customer trends in seconds.',
        'Candidates should get their résumés reviewed before a job interview.',
      ],
      commonMistake: 'Sau "have + người" là V nguyên mẫu; sau "get + người" là to-V; sau cả hai + vật đều là V3/ed.',
    },
    listeningScript:
      'During today’s career seminar, the HR director explained that employers value candidates who combine digital literacy with communication and empathy. Rather than fearing AI, graduates should have smart tools handle routine tasks while focusing on creative problem-solving.',
    listeningQ: {
      prompt: 'What combination of qualities do employers value most according to the HR director?',
      options: [
        'Digital literacy, communication, and empathy',
        'Working without any technology',
        'Memorising dictionaries',
        'Avoiding team collaboration',
      ],
      answer: 'Digital literacy, communication, and empathy',
      explanationVi: 'Bài nghe nhấn mạnh: "combine digital literacy with communication and empathy."',
    },
    speakingScenario: 'Phỏng vấn xin việc bằng tiếng Anh cho vị trí thực tập sinh sáng tạo nội dung / kỹ thuật số.',
    roleplayRoles: ['Nhà tuyển dụng (HR Manager)', 'Ứng viên lớp 12'],
    speakingPrompt: {
      prompt: 'How will you prepare yourself for a career in the age of Artificial Intelligence?',
      hint: 'Mention lifelong learning, English communication, and adaptability.',
      modelAnswer: 'To thrive alongside AI, I plan to strengthen my English communication, develop critical thinking, and embrace lifelong learning across both technology and teamwork.',
      pattern: 'To thrive in ..., I plan to strengthen ..., develop ..., and embrace ...',
    },
    readingTitle: 'Human Skills in an Automated Workplace',
    readingPassage:
      'As artificial intelligence reshapes industries from healthcare to finance, career advisers highlight a reassuring truth: automation changes tasks more often than it eliminates entire professions. Doctors use AI to detect early signs of disease faster, freeing time to counsel patients with compassion. For Grade 12 students preparing for university and work, adaptability and ethical judgement remain irreplaceable strengths.',
    readingQ: {
      prompt: 'How does AI help doctors according to the reading passage?',
      options: [
        'It detects early signs of disease faster, giving doctors more time for patient care.',
        'It completely replaces doctors in hospitals.',
        'It stops students from studying medicine.',
        'It increases paperwork for nurses.',
      ],
      answer: 'It detects early signs of disease faster, giving doctors more time for patient care.',
      explanationVi: 'Bài đọc chỉ rõ AI hỗ trợ phát hiện bệnh sớm để bác sĩ có thêm thời gian tư vấn, chăm sóc bệnh nhân.',
    },
    writingPrompt: 'Write a 160-word opinion essay paragraph on whether AI brings more opportunities than challenges for young graduates.',
    modelParagraph:
      'In my view, artificial intelligence creates more opportunities than threats for young graduates who remain proactive. First, AI tools allow professionals to get routine data processed accurately in minutes, leaving more room for strategy and innovation. Second, emerging fields such as green engineering, digital education, and data ethics are generating entirely new career paths. By cultivating adaptability and lifelong learning, young people can turn AI into a powerful career partner.',
    rewrite: {
      original: 'A career mentor reviewed Lan’s English CV yesterday.',
      cue: 'Lan got her English CV ...',
      answer: 'Lan got her English CV reviewed by a career mentor yesterday.',
      explanationVi: 'Cấu trúc bị động sai khiến: get + O(vật) + V3/ed.',
    },
  },

  // ================= THCS – LỚP 6, 7, 8, 9 =================
  {
    gradeNumber: 6,
    unitNumber: 4,
    title: 'My Neighbourhood',
    titleVi: 'Khu phố của em & Chỉ đường',
    topic: 'Places',
    cefrTarget: 'A1+',
    sceneTheme: 'street',
    heroImage: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    virtualWorldEnvId: 'vw-11',
    vocab: [
      ['crossroads', '/ˈkrɒsrəʊdz/', 'ngã tư', 'Turn right at the second crossroads.', 'car'],
      ['bookstore', '/ˈbʊkstɔː(r)/', 'hiệu sách', 'There is a cozy bookstore opposite the café.', 'book'],
      ['peaceful', '/ˈpiːsfl/', 'yên bình', 'My neighbourhood is quiet and peaceful in the morning.', 'tree'],
      ['convenient', '/kənˈviːniənt/', 'thuận tiện', 'Living near a bus stop is very convenient.', 'bike'],
      ['turn left', '/tɜːn left/', 'rẽ trái', 'Go straight and turn left at the traffic lights.', 'clock'],
    ],
    pronunciation: {
      focus: 'Sounds /ɪ/ and /iː/',
      ruleVi: 'Phân biệt nguyên âm ngắn /ɪ/ (noisy, historic) và nguyên âm dài /iː/ (peaceful, street).',
      words: [
        ['peaceful', '/ˈpiːsfl/', 'iː'],
        ['street', '/striːt/', 'iː'],
        ['historic', '/hɪˈstɒrɪk/', 'ɪ'],
      ],
    },
    grammar: {
      title: 'Comparative Adjectives (So sánh hơn)',
      formula: 'Short adj + -er + than | more + Long adj + than',
      explanationVi: 'Dùng so sánh hơn để đối chiếu hai khu phố hoặc hai địa điểm.',
      examples: [
        'The new park is cleaner than the old square.',
        'This neighbourhood is more convenient than the suburbs.',
      ],
      commonMistake: 'Không ghép cả "more" và đuôi "-er" (sai: more quieter -> đúng: quieter).',
    },
    listeningScript:
      'Excuse me, could you tell me the way to the corner bookstore? Sure! Go straight along Maple Street, cross the pedestrian zebra crossing, and turn left at the bicycle lane. The bookstore is right next to the café.',
    listeningQ: {
      prompt: 'Where is the corner bookstore located?',
      options: ['Right next to the café', 'Behind the airport', 'Inside the zoo', 'Across from the beach'],
      answer: 'Right next to the café',
      explanationVi: 'Người chỉ đường nói rõ: "The bookstore is right next to the café."',
    },
    speakingScenario: 'Đóng vai hai học sinh THCS hỏi và chỉ đường đến hiệu sách và thư viện khu phố.',
    roleplayRoles: ['Người hỏi đường', 'Người dân địa phương'],
    speakingPrompt: {
      prompt: 'Tell a friend how to get from your school gate to a favourite place in your neighbourhood.',
      hint: 'Use go straight, turn left/right, opposite, next to.',
      modelAnswer: 'Go straight ahead for two hundred metres, then turn right at the crossroads. The bookstore is opposite the park.',
      pattern: 'Go straight ..., then turn ... It is opposite / next to ...',
    },
    readingTitle: 'A Friendly Neighbourhood to Grow Up In',
    readingPassage:
      'Khang lives in a lively neighbourhood near the river. It has wide cycle lanes, a sunny playground, and a popular corner bookstore. Although it is busier than his grandparents’ village, Khang loves it because his school and library are only five minutes away by bike.',
    readingQ: {
      prompt: 'How long does it take Khang to cycle to school?',
      options: ['Five minutes', 'Thirty minutes', 'One hour', 'Two minutes'],
      answer: 'Five minutes',
      explanationVi: 'Bài đọc nêu: "his school and library are only five minutes away by bike."',
    },
    writingPrompt: 'Write an 80-word paragraph describing what you like about your neighbourhood.',
    modelParagraph:
      'I love living in my neighbourhood because it is both friendly and convenient. There is a clean park with shady trees where my friends play badminton every afternoon. The streets are quieter than the city centre, and there is a great bookstore right next to my school.',
    rewrite: {
      original: 'The city centre is noisier than my neighbourhood.',
      cue: 'My neighbourhood is ...',
      answer: 'My neighbourhood is quieter than the city centre.',
      explanationVi: 'Đảo chủ ngữ so sánh dùng tính từ trái nghĩa: noisier <-> quieter.',
    },
  },
  {
    gradeNumber: 7,
    unitNumber: 2,
    title: 'Healthy Living',
    titleVi: 'Lối sống lành mạnh tuổi teen',
    topic: 'Health',
    cefrTarget: 'A2-',
    sceneTheme: 'park',
    heroImage: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    virtualWorldEnvId: 'vw-14',
    vocab: [
      ['balanced diet', '/ˌbælənst ˈdaɪət/', 'chế độ ăn cân bằng', 'A balanced diet includes fresh fruit and vegetables.', 'apple'],
      ['outdoor activity', '/ˈaʊtdɔːr ækˈtɪvəti/', 'hoạt động ngoài trời', 'Cycling is my favourite outdoor activity.', 'bike'],
      ['avoid', '/əˈvɔɪd/', 'tránh', 'Teenagers should avoid staying up too late.', 'clock'],
      ['energetic', '/ˌenəˈdʒetɪk/', 'tràn đầy năng lượng', 'Morning exercise makes me feel energetic.', 'ball'],
      ['vitamin', '/ˈvɪtəmɪn/', 'vitamin', 'Oranges provide plenty of vitamin C.', 'cup'],
    ],
    pronunciation: {
      focus: 'Consonants /f/ and /v/',
      ruleVi: 'Âm /f/ vô thanh (fit, food) và âm /v/ hữu thanh rung dây thanh quản (vitamin, active).',
      words: [
        ['fit', '/fɪt/', 'f'],
        ['vitamin', '/ˈvɪtəmɪn/', 'v'],
        ['active', '/ˈæktɪv/', 'v'],
      ],
    },
    grammar: {
      title: 'Simple Sentences & Advice with Should / Shouldn’t',
      formula: 'S + V + O | S + should / shouldn’t + V (nguyên mẫu)',
      explanationVi: 'Viết câu đơn chuẩn cấu trúc và đưa ra lời khuyên sức khỏe bằng should / shouldn’t.',
      examples: [
        'You should drink enough water and sleep eight hours every night.',
        'We shouldn’t eat too much fast food.',
      ],
      commonMistake: 'Sau "should" luôn dùng động từ nguyên mẫu không "to".',
    },
    listeningScript:
      'To stay healthy during exam week, Doctor Linh advises Grade 7 students to eat colourful vegetables, take short stretch breaks every forty minutes, and put away screens thirty minutes before bed.',
    listeningQ: {
      prompt: 'When should students put away screens according to Doctor Linh?',
      options: ['30 minutes before bed', 'During breakfast', 'After midnight', 'Only on Sundays'],
      answer: '30 minutes before bed',
      explanationVi: 'Bác sĩ khuyên: "put away screens thirty minutes before bed."',
    },
    speakingScenario: 'Tư vấn thói quen sống khỏe cho bạn cùng lớp trong câu lạc bộ Sức khỏe học đường.',
    roleplayRoles: ['Bạn gặp vấn đề mỏi mắt', 'Thành viên CLB Sức khỏe'],
    speakingPrompt: {
      prompt: 'Give three healthy tips for a classmate who feels tired every morning.',
      hint: 'Use should and shouldn’t.',
      modelAnswer: 'You should go to bed before 10 p.m., eat a nutritious breakfast, and do light stretching in the morning.',
      pattern: 'You should ... and you shouldn’t ...',
    },
    readingTitle: 'Three Habits for an Energetic School Day',
    readingPassage:
      'Feeling focused in class begins at home. First, eating a warm breakfast fuels your brain for morning lessons. Second, spending thirty minutes cycling or playing sports after school reduces stress naturally. Finally, drinking water instead of sugary soft drinks keeps your energy steady all day.',
    readingQ: {
      prompt: 'What helps reduce stress naturally after school?',
      options: ['Spending 30 minutes cycling or playing sports', 'Drinking sugary soft drinks', 'Skipping breakfast', 'Watching TV until late'],
      answer: 'Spending 30 minutes cycling or playing sports',
      explanationVi: 'Bài đọc nêu rõ: "spending thirty minutes cycling or playing sports after school reduces stress naturally."',
    },
    writingPrompt: 'Write a 90-word poster with four practical healthy-living tips for Grade 7 students.',
    modelParagraph:
      'Stay strong and happy every school day! First, you should eat fresh fruit, vegetables, and whole grains at every meal. Second, play an outdoor sport such as badminton or cycling for thirty minutes daily. Third, drink plenty of clean water and avoid sugary drinks. Finally, sleep early so your mind stays sharp!',
    rewrite: {
      original: 'It is a good idea for you to eat more green vegetables.',
      cue: 'You should ...',
      answer: 'You should eat more green vegetables.',
      explanationVi: 'Diễn đạt lời khuyên tương đương với "should + V".',
    },
  },
  {
    gradeNumber: 8,
    unitNumber: 7,
    title: 'Environmental Protection',
    titleVi: 'Bảo vệ Môi trường & Hệ sinh thái',
    topic: 'Nature',
    cefrTarget: 'A2',
    sceneTheme: 'camping',
    heroImage: GENERATED_ILLUSTRATIONS.flyersStory,
    virtualWorldEnvId: 'vw-17',
    vocab: [
      ['ecosystem', '/ˈiːkəʊsɪstəm/', 'hệ sinh thái', 'Wetlands are a vital ecosystem for migrating birds.', 'tree'],
      ['endangered species', '/ɪnˈdeɪndʒəd ˈspiːʃiːz/', 'loài có nguy cơ tuyệt chủng', 'National parks protect endangered species.', 'dog'],
      ['single-use', '/ˌsɪŋɡl ˈjuːs/', 'dùng một lần', 'Say no to single-use plastic bags.', 'bag'],
      ['habitat', '/ˈhæbɪtæt/', 'môi trường sống tự nhiên', 'Planting mangroves restores coastal habitats.', 'flower'],
      ['pollution', '/pəˈluːʃn/', 'sự ô nhiễm', 'Public transport lowers air pollution.', 'car'],
    ],
    pronunciation: {
      focus: 'Consonant clusters /bl/ and /kl/',
      ruleVi: 'Phát âm chuẩn hai phụ âm đầu nối liền: blanket, block, clean, climate.',
      words: [
        ['clean', '/kliːn/', 'kl'],
        ['climate', '/ˈklaɪmət/', 'kl'],
        ['blue', '/bluː/', 'bl'],
      ],
    },
    grammar: {
      title: 'Complex Sentences with Adverb Clauses of Time',
      formula: 'When / Before / After / As soon as + S + V(hiện tại), S + will + V',
      explanationVi: 'Mệnh đề trạng ngữ chỉ thời gian diễn tả tương lai luôn chia ở thì Hiện tại đơn, không dùng "will".',
      examples: [
        'As soon as the rain stops, our class will collect litter along the riverbank.',
        'Before we leave the room, we turn off all the lights.',
      ],
      commonMistake: 'Không viết "As soon as the rain will stop..." — dùng thì Hiện tại đơn trong mệnh đề thời gian.',
    },
    listeningScript:
      'Before students join Saturday’s river clean-up, teachers will hand out reusable gloves and cloth sacks. As soon as the clean-up finishes, the group will weigh the collected plastic to track progress.',
    listeningQ: {
      prompt: 'What will the group do as soon as the clean-up finishes?',
      options: ['Weigh the collected plastic', 'Go swimming in the river', 'Burn the plastic bags', 'Leave immediately'],
      answer: 'Weigh the collected plastic',
      explanationVi: 'Đoạn nghe nêu rõ: "As soon as the clean-up finishes, the group will weigh the collected plastic."',
    },
    speakingScenario: 'Lập kế hoạch Ngày Chủ nhật Xanh cấp trường THCS.',
    roleplayRoles: ['Liên đội trưởng', 'Lớp trưởng lớp 8A'],
    speakingPrompt: {
      prompt: 'What will your class do as soon as Green Sunday begins?',
      hint: 'Use before, after, as soon as.',
      modelAnswer: 'Before we start, we will divide into four teams. As soon as Green Sunday begins, my team will plant trees along the school fence.',
      pattern: 'Before we ..., we will ... As soon as ..., we will ...',
    },
    readingTitle: 'Restoring Mangrove Forests Together',
    readingPassage:
      'Along Viet Nam’s coastline, mangrove forests act as natural shields against storms while sheltering fish and birds. Every spring, local youth unions and Grade 8 volunteers plant young mangrove seedlings. After just a few years, the roots hold the soil firmly and wildlife returns.',
    readingQ: {
      prompt: 'How do mangrove forests protect coastal areas?',
      options: [
        'They act as natural shields against storms and shelter wildlife.',
        'They block boats from fishing.',
        'They create dry deserts.',
        'They replace fresh water.',
      ],
      answer: 'They act as natural shields against storms and shelter wildlife.',
      explanationVi: 'Câu đầu bài đọc nêu rõ hai vai trò chắn bão và bảo vệ sinh vật.',
    },
    writingPrompt: 'Write a 100-word notice announcing a school Green Clean-Up Day.',
    modelParagraph:
      'Join our Grade 8 Green Clean-Up Day this Sunday from 7:30 to 10:00 a.m.! Before we walk to the community park, please bring a reusable water bottle and wear a sun hat. As soon as we finish sorting recyclables, every team will plant five flowering shrubs together.',
    rewrite: {
      original: 'We finish sorting the waste. Then we will take it to the recycling station.',
      cue: 'As soon as we ...',
      answer: 'As soon as we finish sorting the waste, we will take it to the recycling station.',
      explanationVi: 'Ghép hai câu bằng liên từ thời gian "As soon as" + Hiện tại đơn.',
    },
  },
  {
    gradeNumber: 9,
    unitNumber: 1,
    title: 'Local Community & Exam 10 Prep',
    titleVi: 'Cộng đồng địa phương & Ôn thi vào lớp 10',
    topic: 'Places',
    cefrTarget: 'B1-',
    sceneTheme: 'street',
    heroImage: GENERATED_ILLUSTRATIONS.thcsNeighbourhood,
    virtualWorldEnvId: 'vw-16',
    examPrepTag: 'grade-9-entrance',
    vocab: [
      ['artisan', '/ˌɑːtɪˈzæn/', 'nghệ nhân', 'Skilled artisans hand-paint ceramic vases in Bat Trang.', 'cup'],
      ['specialty', '/ˈspeʃəlti/', 'đặc sản', 'Com Vong is a famous autumn specialty of Ha Noi.', 'cake'],
      ['handicraft', '/ˈhændikrɑːft/', 'đồ thủ công mỹ nghệ', 'Tourists admire bamboo handicrafts made by local villagers.', 'hat'],
      ['pass down', '/pɑːs daʊn/', 'truyền lại (qua các thế hệ)', 'Grandparents pass down weaving techniques to their grandchildren.', 'book'],
      ['community helper', '/kəˈmjuːnəti ˈhelpə(r)/', 'người phục vụ cộng đồng', 'Firefighters and nurses are dedicated community helpers.', 'bag'],
    ],
    pronunciation: {
      focus: 'Vowels /æ/, /ɑː/, and /e/ (Trọng tâm đề thi vào 10)',
      ruleVi: 'Phân biệt nhanh 3 âm hay ra trong phần Phonetics đề thi tuyển sinh lớp 10: craft /ɑː/, hand /æ/, helper /e/.',
      words: [
        ['artisan', '/ˌɑːtɪˈzæn/', 'ɑː'],
        ['handicraft', '/ˈhændikrɑːft/', 'æ'],
        ['helper', '/ˈhelpə(r)/', 'e'],
      ],
    },
    grammar: {
      title: 'Question Words before To-Infinitives & Phrasal Verbs',
      formula: 'S + know / wonder / ask + what / where / how + to-V | pass down, cut down on, look around',
      explanationVi: 'Cấu trúc từ hỏi + to-V (what to buy, how to make) và cụm động từ (phrasal verbs) là hai chuyên đề cốt lõi của kỳ thi vào lớp 10.',
      examples: [
        'We didn’t know where to buy authentic conical hats.',
        'The village elders pass down traditional pottery skills to young artisans.',
      ],
      commonMistake: 'Không dùng "why + to-V"; chỉ dùng what/where/when/who/how + to-V.',
    },
    listeningScript:
      'During our Grade 9 field trip to Bat Trang Pottery Village, an experienced artisan showed us how to shape clay on a spinning wheel. We learned how generations pass down traditional glazing secrets while creating eco-friendly modern designs.',
    listeningQ: {
      prompt: 'What did the artisan show the Grade 9 students in Bat Trang?',
      options: [
        'How to shape clay on a spinning wheel',
        'How to weave silk scarves',
        'How to cook pho',
        'How to repair bicycles',
      ],
      answer: 'How to shape clay on a spinning wheel',
      explanationVi: 'Đoạn nghe nói: "showed us how to shape clay on a spinning wheel."',
    },
    speakingScenario: 'Luyện phỏng vấn nói & thuyết trình ngắn giới thiệu nghề truyền thống địa phương (Chuẩn ôn thi vào 10).',
    roleplayRoles: ['Học sinh lớp 9', 'Khách tham quan'],
    speakingPrompt: {
      prompt: 'Introduce a local specialty or craft village and explain why we should preserve it.',
      hint: 'Use pass down, artisan, and a question-word + to-infinitive clause.',
      modelAnswer: 'My hometown is famous for conical hat making. Skilled artisans show visitors how to stitch palm leaves neatly, passing down a proud cultural heritage.',
      pattern: 'Skilled artisans show visitors how to ..., passing down ...',
    },
    readingTitle: 'Keeping Craft Villages Vibrant',
    readingPassage:
      'Across Viet Nam, traditional craft villages face competition from mass-produced factory goods. However, many young artisans now combine ancestral techniques with online storytelling and hands-on workshops. Visitors no longer just buy a product—they learn how to make it and appreciate the human skill behind every piece.',
    readingQ: {
      prompt: 'How are young artisans helping craft villages stay competitive?',
      options: [
        'By combining ancestral techniques with online storytelling and hands-on workshops',
        'By closing workshops to tourists',
        'By stopping handmade production completely',
        'By raising prices ten times without changes',
      ],
      answer: 'By combining ancestral techniques with online storytelling and hands-on workshops',
      explanationVi: 'Bài đọc nêu rõ: "combine ancestral techniques with online storytelling and hands-on workshops."',
    },
    writingPrompt: 'Write a 110-word paragraph about a community helper or craft village in your area (Grade 10 entrance exam style).',
    modelParagraph:
      'Every morning, our neighbourhood librarian Mrs. Hoa greets students with a warm smile and helps us decide what books to read for our projects. She organises weekend reading circles so younger children learn how to express ideas confidently. Thanks to dedicated community helpers like her, our district feels supportive and inspiring.',
    rewrite: {
      original: 'Could you tell me where I should buy handmade pottery?',
      cue: 'Could you tell me where ...',
      answer: 'Could you tell me where to buy handmade pottery?',
      explanationVi: 'Rút gọn "where I should buy" thành "where to buy" (câu viết lại cực hay gặp trong đề thi vào 10).',
    },
  },
  {
    gradeNumber: 9,
    unitNumber: 9,
    title: 'World Englishes & Exam 10 Sprint',
    titleVi: 'Tiếng Anh toàn cầu & Tăng tốc vào lớp 10',
    topic: 'School',
    cefrTarget: 'B1',
    sceneTheme: 'classroom',
    heroImage: GENERATED_ILLUSTRATIONS.heroClassroom,
    virtualWorldEnvId: 'vw-20',
    examPrepTag: 'grade-9-entrance',
    vocab: [
      ['bilingual', '/ˌbaɪˈlɪŋɡwəl/', 'song ngữ', 'A bilingual dictionary helps explain nuanced meanings.', 'book'],
      ['fluent', '/ˈfluːənt/', 'trôi chảy', 'Daily speaking practice makes you more fluent.', 'guitar'],
      ['exchange student', '/ɪksˈtʃeɪndʒ ˈstjuːdnt/', 'học sinh trao đổi', 'The exchange student shared stories about Singapore.', 'bag'],
      ['look up', '/lʊk ʌp/', 'tra cứu từ', 'Look up new words and note their example sentences.', 'pencil'],
      ['variety', '/vəˈraɪəti/', 'biến thể, sự đa dạng', 'British and American English are two major varieties.', 'clock'],
    ],
    pronunciation: {
      focus: 'Stress in words ending in -ion and -ity',
      ruleVi: 'Từ tận cùng bằng -ion và -ity luôn có trọng âm rơi vào âm tiết ngay trước nó (pronunciAtion, varIety).',
      words: [
        ['variety', '/vəˈraɪəti/', 'RI'],
        ['communication', '/kəˌmjuːnɪˈkeɪʃn/', 'CA'],
        ['international', '/ˌɪntəˈnæʃnəl/', 'NA'],
      ],
    },
    grammar: {
      title: 'Defining Relative Clauses (who, which, whose, where)',
      formula: 'N(person) + who/that + V | N(thing) + which/that + V | N + whose + N',
      explanationVi: 'Mệnh đề quan hệ xác định bổ sung thông tin cần thiết cho danh từ phía trước — chuyên đề trọng tâm thi vào lớp 10.',
      examples: [
        'The student who practises speaking every day improves the fastest.',
        'English is a global language which connects millions of learners.',
      ],
      commonMistake: 'Không lặp lại đại từ tân ngữ trong mệnh đề quan hệ (sai: the book which I read it -> đúng: the book which I read).',
    },
    listeningScript:
      'English is spoken by people who come from hundreds of cultural backgrounds. Whether you hear British, Australian, or Singaporean accents, active listening and clear pronunciation help everyone communicate smoothly.',
    listeningQ: {
      prompt: 'What helps speakers of different English accents communicate smoothly?',
      options: ['Active listening and clear pronunciation', 'Speaking as fast as possible', 'Avoiding new vocabulary', 'Using only written notes'],
      answer: 'Active listening and clear pronunciation',
      explanationVi: 'Bài nghe nhấn mạnh: "active listening and clear pronunciation help everyone communicate smoothly."',
    },
    speakingScenario: 'Chia sẻ bí quyết học tiếng Anh hiệu quả cho kỳ thi Tuyển sinh lớp 10.',
    roleplayRoles: ['Học sinh lớp 9', 'Giáo viên tiếng Anh'],
    speakingPrompt: {
      prompt: 'What is a study habit which helps you learn English most effectively?',
      hint: 'Use a defining relative clause with who/which.',
      modelAnswer: 'Recording my voice is a habit which helps me check pronunciation and speak more confidently before exams.',
      pattern: '... is a habit which helps me ...',
    },
    readingTitle: 'English: One Bridge, Many Voices',
    readingPassage:
      'Today, more people speak English as a second or foreign language than as a first language. Learners who read short stories, listen to podcasts, and use English in real conversations build natural confidence. Understanding different English varieties also prepares students for international classrooms and global careers.',
    readingQ: {
      prompt: 'According to the passage, who forms the larger group of English speakers today?',
      options: [
        'People who speak English as a second or foreign language',
        'Only residents of London',
        'Children under five years old',
        'People who never travel',
      ],
      answer: 'People who speak English as a second or foreign language',
      explanationVi: 'Câu mở đầu khẳng định số người dùng tiếng Anh như ngôn ngữ thứ hai/ngoại ngữ đông hơn người bản ngữ.',
    },
    writingPrompt: 'Write a 110-word paragraph sharing three effective ways to improve English speaking before Grade 10.',
    modelParagraph:
      'Improving English speaking requires consistent daily habits. First, I listen to short dialogues which model clear intonation and repeat them aloud. Second, I practise role-playing with classmates who encourage me to speak in full sentences. Finally, I keep a small notebook to review useful idioms before my Grade 10 entrance exam.',
    rewrite: {
      original: 'The dictionary is very helpful. My teacher recommended it yesterday.',
      cue: 'The dictionary which ...',
      answer: 'The dictionary which my teacher recommended yesterday is very helpful.',
      explanationVi: 'Kết hợp hai câu bằng đại từ quan hệ "which" và bỏ đại từ "it".',
    },
  },

  // ================= TIỂU HỌC – LỚP 1, 2, 3, 4, 5 =================
  {
    gradeNumber: 1,
    unitNumber: 1,
    title: 'In the School Playground',
    titleVi: 'Làm quen lớp học & Sân chơi Tiểu học',
    topic: 'School',
    cefrTarget: 'Pre-A1',
    sceneTheme: 'classroom',
    heroImage: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
    virtualWorldEnvId: 'vw-3',
    vocab: [
      ['book', '/bʊk/', 'quyển sách', 'This is my blue book.', 'book'],
      ['ball', '/bɔːl/', 'quả bóng', 'I have a red ball.', 'ball'],
      ['bike', '/baɪk/', 'xe đạp', 'Look! It is a yellow bike.', 'bike'],
      ['bag', '/bæɡ/', 'cặp sách', 'My school bag is on the desk.', 'bag'],
    ],
    pronunciation: {
      focus: 'Letter B – sound /b/',
      ruleVi: 'Khép nhẹ hai môi rồi bật hơi có rung cổ họng: /b/ – ball, book, bike, bag.',
      words: [
        ['ball', '/bɔːl/', 'b'],
        ['book', '/bʊk/', 'b'],
        ['bike', '/baɪk/', 'b'],
      ],
    },
    grammar: {
      title: 'Greeting & Introducing Objects (Hi, I’m ... / This is a ...)',
      formula: 'Hi, I’m [Name]. | This is a [book / ball / bag].',
      explanationVi: 'Mẫu câu ngắn gọn, vui nhộn giúp học sinh lớp 1 chào hỏi và chỉ đồ vật quen thuộc.',
      examples: ['Hi, I’m Minh!', 'This is my red ball.'],
      commonMistake: 'Nhớ thêm "a" trước danh từ số ít đếm được (This is a book).',
    },
    listeningScript: 'Hello! I am Bill. Look at my school bag. I have a blue book and a red ball!',
    listeningQ: {
      prompt: 'What colour is Bill’s book?',
      options: ['Blue', 'Green', 'Black', 'Purple'],
      answer: 'Blue',
      explanationVi: 'Bill nói rõ: "I have a blue book."',
    },
    speakingScenario: 'Chào cô giáo và giới thiệu 2 đồ dùng học tập trong cặp sách.',
    roleplayRoles: ['Cô giáo', 'Bé lớp 1'],
    speakingPrompt: {
      prompt: 'Say hello and point to your book or bag!',
      hint: 'Say: Hello! I’m ... This is my ...',
      modelAnswer: 'Hello! I’m Lan. This is my blue book!',
      pattern: 'Hello! I’m ... This is my ...',
    },
    readingTitle: 'My Happy Classroom',
    readingPassage: 'Hello! I am Ba. I am in Class 1A. I have a big bag, a blue book, and a red ball. I love my school!',
    readingQ: {
      prompt: 'Which class is Ba in?',
      options: ['Class 1A', 'Class 2B', 'Class 3C', 'Class 5A'],
      answer: 'Class 1A',
      explanationVi: 'Bài đọc ghi: "I am in Class 1A."',
    },
    writingPrompt: 'Trace and write two short sentences introducing yourself and one school object.',
    modelParagraph: 'Hello! I am Minh. This is my blue book.',
    rewrite: {
      original: 'is / This / my / book / .',
      cue: 'Sắp xếp thành câu đúng:',
      answer: 'This is my book.',
      explanationVi: 'Cấu trúc giới thiệu đồ vật: This is my + danh từ.',
    },
  },
  {
    gradeNumber: 2,
    unitNumber: 3,
    title: 'Breakfast in the Kitchen',
    titleVi: 'Bữa sáng ấm cúng cùng gia đình',
    topic: 'Food and drinks',
    cefrTarget: 'Pre-A1',
    sceneTheme: 'kitchen',
    heroImage: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast,
    virtualWorldEnvId: 'vw-5',
    vocab: [
      ['milk', '/mɪlk/', 'sữa', 'I like warm milk for breakfast.', 'milk'],
      ['bread', '/bred/', 'bánh mì', 'There is fresh bread on the table.', 'cake'],
      ['apple', '/ˈæpl/', 'quả táo', 'Mom gives me a sweet red apple.', 'apple'],
      ['juice', '/dʒuːs/', 'nước ép', 'My sister drinks orange juice.', 'cup'],
    ],
    pronunciation: {
      focus: 'Letter M & B – sounds /m/ and /b/',
      ruleVi: 'Khép môi đọc rõ âm /m/ (milk, mom) và bật môi âm /b/ (bread, breakfast).',
      words: [
        ['milk', '/mɪlk/', 'm'],
        ['mom', '/mɒm/', 'm'],
        ['bread', '/bred/', 'b'],
      ],
    },
    grammar: {
      title: 'Expressing Likes (I like ... / Do you like ...?)',
      formula: 'I like [milk / apples]. | Do you like [bread]? – Yes, I do.',
      explanationVi: 'Hỏi và trả lời về món ăn, đồ uống bé thích trong bữa sáng gia đình.',
      examples: ['I like milk and bread.', 'Do you like apples? – Yes, I do!'],
      commonMistake: 'Với trái cây nói chung ta dùng số nhiều: "I like apples."',
    },
    listeningScript: 'Good morning! Mom pours fresh milk for Tom, and Dad puts toast and red apples on the kitchen table. Tom says: I like milk and apples!',
    listeningQ: {
      prompt: 'What does Tom like for breakfast?',
      options: ['Milk and apples', 'Fish and soup', 'Pizza only', 'Tea and coffee'],
      answer: 'Milk and apples',
      explanationVi: 'Tom nói rõ: "I like milk and apples!"',
    },
    speakingScenario: 'Bé ngồi bàn ăn sáng cùng bố mẹ và nói món ăn yêu thích.',
    roleplayRoles: ['Mẹ', 'Bé lớp 2'],
    speakingPrompt: {
      prompt: 'What do you like for breakfast?',
      hint: 'Say: I like ... and ...',
      modelAnswer: 'I like bread and milk for breakfast!',
      pattern: 'I like ... and ... for breakfast.',
    },
    readingTitle: 'A Warm Family Breakfast',
    readingPassage: 'It is seven o’clock in the kitchen. Mom, Dad, Tom, and Mia sit around the table. They have bread, eggs, milk, and sweet apples.',
    readingQ: {
      prompt: 'Where is the family having breakfast?',
      options: ['In the kitchen', 'At the zoo', 'In the park', 'At the beach'],
      answer: 'In the kitchen',
      explanationVi: 'Câu đầu tiên nêu: "It is seven o’clock in the kitchen."',
    },
    writingPrompt: 'Write two simple sentences about your favourite breakfast food and drink.',
    modelParagraph: 'I like bread and eggs for breakfast. I like fresh milk too!',
    rewrite: {
      original: 'like / I / milk / and / apples / .',
      cue: 'Sắp xếp thành câu đúng:',
      answer: 'I like milk and apples.',
      explanationVi: 'Mẫu câu bày tỏ sở thích: I like + món ăn/đồ uống.',
    },
  },
  {
    gradeNumber: 3,
    unitNumber: 5,
    title: 'Sunny Park & My Hobbies',
    titleVi: 'Công viên nắng đẹp & Sở thích của em',
    topic: 'Hobbies',
    cefrTarget: 'Pre-A1+',
    sceneTheme: 'park',
    heroImage: GENERATED_ILLUSTRATIONS.primarySunnyPark,
    virtualWorldEnvId: 'vw-1',
    vocab: [
      ['riding a bike', '/ˈraɪdɪŋ ə baɪk/', 'đạp xe đạp', 'My hobby is riding a bike in the park.', 'bike'],
      ['playing football', '/ˈpleɪɪŋ ˈfʊtbɔːl/', 'chơi bóng đá', 'Boys and girls are playing football on the grass.', 'ball'],
      ['drawing', '/ˈdrɔːɪŋ/', 'vẽ tranh', 'I like drawing flowers and trees.', 'pencil'],
      ['singing', '/ˈsɪŋɪŋ/', 'ca hát', 'Mai likes singing English songs.', 'guitar'],
    ],
    pronunciation: {
      focus: 'Consonants /p/ and /r/',
      ruleVi: 'Bật hơi rõ âm /p/ (park, playing) và uốn nhẹ đầu lưỡi âm /r/ (riding, red).',
      words: [
        ['park', '/pɑːk/', 'p'],
        ['playing', '/ˈpleɪɪŋ/', 'p'],
        ['riding', '/ˈraɪdɪŋ/', 'r'],
      ],
    },
    grammar: {
      title: 'Asking about Hobbies (What’s your hobby?)',
      formula: 'What’s your hobby? – It’s [V-ing] / I like [V-ing].',
      explanationVi: 'Hỏi và trả lời về sở thích bằng động từ thêm đuôi -ing.',
      examples: ['What’s your hobby? – It’s riding a bike.', 'I like playing football in the sunny park.'],
      commonMistake: 'Sau "I like" hoặc "It’s" dùng dạng V-ing (riding, drawing).',
    },
    listeningScript: 'It is a sunny Sunday at the park! Lucy is riding her red bike on the stone path, and Minh is playing football with his friends on the green grass.',
    listeningQ: {
      prompt: 'What is Lucy doing in the park?',
      options: ['Riding her red bike', 'Reading in a library', 'Cooking dinner', 'Sleeping'],
      answer: 'Riding her red bike',
      explanationVi: 'Bài nghe nêu: "Lucy is riding her red bike on the stone path."',
    },
    speakingScenario: 'Hai bạn lớp 3 gặp nhau ở công viên và hỏi thăm sở thích cuối tuần.',
    roleplayRoles: ['Bạn Minh', 'Bạn Lucy'],
    speakingPrompt: {
      prompt: 'What’s your hobby at the weekend?',
      hint: 'Answer with I like + V-ing.',
      modelAnswer: 'My hobby is riding a bike in the park with my friends.',
      pattern: 'My hobby is + V-ing ...',
    },
    readingTitle: 'Fun Afternoon in Sunny Park',
    readingPassage: 'Every Sunday afternoon, children come to Sunny Park. Some ride bikes along the winding path, while others play with a bright red ball near the playground slide. Everyone smiles under the blue sky.',
    readingQ: {
      prompt: 'Where do children ride their bikes?',
      options: ['Along the winding path', 'Inside the classroom', 'On the kitchen table', 'In the museum'],
      answer: 'Along the winding path',
      explanationVi: 'Bài đọc ghi: "Some ride bikes along the winding path."',
    },
    writingPrompt: 'Write three short sentences about your hobby and where you do it.',
    modelParagraph: 'Hello! My name is Nam. My hobby is playing football. I play with my friends in the park every Sunday.',
    rewrite: {
      original: 'hobby / What / your / is / ?',
      cue: 'Sắp xếp thành câu hỏi đúng:',
      answer: 'What is your hobby?',
      explanationVi: 'Câu hỏi sở thích chuẩn lớp 3: What is your hobby?',
    },
  },
  {
    gradeNumber: 4,
    unitNumber: 2,
    title: 'Time and Daily Routines',
    titleVi: 'Thời gian & Hoạt động hằng ngày',
    topic: 'Daily routines',
    cefrTarget: 'A1-',
    sceneTheme: 'kitchen',
    heroImage: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast,
    virtualWorldEnvId: 'vw-8',
    vocab: [
      ['get up', '/ɡet ʌp/', 'thức dậy', 'I get up at six o’clock.', 'clock'],
      ['have breakfast', '/hæv ˈbrekfəst/', 'ăn sáng', 'I have breakfast at six thirty.', 'cake'],
      ['go to school', '/ɡəʊ tə skuːl/', 'đi học', 'We go to school at seven fifteen.', 'bag'],
      ['do homework', '/duː ˈhəʊmwɜːk/', 'làm bài tập về nhà', 'I do my homework in the evening.', 'book'],
    ],
    pronunciation: {
      focus: 'Sounds /t/ and /d/',
      ruleVi: 'Đặt đầu lưỡi chạm lợi trên, bật nhẹ âm vô thanh /t/ (time, get) và hữu thanh /d/ (day, do).',
      words: [
        ['time', '/taɪm/', 't'],
        ['get', '/ɡet/', 't'],
        ['daily', '/ˈdeɪli/', 'd'],
      ],
    },
    grammar: {
      title: 'Asking about Time & Daily Schedule',
      formula: 'What time do you [get up]? – I [get up] at [6:30].',
      explanationVi: 'Dùng giới từ "at" trước giờ cụ thể khi kể thời gian biểu mỗi ngày.',
      examples: ['What time do you go to school? – I go to school at 7:15.', 'I have breakfast at 6:30.'],
      commonMistake: 'Luôn dùng giới từ "at" trước giờ (at six thirty), không dùng "in".',
    },
    listeningScript: 'Hi, I’m Hoa. I get up at six fifteen, brush my teeth, and have breakfast with my parents at six forty-five. At seven fifteen, I walk to school with my best friend.',
    listeningQ: {
      prompt: 'What time does Hoa have breakfast?',
      options: ['At 6:45', 'At 6:15', 'At 7:15', 'At 8:00'],
      answer: 'At 6:45',
      explanationVi: 'Hoa nói: "have breakfast with my parents at six forty-five."',
    },
    speakingScenario: 'Phỏng vấn bạn cùng bàn về thời gian biểu buổi sáng.',
    roleplayRoles: ['Bạn hỏi', 'Bạn trả lời'],
    speakingPrompt: {
      prompt: 'What time do you get up and go to school?',
      hint: 'Use at + time.',
      modelAnswer: 'I get up at six thirty and I go to school at seven fifteen.',
      pattern: 'I get up at ... and I go to school at ...',
    },
    readingTitle: 'Khang’s Busy School Morning',
    readingPassage: 'Khang wakes up early every weekday. He gets up at 6:15, eats toast and eggs at 6:30, and checks his school bag. At 7:00, he rides his bike to school with a big smile.',
    readingQ: {
      prompt: 'How does Khang go to school?',
      options: ['He rides his bike.', 'He takes a plane.', 'He goes by boat.', 'He runs.'],
      answer: 'He rides his bike.',
      explanationVi: 'Câu cuối nêu: "he rides his bike to school."',
    },
    writingPrompt: 'Write four sentences about your daily routine from morning to evening.',
    modelParagraph: 'I get up at six thirty every morning. I have breakfast with my family at six forty-five. I go to school at seven fifteen and do my homework at seven thirty in the evening.',
    rewrite: {
      original: 'get / at / I / up / six thirty / .',
      cue: 'Sắp xếp thành câu đúng:',
      answer: 'I get up at six thirty.',
      explanationVi: 'Cấu trúc: S + cụm động từ + at + giờ.',
    },
  },
  {
    gradeNumber: 5,
    unitNumber: 1,
    title: 'All About Me & My House',
    titleVi: 'Giới thiệu bản thân & Ngôi nhà của em',
    topic: 'Home',
    cefrTarget: 'A1',
    sceneTheme: 'classroom',
    heroImage: GENERATED_ILLUSTRATIONS.primaryClassroomIndoor,
    virtualWorldEnvId: 'vw-2',
    vocab: [
      ['dolphin', '/ˈdɒlfɪn/', 'cá heo', 'My favourite animal is the dolphin.', 'dog'],
      ['sandwich', '/ˈsænwɪtʃ/', 'bánh mì kẹp', 'I like eating a fresh sandwich for lunch.', 'cake'],
      ['countryside', '/ˈkʌntrisaɪd/', 'vùng nông thôn', 'My grandparents live in the peaceful countryside.', 'tree'],
      ['table tennis', '/ˈteɪbl ˈtenɪs/', 'bóng bàn', 'I play table tennis after school.', 'ball'],
    ],
    pronunciation: {
      focus: 'Word stress in two-syllable nouns (1st syllable)',
      ruleVi: 'Đa số danh từ hai âm tiết lớp 5 nhấn vào âm tiết thứ nhất: DOL-phin, SAND-wich, COUN-try.',
      words: [
        ['dolphin', '/ˈdɒlfɪn/', 'DOL'],
        ['sandwich', '/ˈsænwɪtʃ/', 'SAND'],
        ['tennis', '/ˈtenɪs/', 'TEN'],
      ],
    },
    grammar: {
      title: 'Asking about Personal Information & Prepositions of Place',
      formula: 'Can you tell me about yourself? | Where is the ball? – It’s under / on / next to the table.',
      explanationVi: 'Giới thiệu bản thân mạch lạc và mô tả vị trí đồ vật trong nhà chính xác với in, on, under, next to.',
      examples: [
        'I’m in Class 5B and I live in the city.',
        'The red ball is under the wooden table.',
      ],
      commonMistake: 'Phân biệt kỹ "in" (bên trong), "on" (trên bề mặt), "under" (bên dưới).',
    },
    listeningScript: 'Hello everyone! My name is Linh and I am in Class 5A. I live in a cosy house with a small garden. My favourite colour is green, and my favourite sport is table tennis.',
    listeningQ: {
      prompt: 'What is Linh’s favourite sport?',
      options: ['Table tennis', 'Swimming', 'Basketball', 'Volleyball'],
      answer: 'Table tennis',
      explanationVi: 'Linh giới thiệu: "my favourite sport is table tennis."',
    },
    speakingScenario: 'Tự giới thiệu bản thân trong buổi giao lưu câu lạc bộ Tiếng Anh lớp 5.',
    roleplayRoles: ['MC câu lạc bộ', 'Học sinh lớp 5'],
    speakingPrompt: {
      prompt: 'Can you tell me about yourself, your class, and your favourite sport?',
      hint: 'Give 3 complete sentences.',
      modelAnswer: 'Hi! My name is Huy. I’m in Class 5A and I live in Da Nang. My favourite sport is table tennis.',
      pattern: 'My name is ... I’m in Class ... My favourite ... is ...',
    },
    readingTitle: 'Meet Minh from Class 5C',
    readingPassage: 'Minh is ten years old and lives in a bright house near a park. In his living room, there is a big bookshelf next to the window and a green carpet under the table. On weekends, Minh plays football with his neighbours.',
    readingQ: {
      prompt: 'Where is the big bookshelf in Minh’s living room?',
      options: ['Next to the window', 'Under the table', 'In the kitchen', 'Outside in the park'],
      answer: 'Next to the window',
      explanationVi: 'Bài đọc nêu rõ: "there is a big bookshelf next to the window."',
    },
    writingPrompt: 'Write a 60-word paragraph introducing yourself, your house, and your favourite activities.',
    modelParagraph: 'Hello! My name is An and I am in Class 5A. I live in a cosy house with my parents and little brother. My favourite food is chicken sandwich and my favourite sport is badminton. I love practising English with my friends!',
    rewrite: {
      original: 'under / The / ball / table / is / the / .',
      cue: 'Sắp xếp thành câu đúng:',
      answer: 'The ball is under the table.',
      explanationVi: 'Cấu trúc mô tả vị trí: The + đồ vật + is + giới từ + vị trí.',
    },
  },
];

export const K12_CURRICULUM_UNITS: CurriculumUnit[] = UNIT_SEEDS.map(buildUnit);

export function getUnitsByGrade(grade: K12GradeId): CurriculumUnit[] {
  return K12_CURRICULUM_UNITS.filter((u) => u.grade === grade);
}

export function getUnitsByStage(stage: CurriculumUnit['stage']): CurriculumUnit[] {
  return K12_CURRICULUM_UNITS.filter((u) => u.stage === stage);
}

export function getUnitById(id: string): CurriculumUnit | undefined {
  return K12_CURRICULUM_UNITS.find((u) => u.id === id);
}
