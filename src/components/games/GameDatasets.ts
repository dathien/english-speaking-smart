import type { CambridgeLevel } from '../../types';

export interface GameMetadata {
  id: number;
  slug: string;
  nameEn: string;
  nameVi: string;
  category: 'vocabulary' | 'speaking' | 'story' | 'classroom';
  rules: string;
  teacherGuide: string;
  supportsTeams: boolean;
}

export const GAMES_CATALOG: GameMetadata[] = [
  { id: 1, slug: 'picture-matching', nameEn: 'Picture Matching', nameVi: 'Ghép từ với tranh', category: 'vocabulary', rules: 'Chọn 1 từ tiếng Anh và bấm vào hình minh họa khớp nghĩa để ghi điểm.', teacherGuide: 'Cho học sinh đọc to từ và đặt 1 câu ngắn sau mỗi cặp ghép đúng.', supportsTeams: true },
  { id: 2, slug: 'story-ordering', nameEn: 'Story Ordering', nameVi: 'Sắp xếp câu chuyện', category: 'story', rules: 'Đổi vị trí các tranh bị xáo trộn về đúng trình tự thời gian rồi kể lại câu chuyện.', teacherGuide: 'Nhắc học sinh dùng từ nối First, Then, Next, Finally khi kiểm tra.', supportsTeams: true },
  { id: 3, slug: 'spot-the-difference', nameEn: 'Spot the Difference', nameVi: 'Tìm điểm khác biệt', category: 'speaking', rules: 'Quan sát hai tranh A và B, bấm khoanh 5 điểm khác biệt và nói câu so sánh.', teacherGuide: 'Yêu cầu học sinh dùng mẫu "In picture A..., but in picture B..." trước khi tính điểm.', supportsTeams: true },
  { id: 4, slug: 'odd-one-out', nameEn: 'Odd One Out', nameVi: 'Tìm hình khác nhóm', category: 'speaking', rules: 'Chọn 1 trong 4 hình khác nhóm và giải thích lý do hợp lý bằng tiếng Anh.', teacherGuide: 'Chấp nhận nhiều lý do logic khác nhau, miễn học sinh dùng "because...".', supportsTeams: true },
  { id: 5, slug: 'memory-game', nameEn: 'Memory Game', nameVi: 'Lật thẻ ghi nhớ', category: 'vocabulary', rules: 'Lật từng cặp thẻ để ghép đúng Hình minh họa với Từ vựng tiếng Anh tương ứng.', teacherGuide: 'Mỗi lượt lật sai, cả lớp đồng thanh đọc tên hình để tăng khả năng ghi nhớ.', supportsTeams: true },
  { id: 6, slug: 'mystery-picture', nameEn: 'Mystery Picture', nameVi: 'Đoán hình bí mật', category: 'speaking', rules: 'Mở từng ô số để hé lộ một phần bức tranh bí mật; đoán đúng càng sớm càng được nhiều sao!', teacherGuide: 'Mời từng nhóm chọn số ô và trả lời bằng câu đầy đủ "I think it is a...".', supportsTeams: true },
  { id: 7, slug: 'speaking-challenge', nameEn: 'Speaking Challenge', nameVi: 'Thử thách luyện nói', category: 'speaking', rules: 'Bốc thẻ chủ đề, nói liên tục trong 15–30 giây và ghi âm để giáo viên xác nhận sao.', teacherGuide: 'Dùng đồng hồ đếm ngược, khích lệ học sinh nói trọn câu không ngừng.', supportsTeams: true },
  { id: 8, slug: 'role-play', nameEn: 'Role Play', nameVi: 'Đóng vai giao tiếp', category: 'speaking', rules: 'Hai học sinh chọn vai A và B, thực hiện hội thoại theo tình huống gợi ý thực tế.', teacherGuide: 'Cho cặp học sinh đổi vai sau lượt đầu và khuyến khích thêm cử chỉ tự nhiên.', supportsTeams: true },
  { id: 9, slug: 'listen-and-speak', nameEn: 'Listen and Speak', nameVi: 'Nghe và nói', category: 'speaking', rules: 'Nghe câu tiếng Anh mẫu ở tốc độ 0.75x / 1x / 1.25x, nhắc lại hoặc trả lời rồi mở lời thoại kiểm tra.', teacherGuide: 'Tắt lời thoại trong lần nghe đầu tiên để luyện phản xạ nghe-nói thật.', supportsTeams: false },
  { id: 10, slug: 'quick-answer', nameEn: 'Quick Answer', nameVi: 'Trả lời nhanh', category: 'classroom', rules: 'Trả lời nhanh các câu hỏi Speaking ngắn trước khi hết 10 giây; đội nào nhanh và đúng sẽ được cộng điểm.', teacherGuide: 'Giáo viên bấm nút xác nhận điểm cho Đội A hoặc Đội B sau khi nghe học sinh trả lời.', supportsTeams: true },
  { id: 11, slug: 'lucky-box', nameEn: 'Lucky Box', nameVi: 'Hộp quà may mắn', category: 'classroom', rules: 'Chọn 1 hộp quà bí mật chứa câu hỏi Speaking, thưởng sao bất ngờ hoặc thử thách vui.', teacherGuide: 'Tạo không khí hào hứng cuối giờ; giáo viên xác nhận sao sau khi học sinh hoàn thành yêu cầu.', supportsTeams: true },
  { id: 12, slug: 'exit-ticket', nameEn: 'Exit Ticket', nameVi: 'Thẻ đánh giá cuối tiết', category: 'classroom', rules: 'Gọi học sinh không lặp lượt, lật thẻ màu sắc và nhận sao sau khi hoàn thành câu hỏi.', teacherGuide: 'Dùng để tổng kết 5–8 phút cuối tiết và lưu kết quả theo buổi học.', supportsTeams: false },
  { id: 13, slug: 'spin-the-wheel', nameEn: 'Spin the Wheel', nameVi: 'Vòng quay câu hỏi', category: 'classroom', rules: 'Quay vòng quay đầy màu sắc để chọn ngẫu nhiên câu hỏi hoặc thử thách Speaking.', teacherGuide: 'Mời học sinh lên chạm nút Quay trên bảng tương tác hoặc giáo viên bấm từ điện thoại.', supportsTeams: true },
  { id: 14, slug: 'word-bingo', nameEn: 'Word Bingo', nameVi: 'Bingo từ vựng', category: 'vocabulary', rules: 'Nghe từ được gọi, tìm và đánh dấu trên bảng 3×3 để tạo thành 1 hàng ngang, dọc hoặc chéo!', teacherGuide: 'Yêu cầu học sinh hô "Bingo!" và đọc to cả 3 từ trong hàng để nhận sao.', supportsTeams: false },
  { id: 15, slug: 'whats-missing', nameEn: "What's Missing?", nameVi: 'Tìm đồ vật biến mất', category: 'vocabulary', rules: 'Ghi nhớ 6 đồ vật trên khay trong 8 giây. Khi màn kéo xuống, 1 đồ vật biến mất — hãy gọi tên nó!', teacherGuide: 'Khuyến khích câu hoàn chỉnh: "The [object] is missing!" để luyện cấu trúc.', supportsTeams: true },
  { id: 16, slug: 'describe-and-guess', nameEn: 'Describe and Guess', nameVi: 'Mô tả và đoán', category: 'speaking', rules: 'Một bạn nhìn hình và mô tả bằng 3 gợi ý (không nói tên từ), cả lớp hoặc đồng đội đoán từ bí mật!', teacherGuide: 'Phù hợp kiểu chơi Hot Seat: học sinh đoán quay lưng lại màn chiếu.', supportsTeams: true },
  { id: 17, slug: 'find-someone-who', nameEn: 'Find Someone Who', nameVi: 'Tìm bạn phù hợp', category: 'speaking', rules: 'Hỏi đáp các bạn trong lớp (VD: "Do you like apples?") và ghi tên bạn phù hợp vào từng ô khảo sát.', teacherGuide: 'Cho học sinh di chuyển 3 phút quanh lớp rồi báo cáo: "Minh Anh likes...".', supportsTeams: false },
  { id: 18, slug: 'question-builder', nameEn: 'Question Builder', nameVi: 'Sắp xếp từ thành câu hỏi', category: 'speaking', rules: 'Bấm chọn các mảnh từ theo đúng trật tự ngữ pháp để tạo thành câu hỏi Cambridge hoàn chỉnh.', teacherGuide: 'Rất hiệu quả để ôn mẫu câu hỏi cho Flyers Part 2 Information Exchange.', supportsTeams: true },
  { id: 19, slug: 'information-gap', nameEn: 'Information Gap', nameVi: 'Tìm thông tin còn thiếu', category: 'speaking', rules: 'Học sinh A và Học sinh B luân phiên xem phiếu riêng, đặt câu hỏi để điền đủ các ô dấu ?.', teacherGuide: 'Cho các cặp ngồi đối diện nhau, không nhìn màn hình của bạn cùng cặp.', supportsTeams: true },
  { id: 20, slug: 'story-chain', nameEn: 'Story Chain', nameVi: 'Nối tiếp câu chuyện', category: 'story', rules: 'Mỗi lượt bốc 1 thẻ hình + 1 từ nối (First/Then/Next/Finally) để nối tiếp thành câu chuyện sáng tạo của cả lớp.', teacherGuide: 'Ghi nhanh từng câu vào bảng chuyện chung rồi mời 1 bạn đọc lại toàn bộ câu chuyện vui!', supportsTeams: true },
];

