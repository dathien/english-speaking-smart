import type { CambridgePart, CambridgeSpeakingSet } from '../types';
import { GENERATED_ILLUSTRATIONS, LEVEL_META } from './assets';
import { CAMBRIDGE_30_TOPICS } from './cambridgeCurriculumData';

/**
 * Official-format Speaking Practice Sets for KET, PET, FCE, and CAE:
 * - A2 Key for Schools (KET): 2 official parts × 12 sets = 24 sets
 * - B1 Preliminary for Schools (PET): 4 official parts × 12 sets = 48 sets
 * - B2 First for Schools (FCE): 4 official parts × 12 sets = 48 sets
 * - C1 Advanced (CAE): 4 official parts × 12 sets = 48 sets
 * Total = 168 sets (+ 144 existing YLE Starters/Movers/Flyers sets = 312 total Speaking sets).
 */

const KET_PART1_TOPICS = [
  ['Personal Details & Hometown', 'Giới thiệu bản thân & Quê hương', 'Where do you live? What do you like about your neighbourhood?'],
  ['School Days & Subjects', 'Trường lớp & Môn học', 'What is your favourite school subject? Tell me something about your school.'],
  ['Free Time & Hobbies', 'Thời gian rảnh & Sở thích', 'What do you enjoy doing after school? Tell me about a hobby you started recently.'],
  ['Family & Home Life', 'Gia đình & Cuộc sống ở nhà', 'Who do you live with? Tell me something about the rooms in your house.'],
  ['Food, Meals & Cooking', 'Ẩm thực & Bữa ăn hằng ngày', 'What do you usually eat for breakfast? Tell me about a meal you enjoy with family.'],
  ['Sports & Staying Active', 'Thể thao & Vận động', 'Do you play any sports? Tell me about a sport you like watching or playing.'],
  ['Music, Films & Books', 'Âm nhạc, Phim ảnh & Sách', 'What kind of music do you listen to? Tell me about a film you enjoyed recently.'],
  ['Shopping & Clothes', 'Mua sắm & Trang phục', 'Do you like going shopping with friends? Tell me about your favourite clothes.'],
  ['Weekends & Holidays', 'Cuối tuần & Kỳ nghỉ', 'What do you usually do at weekends? Tell me about your last holiday.'],
  ['Animals & Nature', 'Động vật & Thiên nhiên', 'Do you have a pet or like animals? Tell me about a park or natural place you like.'],
  ['Technology & Study Apps', 'Công nghệ & Ứng dụng học tập', 'How do you use a computer or phone for schoolwork? Tell me about an app you use.'],
  ['Friends & Celebrations', 'Bạn bè & Dịp lễ hội', 'Tell me about your best friend. How do you celebrate birthdays with friends?'],
] as const;

const KET_PART2_DISCUSSIONS = [
  ['Weekend Activities with Friends', 'Hoạt động cuối tuần cùng bạn bè', ['Going to the cinema', 'Cycling in the park', 'Playing board games', 'Visiting a museum', 'Baking cakes at home']],
  ['After-School Clubs', 'Câu lạc bộ sau giờ học', ['Art & drawing club', 'Football team', 'Robotics club', 'School choir', 'Cooking club']],
  ['Places for a School Trip', 'Địa điểm dã ngoại của lớp', ['Science museum', 'City zoo', 'Beach clean-up', 'Historic castle', 'Botanical garden']],
  ['Ways to Travel on Holiday', 'Phương tiện đi du lịch', ['By train', 'By bicycle', 'By plane', 'By coach', 'By boat']],
  ['Learning English Outside Class', 'Học tiếng Anh ngoài lớp học', ['Watching cartoons', 'Reading comics', 'Speaking with friends', 'Using word games', 'Listening to songs']],
  ['Healthy Habits for Students', 'Thói quen lành mạnh cho học sinh', ['Swimming twice a week', 'Eating fresh fruit', 'Sleeping early', 'Walking to school', 'Drinking water']],
  ['Birthday Gift Ideas', 'Gợi ý quà sinh nhật cho bạn', ['A storybook', 'Headphones', 'A sports ball', 'A sketchbook', 'A potted plant']],
  ['Places to Eat Out', 'Địa điểm ăn uống cùng gia đình', ['Noodle restaurant', 'Picnic in the park', 'Pizza café', 'Bakery', 'Street food market']],
  ['Jobs in Our Town', 'Các nghề nghiệp trong thành phố', ['Doctor', 'Teacher', 'Chef', 'Firefighter', 'Tour guide']],
  ['Summer Holiday Plans', 'Kế hoạch kỳ nghỉ hè', ['Mountain camping', 'Visiting grandparents', 'Learning to swim', 'Reading challenge', 'Joining a music camp']],
  ['Keeping Our School Green', 'Giữ gìn trường học xanh sạch', ['Planting flowers', 'Recycling paper', 'Saving electricity', 'Bringing reusable bottles', 'Cleaning the yard']],
  ['Favourite Seasons & Weather', 'Mùa và thời tiết yêu thích', ['Sunny beach days', 'Cool autumn walks', 'Spring flower gardens', 'Rainy indoor reading', 'Windy kite flying']],
] as const;

