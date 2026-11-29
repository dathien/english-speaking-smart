import type { CambridgeLevel } from '../../types';

export interface GameMetadata {
  id: number;
  slug: string;
  nameEn: string;
  nameVi: string;
  category: 'vocabulary' | 'speaking' | 'story' | 'classroom' | 'grammar' | 'exam-prep';
  difficulty: 'foundation' | 'standard' | 'advanced';
  cambridgeLevels: CambridgeLevel[];
  rules: string;
  teacherGuide: string;
  supportsTeams: boolean;
}

const ALL_7: CambridgeLevel[] = ['starters', 'movers', 'flyers', 'ket', 'pet', 'fce', 'cae'];
const YLE_KET: CambridgeLevel[] = ['starters', 'movers', 'flyers', 'ket'];
const YLE_PET: CambridgeLevel[] = ['starters', 'movers', 'flyers', 'ket', 'pet'];
const KET_TO_CAE: CambridgeLevel[] = ['ket', 'pet', 'fce', 'cae'];
const PET_TO_CAE: CambridgeLevel[] = ['pet', 'fce', 'cae'];
const FCE_CAE: CambridgeLevel[] = ['fce', 'cae'];

export const GAMES_CATALOG: GameMetadata[] = [
  // ========= GAMES 1–20 (Core Cambridge Speaking, Vocabulary & Story Games) =========
  { id: 1, slug: 'picture-matching', nameEn: 'Picture Matching', nameVi: 'Ghép từ với tranh', category: 'vocabulary', difficulty: 'foundation', cambridgeLevels: YLE_KET, rules: 'Chọn 1 từ tiếng Anh và bấm vào hình minh họa khớp nghĩa để ghi điểm.', teacherGuide: 'Cho học sinh đọc to từ và đặt 1 câu ngắn sau mỗi cặp ghép đúng.', supportsTeams: true },
  { id: 2, slug: 'story-ordering', nameEn: 'Story Ordering', nameVi: 'Sắp xếp câu chuyện', category: 'story', difficulty: 'standard', cambridgeLevels: YLE_PET, rules: 'Đổi vị trí các tranh bị xáo trộn về đúng trình tự thời gian rồi kể lại câu chuyện.', teacherGuide: 'Nhắc học sinh dùng từ nối First, Then, Next, Finally khi kiểm tra.', supportsTeams: true },
  { id: 3, slug: 'spot-the-difference', nameEn: 'Spot the Difference', nameVi: 'Tìm điểm khác biệt', category: 'speaking', difficulty: 'standard', cambridgeLevels: YLE_PET, rules: 'Quan sát hai tranh A và B, bấm khoanh 5 điểm khác biệt và nói câu so sánh.', teacherGuide: 'Yêu cầu học sinh dùng mẫu "In picture A..., whereas in picture B..." trước khi tính điểm.', supportsTeams: true },
  { id: 4, slug: 'odd-one-out', nameEn: 'Odd One Out', nameVi: 'Tìm hình khác nhóm', category: 'speaking', difficulty: 'standard', cambridgeLevels: YLE_PET, rules: 'Chọn 1 trong 4 hình khác nhóm và giải thích lý do hợp lý bằng tiếng Anh.', teacherGuide: 'Chấp nhận nhiều lý do logic khác nhau, miễn học sinh dùng "because...".', supportsTeams: true },
  { id: 5, slug: 'memory-game', nameEn: 'Memory Game', nameVi: 'Lật thẻ ghi nhớ', category: 'vocabulary', difficulty: 'foundation', cambridgeLevels: YLE_PET, rules: 'Lật từng cặp thẻ để ghép đúng Hình minh họa với Từ vựng tiếng Anh tương ứng.', teacherGuide: 'Mỗi lượt lật sai, cả lớp đồng thanh đọc tên hình để tăng khả năng ghi nhớ.', supportsTeams: true },
  { id: 6, slug: 'mystery-picture', nameEn: 'Mystery Picture', nameVi: 'Đoán hình bí mật', category: 'speaking', difficulty: 'foundation', cambridgeLevels: YLE_PET, rules: 'Mở từng ô số để hé lộ một phần bức tranh bí mật; đoán đúng càng sớm càng được nhiều sao!', teacherGuide: 'Mời từng nhóm chọn số ô và trả lời bằng câu đầy đủ "I think it is a...".', supportsTeams: true },
  { id: 7, slug: 'speaking-challenge', nameEn: 'Speaking Challenge', nameVi: 'Thử thách luyện nói', category: 'speaking', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Bốc thẻ chủ đề Cambridge, nói liên tục trong 15–60 giây và ghi âm để giáo viên xác nhận sao.', teacherGuide: 'Dùng đồng hồ đếm ngược, khích lệ học sinh nói trọn câu có ví dụ cụ thể.', supportsTeams: true },
  { id: 8, slug: 'role-play', nameEn: 'Role Play', nameVi: 'Đóng vai giao tiếp', category: 'speaking', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Hai học sinh chọn vai A và B, thực hiện hội thoại theo tình huống Cambridge thực tế.', teacherGuide: 'Cho cặp học sinh đổi vai sau lượt đầu và khuyến khích tương tác tự nhiên.', supportsTeams: true },
  { id: 9, slug: 'listen-and-speak', nameEn: 'Listen and Speak', nameVi: 'Nghe và nói', category: 'speaking', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Nghe câu tiếng Anh mẫu ở tốc độ 0.75x / 1x / 1.25x, nhắc lại hoặc trả lời rồi mở lời thoại kiểm tra.', teacherGuide: 'Tắt lời thoại trong lần nghe đầu tiên để luyện phản xạ nghe-nói thật.', supportsTeams: false },
  { id: 10, slug: 'quick-answer', nameEn: 'Quick Answer', nameVi: 'Trả lời nhanh', category: 'classroom', difficulty: 'foundation', cambridgeLevels: ALL_7, rules: 'Trả lời nhanh các câu hỏi Cambridge Speaking Part 1 trước khi hết 10 giây; đội nhanh và đúng ghi điểm.', teacherGuide: 'Giáo viên bấm nút xác nhận điểm cho Đội A hoặc Đội B sau khi nghe học sinh trả lời.', supportsTeams: true },
  { id: 11, slug: 'lucky-box', nameEn: 'Lucky Box', nameVi: 'Hộp quà may mắn', category: 'classroom', difficulty: 'foundation', cambridgeLevels: ALL_7, rules: 'Chọn 1 hộp quà bí mật chứa câu hỏi Speaking, thưởng sao bất ngờ hoặc thử thách vui.', teacherGuide: 'Tạo không khí hào hứng cuối giờ; giáo viên xác nhận sao sau khi học sinh hoàn thành yêu cầu.', supportsTeams: true },
  { id: 12, slug: 'exit-ticket', nameEn: 'Exit Ticket', nameVi: 'Thẻ đánh giá cuối tiết', category: 'classroom', difficulty: 'foundation', cambridgeLevels: ALL_7, rules: 'Gọi học sinh không lặp lượt, lật thẻ màu sắc và nhận sao sau khi hoàn thành câu hỏi.', teacherGuide: 'Dùng để tổng kết 5–8 phút cuối tiết và lưu kết quả theo buổi học.', supportsTeams: false },
  { id: 13, slug: 'spin-the-wheel', nameEn: 'Spin the Wheel', nameVi: 'Vòng quay câu hỏi', category: 'classroom', difficulty: 'foundation', cambridgeLevels: ALL_7, rules: 'Quay vòng quay đầy màu sắc để chọn ngẫu nhiên câu hỏi hoặc thử thách Cambridge Speaking.', teacherGuide: 'Mời học sinh lên chạm nút Quay trên bảng tương tác hoặc giáo viên bấm từ điện thoại.', supportsTeams: true },
  { id: 14, slug: 'word-bingo', nameEn: 'Word Bingo', nameVi: 'Bingo từ vựng', category: 'vocabulary', difficulty: 'foundation', cambridgeLevels: YLE_PET, rules: 'Nghe từ được gọi, tìm và đánh dấu trên bảng 3×3 để tạo thành 1 hàng ngang, dọc hoặc chéo!', teacherGuide: 'Yêu cầu học sinh hô "Bingo!" và đọc to cả 3 từ trong hàng để nhận sao.', supportsTeams: false },
  { id: 15, slug: 'whats-missing', nameEn: "What's Missing?", nameVi: 'Tìm đồ vật biến mất', category: 'vocabulary', difficulty: 'foundation', cambridgeLevels: YLE_KET, rules: 'Ghi nhớ 6 đồ vật trên khay trong 8 giây. Khi màn kéo xuống, 1 đồ vật biến mất — hãy gọi tên nó!', teacherGuide: 'Khuyến khích câu hoàn chỉnh: "The [object] is missing!" để luyện cấu trúc.', supportsTeams: true },
  { id: 16, slug: 'describe-and-guess', nameEn: 'Describe and Guess', nameVi: 'Mô tả và đoán', category: 'speaking', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Một bạn nhìn hình và mô tả bằng 3 gợi ý (không nói tên từ), cả lớp hoặc đồng đội đoán từ bí mật!', teacherGuide: 'Phù hợp kiểu chơi Hot Seat: học sinh đoán quay lưng lại màn chiếu.', supportsTeams: true },
  { id: 17, slug: 'find-someone-who', nameEn: 'Find Someone Who', nameVi: 'Tìm bạn phù hợp', category: 'speaking', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Hỏi đáp các bạn trong lớp và ghi tên bạn phù hợp vào từng ô khảo sát.', teacherGuide: 'Cho học sinh di chuyển 3 phút quanh lớp rồi báo cáo bằng tiếng Anh.', supportsTeams: false },
  { id: 18, slug: 'question-builder', nameEn: 'Question Builder', nameVi: 'Sắp xếp từ thành câu hỏi', category: 'grammar', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Bấm chọn các mảnh từ theo đúng trật tự ngữ pháp để tạo thành câu hỏi hoàn chỉnh.', teacherGuide: 'Hiệu quả để ôn mẫu câu hỏi giao tiếp Flyers, KET và PET.', supportsTeams: true },
  { id: 19, slug: 'information-gap', nameEn: 'Information Gap', nameVi: 'Tìm thông tin còn thiếu', category: 'speaking', difficulty: 'standard', cambridgeLevels: ['flyers', 'ket', 'pet', 'fce', 'cae'], rules: 'Học sinh A và Học sinh B luân phiên xem phiếu riêng, đặt câu hỏi để điền đủ các ô dấu ?.', teacherGuide: 'Cho các cặp ngồi đối diện nhau, không nhìn màn hình của bạn cùng cặp.', supportsTeams: true },
  { id: 20, slug: 'story-chain', nameEn: 'Story Chain', nameVi: 'Nối tiếp câu chuyện', category: 'story', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Mỗi lượt bốc 1 thẻ hình + 1 từ nối (First/Then/Next/Finally) để nối tiếp thành câu chuyện sáng tạo.', teacherGuide: 'Ghi nhanh từng câu vào bảng chuyện chung rồi mời 1 bạn đọc lại toàn bộ.', supportsTeams: true },

  // ========= GAMES 21–30 (Cambridge Grammar, Pronunciation, Reading & Use of English) =========
  { id: 21, slug: 'grammar-builder', nameEn: 'Grammar Builder', nameVi: 'Xây cấu trúc ngữ pháp Cambridge', category: 'grammar', difficulty: 'standard', cambridgeLevels: KET_TO_CAE, rules: 'Chọn mảnh ngữ pháp chính xác để hoàn thiện câu chuẩn Cambridge A2–C1.', teacherGuide: 'Giải thích vì sao các phương án nhiễu sai thì/cấu trúc sau mỗi lượt.', supportsTeams: true },
  { id: 22, slug: 'sentence-transformer', nameEn: 'Key Word Transformation', nameVi: 'Biến đổi câu (FCE/CAE Part 4)', category: 'grammar', difficulty: 'advanced', cambridgeLevels: PET_TO_CAE, rules: 'Viết lại câu giữ nguyên nghĩa theo dạng bài Sentence & Key Word Transformation chuẩn Cambridge.', teacherGuide: 'Dùng ôn tập chuyên sâu cho PET Writing, FCE và CAE Use of English Part 4.', supportsTeams: true },
  { id: 23, slug: 'pronunciation-stress-match', nameEn: 'Pronunciation & Stress Match', nameVi: 'Bắt nhịp Trọng âm & Phát âm', category: 'exam-prep', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Nghe phát âm và chọn từ có vị trí trọng âm hoặc nguyên âm khác với 3 từ còn lại.', teacherGuide: 'Cho cả lớp đọc đồng thanh 4 từ kèm vỗ tay tại âm tiết nhấn trọng âm.', supportsTeams: true },
  { id: 24, slug: 'listening-dictation-sprint', nameEn: 'Listening Dictation Sprint', nameVi: 'Nghe chép tốc độ', category: 'speaking', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Nghe câu tiếng Anh mẫu ở tốc độ chuẩn rồi gõ chính xác từ khóa còn thiếu.', teacherGuide: 'Cho nghe tối đa 2 lần giống kỳ thi Cambridge Listening để rèn độ nhạy âm nối.', supportsTeams: false },
  { id: 25, slug: 'debate-pros-cons', nameEn: 'Debate: Pros & Cons', nameVi: 'Tranh biện Cambridge Speaking Part 3–4', category: 'speaking', difficulty: 'advanced', cambridgeLevels: PET_TO_CAE, rules: 'Hai đội rút chủ đề tranh biện B1–C1 và đưa 2 luận điểm thuyết phục kèm ví dụ.', teacherGuide: 'Khuyến khích dùng ngôn ngữ tương tác: What do you think?, On the other hand, Consequently.', supportsTeams: true },
  { id: 26, slug: 'headline-summarizer', nameEn: 'Gist & Headline Match', nameVi: 'Đọc nhanh tìm Ý chính (Skimming)', category: 'exam-prep', difficulty: 'standard', cambridgeLevels: KET_TO_CAE, rules: 'Đọc nhanh đoạn tin ngắn trong 20 giây và chọn tiêu đề khái quát đúng ý chính nhất.', teacherGuide: 'Rèn kỹ năng đọc lướt Skimming cho PET, FCE và CAE Reading.', supportsTeams: true },
  { id: 27, slug: 'error-spotter', nameEn: 'Grammar Error Spotter', nameVi: 'Thợ săn lỗi sai ngữ pháp', category: 'grammar', difficulty: 'advanced', cambridgeLevels: KET_TO_CAE, rules: 'Phát hiện 1 cụm từ mắc lỗi ngữ pháp/từ loại trong câu và nêu cách sửa đúng.', teacherGuide: 'Mời học sinh giải thích quy tắc sửa lỗi để cả lớp ghi nhớ.', supportsTeams: true },
  { id: 28, slug: 'phrasal-verb-bridge', nameEn: 'Phrasal Verb Bridge', nameVi: 'Cầu nối Cụm động từ', category: 'vocabulary', difficulty: 'standard', cambridgeLevels: KET_TO_CAE, rules: 'Ghép đúng động từ với tiểu từ (pass down, cut down on, look up, carry out) khớp ngữ cảnh.', teacherGuide: 'Rất hiệu quả cho FCE/CAE Reading & Use of English Part 1.', supportsTeams: true },
  { id: 29, slug: 'academic-collocation', nameEn: 'Academic Collocation Lab', nameVi: 'Kết hợp từ học thuật B1–C1', category: 'vocabulary', difficulty: 'advanced', cambridgeLevels: PET_TO_CAE, rules: 'Chọn từ kết hợp tự nhiên nhất (carbon footprint, renewable energy, critical thinking, lifelong learning).', teacherGuide: 'Giúp nâng tiêu chí Lexical Resource trong Cambridge Speaking & Writing.', supportsTeams: true },
  { id: 30, slug: 'reading-inference-vault', nameEn: 'Reading Inference Vault', nameVi: 'Giải mã Suy luận Đọc hiểu', category: 'exam-prep', difficulty: 'advanced', cambridgeLevels: PET_TO_CAE, rules: 'Đọc đoạn văn ngắn và chọn suy luận logic chính xác nhất (Inference Question) để mở khóa rương điểm.', teacherGuide: 'Hướng dẫn học sinh gạch chân bằng chứng trong văn bản trước khi chốt đáp án.', supportsTeams: true },

  // ========= GAMES 31–40 (Cambridge Cloze, Idioms, Exam Sprints & Presentation Challenge) =========
  { id: 31, slug: 'cloze-passage-challenge', nameEn: 'Cambridge Cloze Challenge', nameVi: 'Điền khuyết đoạn văn (Use of English)', category: 'exam-prep', difficulty: 'advanced', cambridgeLevels: KET_TO_CAE, rules: 'Hoàn thành nhanh đoạn văn 3 chỗ trống theo định dạng Cambridge Reading & Use of English.', teacherGuide: 'Nhắc học sinh quan sát từ loại và giới từ trước/sau chỗ trống.', supportsTeams: true },
  { id: 32, slug: 'synonym-antonym-duel', nameEn: 'Synonym & Paraphrase Duel', nameVi: 'Đấu trường Đồng nghĩa & Diễn đạt lại', category: 'vocabulary', difficulty: 'standard', cambridgeLevels: KET_TO_CAE, rules: 'Phân biệt nhanh từ đồng nghĩa / trái nghĩa để nhận diện paraphrase trong bài đọc Cambridge.', teacherGuide: 'Lưu ý học sinh đọc thật kỹ yêu cầu CLOSEST hay OPPOSITE meaning.', supportsTeams: true },
  { id: 33, slug: 'idiom-detective', nameEn: 'Idiom Detective', nameVi: 'Thám tử Thành ngữ B2–C1', category: 'vocabulary', difficulty: 'advanced', cambridgeLevels: FCE_CAE, rules: 'Đoán nghĩa bóng của thành ngữ thông dụng qua ngữ cảnh thực tế (break the ice, go the extra mile...).', teacherGuide: 'Khuyến khích học sinh dùng tự nhiên 1 thành ngữ trong FCE/CAE Speaking.', supportsTeams: true },
  { id: 34, slug: 'essay-outline-architect', nameEn: 'Essay Outline Architect', nameVi: 'Kiến trúc sư Dàn ý Bài luận (Writing)', category: 'grammar', difficulty: 'advanced', cambridgeLevels: PET_TO_CAE, rules: 'Sắp xếp 4 câu thành 1 đoạn văn mạch lạc: Topic Sentence → Supporting Ideas → Example → Conclusion.', teacherGuide: 'Luyện trực tiếp tiêu chí Organisation trong Cambridge Writing.', supportsTeams: true },
  { id: 35, slug: 'career-pitch-arena', nameEn: 'Interview & Discussion Arena', nameVi: 'Đấu trường Phỏng vấn & Thảo luận', category: 'speaking', difficulty: 'advanced', cambridgeLevels: PET_TO_CAE, rules: 'Bốc câu hỏi thảo luận thực tế và trả lời trong 30 giây nêu rõ quan điểm + ví dụ cụ thể.', teacherGuide: 'Đánh giá theo tiêu chí Cambridge: Grammar & Vocab, Discourse, Pronunciation, Interactive Communication.', supportsTeams: true },
  { id: 36, slug: 'eco-city-quiz-rally', nameEn: 'Cambridge Topic Quiz Rally', nameVi: 'Chặng đua Kiến thức 30 Chủ đề', category: 'classroom', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Trả lời liên hoàn các câu hỏi tiếng Anh về Môi trường, Khoa học, Văn hóa và Công nghệ.', teacherGuide: 'Dùng khởi động lớp học sôi nổi bằng hình thức chia 2 đội.', supportsTeams: true },
  { id: 37, slug: 'ket-pet-sprint', nameEn: 'KET & PET Exam Sprint', nameVi: 'Tăng tốc luyện thi A2 KET – B1 PET', category: 'exam-prep', difficulty: 'standard', cambridgeLevels: ['ket', 'pet'], rules: 'Chinh phục chặng câu hỏi nhanh tổng hợp Ngữ pháp – Đọc hiểu – Từ vựng chuẩn A2–B1.', teacherGuide: 'Phù hợp ôn luyện tập trung trước kỳ thi A2 Key / B1 Preliminary for Schools.', supportsTeams: true },
  { id: 38, slug: 'fce-cae-blitz', nameEn: 'FCE & CAE Use of English Blitz', nameVi: 'Bứt tốc B2 FCE – C1 CAE', category: 'exam-prep', difficulty: 'advanced', cambridgeLevels: FCE_CAE, rules: 'Giải nhanh chùm câu hỏi Collocations – Word Formation – Cấu trúc nâng cao B2–C1.', teacherGuide: 'Dùng luyện phản xạ thời gian thực cho phần Reading & Use of English.', supportsTeams: true },
  { id: 39, slug: 'presentation-opener-lab', nameEn: 'Long Turn Opener Lab', nameVi: 'Luyện Mở bài Nói dài (Part 2)', category: 'speaking', difficulty: 'standard', cambridgeLevels: PET_TO_CAE, rules: 'Chọn cách mở đầu thu hút cho phần Speaking Part 2 (1 phút miêu tả/so sánh tranh) và luyện nói to.', teacherGuide: 'Giúp học sinh tự tin không bị ngập ngừng trong 10 giây đầu tiên.', supportsTeams: true },
  { id: 40, slug: 'presentation-challenge', nameEn: 'Presentation Challenge', nameVi: 'Thử thách Thuyết trình & Peer Bingo', category: 'classroom', difficulty: 'standard', cambridgeLevels: ALL_7, rules: 'Học sinh trình bày ngắn theo chủ đề Cambridge; cả lớp nghe và đánh dấu 3 tiêu chí bạn đạt được trên bảng Bingo để tặng sao!', teacherGuide: 'Xây dựng văn hóa phản hồi đồng đẳng tích cực theo tiêu chí Cambridge.', supportsTeams: false },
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
  ket: [
    { word: 'timetable', objectKey: 'clock', clue: 'A weekly schedule showing your school subjects and times.', vietnamese: 'thời khóa biểu' },
    { word: 'luggage', objectKey: 'bag', clue: 'Bags and suitcases you carry when travelling.', vietnamese: 'hành lý' },
    { word: 'photographer', objectKey: 'camera', clue: 'A person who takes pictures professionally or as a hobby.', vietnamese: 'nhiếp ảnh gia' },
    { word: 'concert', objectKey: 'guitar', clue: 'A live musical performance for an audience.', vietnamese: 'buổi hòa nhạc' },
    { word: 'flight', objectKey: 'plane', clue: 'A journey through the air on a passenger aircraft.', vietnamese: 'chuyến bay' },
    { word: 'campsite', objectKey: 'tent', clue: 'An outdoor area where people stay in tents.', vietnamese: 'khu cắm trại' },
    { word: 'clinic', objectKey: 'hospital', clue: 'A place where doctors treat local patients.', vietnamese: 'phòng khám' },
    { word: 'cycling', objectKey: 'bike', clue: 'Riding a bicycle for sport or daily commuting.', vietnamese: 'đạp xe' },
    { word: 'novel', objectKey: 'book', clue: 'A long printed story about imaginary characters.', vietnamese: 'tiểu thuyết' },
  ],
  pet: [
    { word: 'accommodation', objectKey: 'house', clue: 'A place where travellers stay during a trip.', vietnamese: 'chỗ lưu trú' },
    { word: 'environment', objectKey: 'tree', clue: 'The natural world of forests, rivers, air and wildlife.', vietnamese: 'môi trường tự nhiên' },
    { word: 'innovation', objectKey: 'robot', clue: 'A creative new technology or improved method.', vietnamese: 'đổi mới sáng tạo' },
    { word: 'itinerary', objectKey: 'plane', clue: 'A detailed travel plan listing routes and stops.', vietnamese: 'lịch trình chuyến đi' },
    { word: 'nutrition', objectKey: 'apple', clue: 'Healthy food substances needed to grow and stay fit.', vietnamese: 'dinh dưỡng' },
    { word: 'exhibition', objectKey: 'camera', clue: 'A public display of artwork or scientific objects.', vietnamese: 'triển lãm' },
    { word: 'rehearsal', objectKey: 'guitar', clue: 'A practice session before a live stage show.', vietnamese: 'buổi tổng duyệt' },
    { word: 'commuter', objectKey: 'bike', clue: 'Someone who travels regularly between home and work.', vietnamese: 'người đi làm/học hàng ngày' },
    { word: 'wildlife', objectKey: 'elephant', clue: 'Wild animals living freely in natural habitats.', vietnamese: 'động vật hoang dã' },
  ],
  fce: [
    { word: 'sustainability', objectKey: 'tree', clue: 'Using resources responsibly so future generations thrive.', vietnamese: 'tính bền vững' },
    { word: 'automation', objectKey: 'robot', clue: 'Using smart machines and software to run tasks automatically.', vietnamese: 'tự động hóa' },
    { word: 'architecture', objectKey: 'house', clue: 'The art and science of designing functional buildings.', vietnamese: 'kiến trúc' },
    { word: 'destination', objectKey: 'plane', clue: 'The final city or landmark a traveller sets out to reach.', vietnamese: 'điểm đến' },
    { word: 'documentary', objectKey: 'camera', clue: 'A factual film presenting real events and research.', vietnamese: 'phim tài liệu' },
    { word: 'healthcare', objectKey: 'hospital', clue: 'Organised medical services protecting public well-being.', vietnamese: 'chăm sóc sức khỏe' },
    { word: 'curriculum', objectKey: 'book', clue: 'All the structured subjects taught within a study programme.', vietnamese: 'chương trình học' },
    { word: 'conservation', objectKey: 'elephant', clue: 'Active protection of endangered species and ecosystems.', vietnamese: 'bảo tồn' },
    { word: 'punctuality', objectKey: 'clock', clue: 'The professional habit of arriving strictly on time.', vietnamese: 'sự đúng giờ' },
  ],
  cae: [
    { word: 'biodiversity', objectKey: 'tree', clue: 'The rich variety of plant and animal species in an ecosystem.', vietnamese: 'đa dạng sinh học' },
    { word: 'algorithm', objectKey: 'robot', clue: 'A structured set of computational rules solving complex problems.', vietnamese: 'thuật toán' },
    { word: 'infrastructure', objectKey: 'house', clue: 'Essential transport, power and digital networks of a city.', vietnamese: 'cơ sở hạ tầng' },
    { word: 'globalisation', objectKey: 'plane', clue: 'Growing economic and cultural interdependence worldwide.', vietnamese: 'toàn cầu hóa' },
    { word: 'journalism', objectKey: 'camera', clue: 'Investigating and reporting verified public-interest news.', vietnamese: 'báo chí' },
    { word: 'epidemiology', objectKey: 'hospital', clue: 'The scientific study of public health patterns and prevention.', vietnamese: 'dịch tễ học' },
    { word: 'scholarship', objectKey: 'book', clue: 'Rigorous academic research or merit-based study funding.', vietnamese: 'học bổng / học thuật' },
    { word: 'ecosystem', objectKey: 'fish', clue: 'An interconnected community of living organisms and environment.', vietnamese: 'hệ sinh thái' },
    { word: 'chronology', objectKey: 'clock', clue: 'The exact sequence of historical events in time order.', vietnamese: 'niên đại / trình tự thời gian' },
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
  ket: [
    { answer: 'Which after-school club do you prefer ?', words: ['prefer', 'Which', 'do', 'after-school', 'club', 'you', '?'], hint: 'Hỏi sở thích câu lạc bộ (KET Part 2)' },
    { answer: 'How often do you practise speaking English ?', words: ['practise', 'How', 'English', 'often', 'do', 'speaking', 'you', '?'], hint: 'Hỏi tần suất luyện nói' },
    { answer: 'Would you like to join our picnic ?', words: ['join', 'Would', 'picnic', 'you', 'our', 'like', 'to', '?'], hint: 'Lời mời lịch sự' },
  ],
  pet: [
    { answer: 'What do you think about online learning ?', words: ['think', 'What', 'learning', 'do', 'online', 'about', 'you', '?'], hint: 'Hỏi quan điểm (PET Part 3)' },
    { answer: 'Which option would be the most useful ?', words: ['most', 'Which', 'useful', 'option', 'would', 'the', 'be', '?'], hint: 'Thảo luận lựa chọn tốt nhất' },
    { answer: 'How long have you lived in this city ?', words: ['lived', 'How', 'city', 'long', 'this', 'have', 'in', 'you', '?'], hint: 'Hỏi thời gian (Hiện tại hoàn thành)' },
  ],
  fce: [
    { answer: 'To what extent does technology help learners ?', words: ['extent', 'To', 'learners', 'what', 'help', 'does', 'technology', '?'], hint: 'Câu hỏi thảo luận FCE Part 4' },
    { answer: 'Why might some people prefer rural life ?', words: ['prefer', 'Why', 'life', 'might', 'rural', 'some', 'people', '?'], hint: 'Suy luận nguyên nhân với might' },
  ],
  cae: [
    { answer: 'How effectively can cities balance growth and sustainability ?', words: ['effectively', 'How', 'sustainability', 'can', 'and', 'cities', 'growth', 'balance', '?'], hint: 'Câu hỏi học thuật CAE Part 4' },
    { answer: 'Which long-term policy would yield the greatest impact ?', words: ['long-term', 'Which', 'impact', 'policy', 'greatest', 'would', 'the', 'yield', '?'], hint: 'Đánh giá tác động dài hạn (C1)' },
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
  ket: [
    {
      title: 'Choosing a Weekend Activity (KET Part 2)',
      roleA: 'Candidate A',
      roleB: 'Candidate B',
      lines: [
        { speaker: 'A', text: 'Do you like cycling in the countryside on weekends?' },
        { speaker: 'B', text: 'Yes, I love it because it keeps me fit. What about going to the cinema?' },
        { speaker: 'A', text: 'The cinema is fun, especially when it rains, though cycling is free!' },
        { speaker: 'B', text: 'That is true! Let’s cycle on Saturday morning and watch a film if it rains.' },
      ],
    },
  ],
  pet: [
    {
      title: 'Organising a Green School Day (PET Part 3)',
      roleA: 'Candidate A',
      roleB: 'Candidate B',
      lines: [
        { speaker: 'A', text: 'Shall we start by discussing which activity would attract the most students?' },
        { speaker: 'B', text: 'Good idea! Planting trees is very meaningful, don’t you think?' },
        { speaker: 'A', text: 'I agree, and a recycled-art workshop could also be creative and practical.' },
        { speaker: 'B', text: 'So why don’t we choose tree planting as our main event because it leaves a lasting impact?' },
      ],
    },
  ],
  fce: [
    {
      title: 'Balancing Study and Part-Time Volunteering (FCE Part 3)',
      roleA: 'Candidate A',
      roleB: 'Candidate B',
      lines: [
        { speaker: 'A', text: 'How important do you think volunteering is for upper-secondary students?' },
        { speaker: 'B', text: 'In my view, it builds real-world empathy and teamwork that textbooks rarely teach.' },
        { speaker: 'A', text: 'Fair point, although students need strong time management so their grades do not suffer.' },
        { speaker: 'B', text: 'Absolutely—perhaps two hours a week strikes the ideal balance.' },
      ],
    },
  ],
  cae: [
    {
      title: 'Evaluating Urban Sustainability Priorities (CAE Part 3)',
      roleA: 'Candidate A',
      roleB: 'Candidate B',
      lines: [
        { speaker: 'A', text: 'Looking at these five proposals, upgrading electric public transit seems indispensable.' },
        { speaker: 'B', text: 'I would go along with that; without viable alternatives, commuters will not abandon private cars.' },
        { speaker: 'A', text: 'Equally compelling is retrofitting older buildings for energy efficiency, albeit costly upfront.' },
        { speaker: 'B', text: 'Ultimately, combining clean transit with green urban corridors yields the broadest long-term dividend.' },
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
  ket: [
    'listens to English podcasts every week',
    'prefers cycling over taking the bus',
    'has joined a school sports team',
    'cooks breakfast at weekends',
    'reads short English stories online',
    'plans to take A2 Key this year',
    'loves taking nature photographs',
    'has visited a famous museum',
    'enjoys working in pairs in class',
  ],
  pet: [
    'has volunteered for a green project',
    'keeps a vocabulary notebook',
    'prefers mountain holidays to beach trips',
    'watches documentaries with English subtitles',
    'has given a presentation in English',
    'thinks public transport should be electric',
    'enjoys learning about other cultures',
    'practises speaking aloud for 10 minutes daily',
    'wants to achieve B1 Preliminary with Merit',
  ],
  fce: [
    'reads international news articles weekly',
    'can explain three useful phrasal verbs',
    'prefers collaborative problem-solving to solo work',
    'has debated an environmental issue in English',
    'uses digital flashcards for idioms and collocations',
    'thinks lifelong learning is essential in the AI era',
    'has written an opinion essay or film review',
    'enjoys comparing cultural traditions',
    'aims to reach B2 First fluency',
  ],
  cae: [
    'can paraphrase an academic headline fluently',
    'reads long-form essays or scientific journals',
    'evaluates sources critically before sharing news',
    'has delivered a structured 2-minute persuasive talk',
    'uses nuanced hedging language when debating',
    'can explain a policy for urban sustainability',
    'tracks C1 collocations and lexical precision',
    'has written a formal proposal or report',
    'prepares systematically for C1 Advanced',
  ],
};