export interface LevelWordItem {
  word: string;
  objectKey: string;
  clue: string;
  vietnamese: string;
}

export const LEVEL_GAME_WORDS: Record<CambridgeLevel, LevelWordItem[]> = {
  starters: [
    { word: 'apple', objectKey: 'apple', clue: 'It is a red fruit. You can eat it.', vietnamese: 'quả táo' },
    { word: 'ball', objectKey: 'ball', clue: 'It is round. You kick or throw it in sports.', vietnamese: 'quả bóng' },
    { word: 'bicycle', objectKey: 'bike', clue: 'It has two wheels. You ride it in the park.', vietnamese: 'xe đạp' },
    { word: 'book', objectKey: 'book', clue: 'You read stories inside this at school.', vietnamese: 'quyển sách' },
    { word: 'dog', objectKey: 'dog', clue: 'It is a friendly pet with four legs and a tail.', vietnamese: 'con chó' },
    { word: 'duck', objectKey: 'duck', clue: 'It is a yellow bird that swims in a pond.', vietnamese: 'con vịt' },
    { word: 'kite', objectKey: 'kite', clue: 'It flies high in the windy sky on a string.', vietnamese: 'con diều' },
    { word: 'cake', objectKey: 'cake', clue: 'It is sweet with candles on your birthday.', vietnamese: 'bánh kem' },
    { word: 'hat', objectKey: 'hat', clue: 'You wear this on your head in the sun.', vietnamese: 'cái mũ' },
  ],
  movers: [
    { word: 'elephant', objectKey: 'elephant', clue: 'A huge grey wild animal with a long trunk.', vietnamese: 'con voi' },
    { word: 'umbrella', objectKey: 'umbrella', clue: 'You hold this over your head when it rains.', vietnamese: 'cái ô' },
    { word: 'camera', objectKey: 'camera', clue: 'You take holiday photographs with this.', vietnamese: 'máy ảnh' },
    { word: 'guitar', objectKey: 'guitar', clue: 'A musical instrument with strings.', vietnamese: 'đàn ghi-ta' },
    { word: 'backpack', objectKey: 'bag', clue: 'Students carry notebooks on their backs in this.', vietnamese: 'ba lô' },
    { word: 'sailboat', objectKey: 'boat', clue: 'It travels across the blue sea with wind.', vietnamese: 'thuyền buồm' },
    { word: 'banana', objectKey: 'banana', clue: 'A long yellow fruit that monkeys love.', vietnamese: 'quả chuối' },
    { word: 'clock', objectKey: 'clock', clue: 'It hangs on the wall and tells the time.', vietnamese: 'đồng hồ' },
    { word: 'hospital', objectKey: 'hospital', clue: 'Doctors and nurses help sick people here.', vietnamese: 'bệnh viện' },
  ],
  flyers: [
    { word: 'tent', objectKey: 'tent', clue: 'You pitch this shelter when camping by a lake.', vietnamese: 'lều cắm trại' },
    { word: 'airplane', objectKey: 'plane', clue: 'A pilot flies passengers across countries in this.', vietnamese: 'máy bay' },
    { word: 'robot', objectKey: 'robot', clue: 'A smart machine built at a school science fair.', vietnamese: 'người máy' },
    { word: 'juice', objectKey: 'juice', clue: 'A refreshing healthy fruit drink.', vietnamese: 'nước ép' },
    { word: 'pencil', objectKey: 'pencil', clue: 'Artists sketch blueprints and comic drawings with this.', vietnamese: 'bút chì' },
    { word: 'house', objectKey: 'house', clue: 'A cosy home where relatives gather for dinner.', vietnamese: 'ngôi nhà' },
    { word: 'trainers', objectKey: 'shoe', clue: 'Comfortable sports shoes worn for running races.', vietnamese: 'giày thể thao' },
    { word: 'fish', objectKey: 'fish', clue: 'An aquatic creature that breathes underwater.', vietnamese: 'con cá' },
    { word: 'tree', objectKey: 'tree', clue: 'It produces oxygen and gives shade in forests.', vietnamese: 'cái cây' },
  ],
};