const PET_THEMES_12 = [
  { topic: 'Family and Friends', vi: 'Gia đình & Tình bạn', img: GENERATED_ILLUSTRATIONS.myFamilyLivingRoom, opts: ['Cook dinner together', 'Go cycling', 'Watch a film', 'Play board games', 'Visit grandparents'] },
  { topic: 'School and Education', vi: 'Trường học & Học nhóm', img: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom, opts: ['Study in library', 'Join study group', 'Use flashcards', 'Watch video lessons', 'Ask the teacher'] },
  { topic: 'Sports and Hobbies', vi: 'Thể thao & Sở thích', img: GENERATED_ILLUSTRATIONS.primarySunnyPark, opts: ['Badminton club', 'Photography walk', 'Guitar lessons', 'Swimming', 'Chess club'] },
  { topic: 'Travel and Holidays', vi: 'Du lịch & Kỳ nghỉ', img: GENERATED_ILLUSTRATIONS.airportTerminal, opts: ['Coastal beach', 'Mountain camping', 'City sightseeing', 'Farm stay', 'Cultural village'] },
  { topic: 'Food and Drinks', vi: 'Ẩm thực & Dinh dưỡng', img: GENERATED_ILLUSTRATIONS.primaryKitchenBreakfast, opts: ['Homemade sandwiches', 'Fruit salad bar', 'Hot noodle soup', 'Healthy smoothies', 'Baked snacks'] },
  { topic: 'Places in Town', vi: 'Địa điểm trong thành phố', img: GENERATED_ILLUSTRATIONS.thcsNeighbourhood, opts: ['Public library', 'Youth sports hall', 'Bookshop café', 'City park', 'Community cinema'] },
  { topic: 'Environment', vi: 'Bảo vệ Môi trường', img: GENERATED_ILLUSTRATIONS.flyersStory, opts: ['School recycling bins', 'Tree-planting day', 'Bike-to-school week', 'Zero-plastic canteen', 'Poster campaign'] },
  { topic: 'Technology', vi: 'Công nghệ & Học trực tuyến', img: GENERATED_ILLUSTRATIONS.thptFutureCity, opts: ['Tablet e-books', 'Language app', 'Online quiz', 'Audio podcasts', 'Digital whiteboard'] },
  { topic: 'Culture and Heritage', vi: 'Văn hóa & Bảo tàng', img: GENERATED_ILLUSTRATIONS.flyersMuseum, opts: ['History museum', 'Folk music show', 'Pottery workshop', 'Heritage walk', 'Photo exhibition'] },
  { topic: 'Shopping', vi: 'Mua sắm thông minh', img: GENERATED_ILLUSTRATIONS.thcsNeighbourhood, opts: ['Local market', 'Bookstore', 'Second-hand shop', 'Online store', 'Craft fair'] },
  { topic: 'Health and Well-being', vi: 'Sức khỏe & Cân bằng', img: GENERATED_ILLUSTRATIONS.primarySunnyPark, opts: ['Morning jog', 'Stretching break', 'Screen-free hour', 'Healthy lunch', 'Talking with friends'] },
  { topic: 'Festivals and Celebrations', vi: 'Lễ hội & Sự kiện trường', img: GENERATED_ILLUSTRATIONS.flyersMuseum, opts: ['Lantern parade', 'Talent concert', 'Food stalls', 'Drama play', 'Art display'] },
];