export const LEVEL_QUESTION_BUILDERS: Record<CambridgeLevel, Array<{ answer: string; words: string[]; hint: string }>> = {
  starters: [
    { answer: 'What colour is the ball ?', words: ['colour', 'What', 'ball', 'is', 'the', '?'], hint: 'Hỏi về màu sắc quả bóng' },
    { answer: 'Where is the brown dog ?', words: ['dog', 'is', 'Where', 'brown', 'the', '?'], hint: 'Hỏi vị trí chú chó' },
    { answer: 'Do you like red apples ?', words: ['like', 'Do', 'apples', 'you', 'red', '?'], hint: 'Hỏi sở thích ăn táo' },
    { answer: 'How many ducks are there ?', words: ['ducks', 'How', 'there', 'many', 'are', '?'], hint: 'Hỏi số lượng vịt' },
  ],
  movers: [
    { answer: 'What did you do last weekend ?', words: ['did', 'What', 'weekend', 'you', 'last', 'do', '?'], hint: 'Hỏi hoạt động cuối tuần trước' },
    { answer: 'Why is the book different ?', words: ['different', 'is', 'Why', 'book', 'the', '?'], hint: 'Hỏi lý do Odd One Out' },
    { answer: 'Where do you go on holiday ?', words: ['go', 'Where', 'holiday', 'do', 'on', 'you', '?'], hint: 'Hỏi nơi đi nghỉ mát' },
    { answer: 'Who sits next to you in class ?', words: ['next', 'Who', 'class', 'sits', 'to', 'you', 'in', '?'], hint: 'Hỏi người ngồi cạnh' },
  ],
  flyers: [
    { answer: 'What time does the museum open ?', words: ['open', 'What', 'museum', 'time', 'the', 'does', '?'], hint: 'Hỏi giờ mở cửa bảo tàng' },
    { answer: 'How much is a child ticket ?', words: ['is', 'How', 'ticket', 'much', 'child', 'a', '?'], hint: 'Hỏi giá vé trẻ em' },
    { answer: 'What are you going to do tomorrow ?', words: ['going', 'What', 'tomorrow', 'are', 'to', 'you', 'do', '?'], hint: 'Hỏi kế hoạch ngày mai' },
    { answer: 'Have you ever visited an eco-farm ?', words: ['visited', 'Have', 'eco-farm', 'you', 'ever', 'an', '?'], hint: 'Hỏi trải nghiệm quá khứ' },
  ],
};