const FCE_THEMES_12 = [
  { topic: 'Education & Study Methods', vi: 'Phương pháp học tập hiệu quả', img: GENERATED_ILLUSTRATIONS.thptHeroClassroom, opts: ['Peer tutoring', 'Interactive simulations', 'Independent research', 'Field excursions', 'Project assessments'] },
  { topic: 'Future Careers & Internships', vi: 'Định hướng nghề nghiệp tương lai', img: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom, opts: ['Summer internship', 'Career mentorship', 'Coding bootcamp', 'Volunteering', 'Language certificates'] },
  { topic: 'Sustainable Living', vi: 'Lối sống bền vững', img: GENERATED_ILLUSTRATIONS.thptFutureCity, opts: ['Public transit pass', 'Repair cafés', 'Plant-based meals', 'Solar rooftops', 'Zero-waste packaging'] },
  { topic: 'Media and Entertainment', vi: 'Truyền thông & Giải trí hiện đại', img: GENERATED_ILLUSTRATIONS.petFceSpeakingRoom, opts: ['Documentaries', 'Live theatre', 'Educational podcasts', 'Digital journalism', 'Short films'] },
  { topic: 'Travel & Responsible Tourism', vi: 'Du lịch có trách nhiệm', img: GENERATED_ILLUSTRATIONS.airportTerminal, opts: ['Rail travel', 'Local homestays', 'Eco-guides', 'Off-season trips', 'Heritage conservation'] },
  { topic: 'Health & Digital Balance', vi: 'Cân bằng sức khỏe thời đại số', img: GENERATED_ILLUSTRATIONS.primarySunnyPark, opts: ['Digital detox weekends', 'Team sports', 'Mindful breaks', 'Regular sleep', 'Outdoor clubs'] },
  { topic: 'Urban Design & Community', vi: 'Thiết kế đô thị & Cộng đồng', img: GENERATED_ILLUSTRATIONS.thcsNeighbourhood, opts: ['Pedestrian streets', 'Green pocket parks', 'Public libraries', 'Cycle highways', 'Youth hubs'] },
  { topic: 'Science and Discovery', vi: 'Khoa học & Khám phá', img: GENERATED_ILLUSTRATIONS.thptFutureCity, opts: ['Clean water tech', 'Space telescopes', 'Renewable batteries', 'Marine biology', 'Robotics labs'] },
  { topic: 'Culture and Heritage', vi: 'Bảo tồn di sản văn hóa', img: GENERATED_ILLUSTRATIONS.flyersMuseum, opts: ['Virtual museum tours', 'Youth craft workshops', 'Oral history recordings', 'Heritage festivals', 'Architecture restoration'] },
  { topic: 'Social Relationships', vi: 'Kết nối xã hội & Thiện nguyện', img: GENERATED_ILLUSTRATIONS.myFamilyLivingRoom, opts: ['Intergenerational clubs', 'Community tutoring', 'Neighbourhood gardens', 'Charity runs', 'Cultural exchange'] },
  { topic: 'Artificial Intelligence', vi: 'Trí tuệ nhân tạo trong học tập', img: GENERATED_ILLUSTRATIONS.thptFutureCity, opts: ['Adaptive exercises', 'Automated translation', 'Data privacy rules', 'Creative collaboration', 'Critical fact-checking'] },
  { topic: 'Consumer Habits', vi: 'Thói quen tiêu dùng hiện đại', img: GENERATED_ILLUSTRATIONS.thcsNeighbourhood, opts: ['Second-hand fashion', 'Local artisans', 'Product durability', 'Transparent labels', 'Shared libraries'] },
];