export const LEVEL_ROLEPLAYS: Record<CambridgeLevel, Array<{ title: string; roleA: string; roleB: string; lines: Array<{ speaker: 'A' | 'B'; text: string }> }>> = {
  starters: [
    {
      title: 'At the Fruit Shop',
      roleA: 'Shopkeeper',
      roleB: 'Young Shopper',
      lines: [
        { speaker: 'A', text: 'Hello! Can I help you today?' },
        { speaker: 'B', text: 'Yes, please! I would like two red apples and one yellow banana.' },
        { speaker: 'A', text: 'Here you are! Do you like orange juice too?' },
        { speaker: 'B', text: 'Yes, I do! Thank you very much!' },
      ],
    },
    {
      title: 'Meeting a New Friend at the Park',
      roleA: 'Tom',
      roleB: 'Lucy',
      lines: [
        { speaker: 'A', text: 'Hi! My name is Tom. What is your name?' },
        { speaker: 'B', text: 'Hello Tom! I am Lucy. I am eight years old.' },
        { speaker: 'A', text: 'Can you ride a bicycle or fly a kite?' },
        { speaker: 'B', text: 'I can fly a kite! Let’s play together!' },
      ],
    },
  ],
  movers: [
    {
      title: 'Planning a Weekend Picnic',
      roleA: 'Jack',
      roleB: 'Daisy',
      lines: [
        { speaker: 'A', text: 'Hi Daisy! What are you doing this Saturday morning?' },
        { speaker: 'B', text: 'I am free! Where shall we go?' },
        { speaker: 'A', text: 'Let’s have a picnic in the park because the weather will be sunny.' },
        { speaker: 'B', text: 'Great idea! I will bring sandwiches, apples and a football.' },
      ],
    },
  ],
  flyers: [
    {
      title: 'At the Museum Information Desk',
      roleA: 'Museum Guide',
      roleB: 'Student Visitor',
      lines: [
        { speaker: 'B', text: 'Excuse me, what time does the Dinosaur Exhibition open today?' },
        { speaker: 'A', text: 'Welcome! It opens at 9:30 a.m. in the Main Hall.' },
        { speaker: 'B', text: 'How much is a student ticket, and can we take photos inside?' },
        { speaker: 'A', text: 'A child ticket is £6, and yes, you may take photos without flash!' },
      ],
    },
  ],
};

export const FIND_SOMEONE_WHO_PROMPTS: Record<CambridgeLevel, string[]> = {
  starters: [
    'likes eating red apples',
    'can ride a bicycle',
    'has got a pet dog or cat',
    'is wearing blue today',
    'likes playing football',
    'can swim',
    'loves drawing pictures',
    'drinks milk for breakfast',
    'has a brother or sister',
  ],
  movers: [
    'went to the beach last summer',
    'can play a musical instrument',
    'walks or cycles to school',
    'helped cook dinner this week',
    'has visited a big zoo',
    'reads comic books before bed',
    'prefers rainy days to hot days',
    'belongs to a school club',
    'wakes up before 6:30 a.m.',
  ],
  flyers: [
    'has ever slept in a camping tent',
    'wants to travel to another country',
    'has won a school prize or medal',
    'speaks English with family at home',
    'has visited a science museum',
    'knows how to bake a cake',
    'has travelled by airplane or ferry',
    'wants to be a teacher, vet or engineer',
    'writes a weekly study schedule',
  ],
};