const CAE_THEMES_12 = [
  { topic: 'Artificial Intelligence & Governance', vi: 'Quản trị AI & Đạo đức công nghệ', img: GENERATED_ILLUSTRATIONS.caeAcademicDebate, opts: ['Algorithmic auditing', 'Public education', 'Data privacy legislation', 'Human oversight', 'Workplace reskilling'] },
  { topic: 'Global Issues & Multilateralism', vi: 'Hợp tác đa phương & Thách thức toàn cầu', img: GENERATED_ILLUSTRATIONS.caeAcademicDebate, opts: ['Climate finance', 'Cross-border science', 'Educational equity', 'Disaster coordination', 'Clean tech transfer'] },
  { topic: 'Cities of the Future', vi: 'Đô thị tương lai & Hạ tầng xanh', img: GENERATED_ILLUSTRATIONS.thptFutureCity, opts: ['Autonomous transit', 'Net-zero housing', 'Urban biodiversity', 'Walkable districts', 'Smart energy grids'] },
  { topic: 'Higher Education & Lifelong Learning', vi: 'Giáo dục đại học & Học tập suốt đời', img: GENERATED_ILLUSTRATIONS.thptHeroClassroom, opts: ['Interdisciplinary degrees', 'Micro-credentials', 'Apprenticeships', 'Open research', 'Critical inquiry'] },
  { topic: 'Media Literacy & Public Discourse', vi: 'Năng lực truyền thông & Tranh luận xã hội', img: GENERATED_ILLUSTRATIONS.caeAcademicDebate, opts: ['Independent fact-checking', 'Civic journalism', 'Algorithm transparency', 'School media labs', 'Long-form reporting'] },
  { topic: 'Sustainable Living & Circular Economy', vi: 'Kinh tế tuần hoàn & Tiêu dùng bền vững', img: GENERATED_ILLUSTRATIONS.flyersStory, opts: ['Right-to-repair laws', 'Biodegradable materials', 'Carbon labelling', 'Shared mobility', 'Regenerative farming'] },
  { topic: 'Cultural Heritage in a Globalized World', vi: 'Di sản văn hóa trong kỷ nguyên toàn cầu', img: GENERATED_ILLUSTRATIONS.flyersMuseum, opts: ['Language preservation', 'Digital curation', 'Community museums', 'Ethical tourism', 'Living traditions'] },
  { topic: 'Future of Work & Leadership', vi: 'Tương lai việc làm & Lãnh đạo hiện đại', img: GENERATED_ILLUSTRATIONS.thptHeroClassroom, opts: ['Hybrid collaboration', 'Mentorship cultures', 'Portfolio careers', 'Psychological safety', 'Continuous upskilling'] },
  { topic: 'Public Health & Well-being Policy', vi: 'Chính sách sức khỏe cộng đồng', img: GENERATED_ILLUSTRATIONS.primarySunnyPark, opts: ['Preventive screening', 'Mental health access', 'Active urban design', 'Nutrition transparency', 'Work-life boundaries'] },
  { topic: 'International Travel & Ecotourism', vi: 'Du lịch sinh thái & Tác động khí hậu', img: GENERATED_ILLUSTRATIONS.airportTerminal, opts: ['High-speed rail', 'Visitor quotas', 'Community-owned lodges', 'Conservation levies', 'Slow travel'] },
  { topic: 'Scientific Innovation & Ethics', vi: 'Đổi mới khoa học & Trách nhiệm xã hội', img: GENERATED_ILLUSTRATIONS.thptFutureCity, opts: ['Open-access data', 'Peer review rigour', 'Public engagement', 'Biosafety standards', 'Long-term funding'] },
  { topic: 'Intergenerational Social Cohesion', vi: 'Gắn kết liên thế hệ trong xã hội hiện đại', img: GENERATED_ILLUSTRATIONS.myFamilyLivingRoom, opts: ['Shared community spaces', 'Digital mentoring', 'Accessible housing', 'Civic volunteering', 'Lifelong cultural hubs'] },
];

function buildAllSpeakingSets(): CambridgeSpeakingSet[] {
  const sets: CambridgeSpeakingSet[] = [];

  // 1. A2 Key for Schools (KET) — Official 2 Parts × 12 Sets = 24 Sets
  KET_PART1_TOPICS.forEach(([title, titleVi, qPrompt], idx) => {
    const n = String(idx + 1).padStart(2, '0');
    sets.push({
      id: `ket-p1-${n}`,
      programId: 'cambridge-english',
      code: `KET-SP-P1-${n}`,
      cambridgeLevel: 'ket',
      cefrLevel: 'A2',
      part: 1,
      partName: LEVEL_META.ket.parts[1].title,
      partNameVi: LEVEL_META.ket.parts[1].titleVi,
      durationMinutes: 4,
      topicEn: title,
      topicVi: titleVi,
      title: `Part 1 Set ${n}: ${title}`,
      titleVi: `Phần 1 Bộ ${n}: ${titleVi}`,
      materialCategory: 'original-practice',
      heroImage: CAMBRIDGE_30_TOPICS[idx % CAMBRIDGE_30_TOPICS.length].heroImage,
      examinerScript: `Good morning. Let's talk about ${title.toLowerCase()}. ${qPrompt} Please tell me something more about it.`,
      candidatePrompt: `Trả lời tự nhiên bằng câu hoàn chỉnh, sau đó mở rộng thêm 2–3 câu cho câu hỏi "Tell me something about...".`,
      questions: [
        {
          id: `ket-p1-${n}-q1`,
          prompt: qPrompt,
          vietnameseHint: 'Trả lời trực tiếp và thêm lý do (because / and / usually).',
          modelAnswer: `I really enjoy ${title.toLowerCase()}. Usually I spend time on it at weekends because it helps me relax and learn new things with my friends.`,
          pattern: 'Usually I ... because ...',
        },
        {
          id: `ket-p1-${n}-q2`,
          prompt: `Tell me something about a recent experience connected with ${title.toLowerCase()}.`,
          vietnameseHint: 'Kể 2–3 câu dùng thì quá khứ đơn.',
          modelAnswer: `Last weekend, I had a great time with my family and classmates. Everything was well organized and I felt really happy.`,
          pattern: 'Last weekend, I ... It was ...',
        },
      ],
      usefulLanguage: ['Usually I...', 'What I enjoy most is...', 'Last weekend I...', 'Because it is...'],
      assessmentCriteria: ['Grammar & Vocabulary (A2)', 'Pronunciation', 'Interactive Communication'],
    });
  });

  KET_PART2_DISCUSSIONS.forEach(([title, titleVi, prompts], idx) => {
    const n = String(idx + 1).padStart(2, '0');
    sets.push({
      id: `ket-p2-${n}`,
      programId: 'cambridge-english',
      code: `KET-SP-P2-${n}`,
      cambridgeLevel: 'ket',
      cefrLevel: 'A2',
      part: 2,
      partName: LEVEL_META.ket.parts[2].title,
      partNameVi: LEVEL_META.ket.parts[2].titleVi,
      durationMinutes: 5,
      topicEn: title,
      topicVi: titleVi,
      title: `Part 2 Set ${n}: ${title}`,
      titleVi: `Phần 2 Bộ ${n}: ${titleVi}`,
      materialCategory: 'original-practice',
      heroImage: CAMBRIDGE_30_TOPICS[(idx + 5) % CAMBRIDGE_30_TOPICS.length].heroImage,
      examinerScript: `Now, in this part of the test you are going to talk together. Here are five ideas for ${title.toLowerCase()}. Do you like these different ideas? Say why or why not.`,
      candidatePrompt: `Thảo luận theo cặp 5 gợi ý bên dưới, hỏi ý kiến bạn thi ("What do you think?") và trả lời câu hỏi mở rộng của giám khảo.`,
      discussionPoints: [...prompts],
      questions: [
        {
          id: `ket-p2-${n}-q1`,
          prompt: `Which of these ideas for ${title.toLowerCase()} do you like best, and why?`,
          vietnameseHint: 'Nêu lựa chọn yêu thích + 1–2 lý do ngắn gọn.',
          modelAnswer: `I like ${prompts[0].toLowerCase()} best because it is fun and easy to do with classmates. What about you?`,
          pattern: 'I like ... best because ... What about you?',
        },
        {
          id: `ket-p2-${n}-q2`,
          prompt: `Do you prefer doing this alone or with a group of friends?`,
          vietnameseHint: 'So sánh nhẹ giữa làm một mình và làm cùng nhóm.',
          modelAnswer: `I prefer doing it with friends because we can share ideas and help each other.`,
          pattern: 'I prefer ... because ...',
        },
      ],
      usefulLanguage: ['Do you like...?', 'What about you?', 'I agree with you because...', 'That’s a good idea, though I prefer...'],
      assessmentCriteria: ['Grammar & Vocabulary (A2)', 'Pronunciation', 'Interactive Communication'],
    });
  });

  // 2. B1 Preliminary for Schools (PET) — 4 Parts × 12 Sets = 48 Sets
  ([1, 2, 3, 4] as CambridgePart[]).forEach((part) => {
    PET_THEMES_12.forEach((item, idx) => {
      const n = String(idx + 1).padStart(2, '0');
      const partMeta = LEVEL_META.pet.parts[part];
      sets.push({
        id: `pet-p${part}-${n}`,
        programId: 'cambridge-english',
        code: `PET-SP-P${part}-${n}`,
        cambridgeLevel: 'pet',
        cefrLevel: 'B1',
        part,
        partName: partMeta.title,
        partNameVi: partMeta.titleVi,
        durationMinutes: part === 2 ? 3 : 4,
        topicEn: item.topic,
        topicVi: item.vi,
        title: `Part ${part} Set ${n}: ${item.topic}`,
        titleVi: `Phần ${part} Bộ ${n}: ${item.vi}`,
        materialCategory: 'original-practice',
        heroImage: item.img,
        examinerScript:
          part === 1
            ? `Let's talk about ${item.topic.toLowerCase()}. How important is this in your weekly routine?`
            : part === 2
              ? `Here is your photograph about ${item.topic.toLowerCase()}. Please tell us what you can see in the photograph for about one minute.`
              : part === 3
                ? `A school club is planning an event about ${item.topic.toLowerCase()}. Talk together about the different options and decide which would be best.`
                : `Now let's discuss ${item.topic.toLowerCase()} more generally. Why do you think young people's habits are changing?`,
        candidatePrompt: partMeta.summary,
        discussionPoints: part === 3 ? item.opts : undefined,
        questions: [
          {
            id: `pet-p${part}-${n}-q1`,
            prompt:
              part === 2
                ? `Describe the people, setting, actions, and mood in the ${item.topic.toLowerCase()} scene.`
                : part === 3
                  ? `Discuss the advantages and drawbacks of ${item.opts[0]} versus ${item.opts[1]}.`
                  : `How has your interest in ${item.topic.toLowerCase()} changed over the past two years?`,
            vietnameseHint: 'Dùng thì linh hoạt và từ nối B1 (In the foreground, Moreover, On the other hand).',
            modelAnswer:
              part === 2
                ? `In this photograph, we can see people actively engaged in ${item.topic.toLowerCase()}. In the foreground they appear focused and relaxed, while the bright setting creates a welcoming atmosphere.`
                : `In my opinion, ${item.opts[0].toLowerCase()} is practical and engaging for teenagers, although ${item.opts[1].toLowerCase()} could appeal to students who prefer quieter activities.`,
            pattern: part === 2 ? 'In the foreground... / They seem to be...' : 'In my opinion... / Although...',
          },
        ],
        usefulLanguage:
          part === 2
            ? ['In the foreground/background...', 'They look as if they are...', 'It seems to be a bright...', 'What catches my eye is...']
            : ['Shall we start with...?', 'That’s a great point, however...', 'Would you agree that...?', 'So, shall we decide on...?'],
        assessmentCriteria: ['Grammar & Vocabulary (B1)', 'Discourse Management', 'Pronunciation', 'Interactive Communication'],
      });
    });
  });

  // 3. B2 First for Schools (FCE) — 4 Parts × 12 Sets = 48 Sets
  ([1, 2, 3, 4] as CambridgePart[]).forEach((part) => {
    FCE_THEMES_12.forEach((item, idx) => {
      const n = String(idx + 1).padStart(2, '0');
      const partMeta = LEVEL_META.fce.parts[part];
      sets.push({
        id: `fce-p${part}-${n}`,
        programId: 'cambridge-english',
        code: `FCE-SP-P${part}-${n}`,
        cambridgeLevel: 'fce',
        cefrLevel: 'B2',
        part,
        partName: partMeta.title,
        partNameVi: partMeta.titleVi,
        durationMinutes: part === 4 ? 4 : 3,
        topicEn: item.topic,
        topicVi: item.vi,
        title: `Part ${part} Set ${n}: ${item.topic}`,
        titleVi: `Phần ${part} Bộ ${n}: ${item.vi}`,
        materialCategory: 'original-practice',
        heroImage: item.img,
        examinerScript:
          part === 1
            ? `Tell me about your views on ${item.topic.toLowerCase()}. How much does it affect your generation?`
            : part === 2
              ? `Compare two contrasting situations connected with ${item.topic.toLowerCase()}, and say what the benefits of each might be (1 minute).`
              : part === 3
                ? `Here are five factors influencing ${item.topic.toLowerCase()}. Talk together for 2 minutes about how effective each factor is, then take 1 minute to select the most impactful one.`
                : `To what extent should schools take responsibility for preparing teenagers for ${item.topic.toLowerCase()}?`,
        candidatePrompt: partMeta.summary,
        discussionPoints: part === 3 ? item.opts : undefined,
        questions: [
          {
            id: `fce-p${part}-${n}-q1`,
            prompt:
              part === 2
                ? `Compare two environments related to ${item.topic.toLowerCase()} and speculate why participants chose them.`
                : part === 3
                  ? `Evaluate how effective ${item.opts.slice(0, 3).join(', ')} are, then negotiate the top priority.`
                  : `Do you think young people today face greater challenges in ${item.topic.toLowerCase()} than previous generations?`,
            vietnameseHint: 'Sử dụng cấu trúc so sánh, suy đoán (must have / might be) và lập luận phản biện bậc B2.',
            modelAnswer: `While both situations relate closely to ${item.topic.toLowerCase()}, they differ markedly in pace and collaboration. The first setting might appeal to learners seeking structured guidance, whereas the second fosters independent problem-solving.`,
            pattern: 'While both... / Whereas... / It could be argued that...',
          },
        ],
        usefulLanguage: ['Whereas the first shows...', 'It might be that...', 'Moving on to the next point...', 'If we have to narrow it down...'],
        assessmentCriteria: ['Grammar & Vocabulary (B2)', 'Discourse Management', 'Pronunciation', 'Interactive Communication'],
      });
    });
  });

  // 4. C1 Advanced (CAE) — 4 Parts × 12 Sets = 48 Sets
  ([1, 2, 3, 4] as CambridgePart[]).forEach((part) => {
    CAE_THEMES_12.forEach((item, idx) => {
      const n = String(idx + 1).padStart(2, '0');
      const partMeta = LEVEL_META.cae.parts[part];
      sets.push({
        id: `cae-p${part}-${n}`,
        programId: 'cambridge-english',
        code: `CAE-SP-P${part}-${n}`,
        cambridgeLevel: 'cae',
        cefrLevel: 'C1',
        part,
        partName: partMeta.title,
        partNameVi: partMeta.titleVi,
        durationMinutes: part === 4 ? 5 : 4,
        topicEn: item.topic,
        topicVi: item.vi,
        title: `Part ${part} Set ${n}: ${item.topic}`,
        titleVi: `Phần ${part} Bộ ${n}: ${item.vi}`,
        materialCategory: 'original-practice',
        heroImage: item.img,
        examinerScript:
          part === 1
            ? `In your view, what aspect of ${item.topic.toLowerCase()} deserves greater public scrutiny today?`
            : part === 2
              ? `Look at three scenarios relating to ${item.topic.toLowerCase()}. Choose TWO of them, compare the underlying challenges, and assess how enduring their impact might be.`
              : part === 3
                ? `Discuss how pivotal these five elements are in shaping ${item.topic.toLowerCase()} (2 minutes), and then decide which single element carries the greatest long-term leverage (1 minute).`
                : `Some commentators contend that policy lags fatally behind reality in ${item.topic.toLowerCase()}. How far would you endorse that claim?`,
        candidatePrompt: partMeta.summary,
        discussionPoints: part === 3 ? item.opts : undefined,
        questions: [
          {
            id: `cae-p${part}-${n}-q1`,
            prompt:
              part === 2
                ? `Compare two contrasting contexts in ${item.topic.toLowerCase()} and evaluate their wider societal consequences.`
                : part === 3
                  ? `Weigh the relative merits of ${item.opts.join(' · ')} and reach a reasoned consensus.`
                  : `To what extent can individual initiative compensate for institutional inertia in ${item.topic.toLowerCase()}?`,
            vietnameseHint: 'Thể hiện năng lực diễn đạt tinh tế C1: hedging, concession, precise collocations, coherent synthesis.',
            modelAnswer: `Focusing on these two contrasting contexts, what strikes me immediately is the tension between short-term convenience and long-term sustainability. While the former clearly accelerates adoption, the latter is far more likely to yield resilient outcomes provided transparent accountability is maintained.`,
            pattern: 'What strikes me immediately is... / Provided that... / On balance, it seems plausible that...',
          },
        ],
        usefulLanguage: ['What strikes me most is...', 'To put that in perspective...', 'I see where you’re coming from, yet...', 'All things considered, the decisive factor is...'],
        assessmentCriteria: ['Grammatical Resource (C1)', 'Lexical Resource (C1)', 'Discourse Management', 'Pronunciation', 'Interactive Communication'],
      });
    });
  });

  return sets;
}

export const CAMBRIDGE_SPEAKING_SETS: CambridgeSpeakingSet[] = buildAllSpeakingSets();

export function getSpeakingSetsByLevel(level: 'ket' | 'pet' | 'fce' | 'cae'): CambridgeSpeakingSet[] {
  return CAMBRIDGE_SPEAKING_SETS.filter((s) => s.cambridgeLevel === level);
}
