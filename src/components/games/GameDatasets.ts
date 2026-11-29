import type { CambridgeLevel, EducationStage } from '../../types';

export interface GameMetadata {
  id: number;
  slug: string;
  nameEn: string;
  nameVi: string;
  category: 'vocabulary' | 'speaking' | 'story' | 'classroom' | 'grammar' | 'exam-prep';
  difficulty: 'basic' | 'standard' | 'advanced';
  stages: EducationStage[];
  rules: string;
  teacherGuide: string;
  supportsTeams: boolean;
}

export const GAMES_CATALOG: GameMetadata[] = [
  // ========= GAMES 1–20 (Preserved Cambridge & Primary/THCS Core) =========
  { id: 1, slug: 'picture-matching', nameEn: 'Picture Matching', nameVi: 'Ghép từ với tranh', category: 'vocabulary', difficulty: 'basic', stages: ['primary', 'cambridge'], rules: 'Chọn 1 từ tiếng Anh và bấm vào hình minh họa khớp nghĩa để ghi điểm.', teacherGuide: 'Cho học sinh đọc to từ và đặt 1 câu ngắn sau mỗi cặp ghép đúng.', supportsTeams: true },
  { id: 2, slug: 'story-ordering', nameEn: 'Story Ordering', nameVi: 'Sắp xếp câu chuyện', category: 'story', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'cambridge'], rules: 'Đổi vị trí các tranh bị xáo trộn về đúng trình tự thời gian rồi kể lại câu chuyện.', teacherGuide: 'Nhắc học sinh dùng từ nối First, Then, Next, Finally khi kiểm tra.', supportsTeams: true },
  { id: 3, slug: 'spot-the-difference', nameEn: 'Spot the Difference', nameVi: 'Tìm điểm khác biệt', category: 'speaking', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'cambridge'], rules: 'Quan sát hai tranh A và B, bấm khoanh 5 điểm khác biệt và nói câu so sánh.', teacherGuide: 'Yêu cầu học sinh dùng mẫu "In picture A..., but in picture B..." trước khi tính điểm.', supportsTeams: true },
  { id: 4, slug: 'odd-one-out', nameEn: 'Odd One Out', nameVi: 'Tìm hình khác nhóm', category: 'speaking', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'cambridge'], rules: 'Chọn 1 trong 4 hình khác nhóm và giải thích lý do hợp lý bằng tiếng Anh.', teacherGuide: 'Chấp nhận nhiều lý do logic khác nhau, miễn học sinh dùng "because...".', supportsTeams: true },
  { id: 5, slug: 'memory-game', nameEn: 'Memory Game', nameVi: 'Lật thẻ ghi nhớ', category: 'vocabulary', difficulty: 'basic', stages: ['primary', 'lower-secondary', 'cambridge'], rules: 'Lật từng cặp thẻ để ghép đúng Hình minh họa với Từ vựng tiếng Anh tương ứng.', teacherGuide: 'Mỗi lượt lật sai, cả lớp đồng thanh đọc tên hình để tăng khả năng ghi nhớ.', supportsTeams: true },
  { id: 6, slug: 'mystery-picture', nameEn: 'Mystery Picture', nameVi: 'Đoán hình bí mật', category: 'speaking', difficulty: 'basic', stages: ['primary', 'lower-secondary', 'cambridge'], rules: 'Mở từng ô số để hé lộ một phần bức tranh bí mật; đoán đúng càng sớm càng được nhiều sao!', teacherGuide: 'Mời từng nhóm chọn số ô và trả lời bằng câu đầy đủ "I think it is a...".', supportsTeams: true },
  { id: 7, slug: 'speaking-challenge', nameEn: 'Speaking Challenge', nameVi: 'Thử thách luyện nói', category: 'speaking', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Bốc thẻ chủ đề, nói liên tục trong 15–30 giây và ghi âm để giáo viên xác nhận sao.', teacherGuide: 'Dùng đồng hồ đếm ngược, khích lệ học sinh nói trọn câu không ngừng.', supportsTeams: true },
  { id: 8, slug: 'role-play', nameEn: 'Role Play', nameVi: 'Đóng vai giao tiếp', category: 'speaking', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Hai học sinh chọn vai A và B, thực hiện hội thoại theo tình huống gợi ý thực tế.', teacherGuide: 'Cho cặp học sinh đổi vai sau lượt đầu và khuyến khích thêm cử chỉ tự nhiên.', supportsTeams: true },
  { id: 9, slug: 'listen-and-speak', nameEn: 'Listen and Speak', nameVi: 'Nghe và nói', category: 'speaking', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Nghe câu tiếng Anh mẫu ở tốc độ 0.75x / 1x / 1.25x, nhắc lại hoặc trả lời rồi mở lời thoại kiểm tra.', teacherGuide: 'Tắt lời thoại trong lần nghe đầu tiên để luyện phản xạ nghe-nói thật.', supportsTeams: false },
  { id: 10, slug: 'quick-answer', nameEn: 'Quick Answer', nameVi: 'Trả lời nhanh', category: 'classroom', difficulty: 'basic', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Trả lời nhanh các câu hỏi Speaking ngắn trước khi hết 10 giây; đội nào nhanh và đúng sẽ được cộng điểm.', teacherGuide: 'Giáo viên bấm nút xác nhận điểm cho Đội A hoặc Đội B sau khi nghe học sinh trả lời.', supportsTeams: true },
  { id: 11, slug: 'lucky-box', nameEn: 'Lucky Box', nameVi: 'Hộp quà may mắn', category: 'classroom', difficulty: 'basic', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Chọn 1 hộp quà bí mật chứa câu hỏi Speaking, thưởng sao bất ngờ hoặc thử thách vui.', teacherGuide: 'Tạo không khí hào hứng cuối giờ; giáo viên xác nhận sao sau khi học sinh hoàn thành yêu cầu.', supportsTeams: true },
  { id: 12, slug: 'exit-ticket', nameEn: 'Exit Ticket', nameVi: 'Thẻ đánh giá cuối tiết', category: 'classroom', difficulty: 'basic', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Gọi học sinh không lặp lượt, lật thẻ màu sắc và nhận sao sau khi hoàn thành câu hỏi.', teacherGuide: 'Dùng để tổng kết 5–8 phút cuối tiết và lưu kết quả theo buổi học.', supportsTeams: false },
  { id: 13, slug: 'spin-the-wheel', nameEn: 'Spin the Wheel', nameVi: 'Vòng quay câu hỏi', category: 'classroom', difficulty: 'basic', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Quay vòng quay đầy màu sắc để chọn ngẫu nhiên câu hỏi hoặc thử thách Speaking.', teacherGuide: 'Mời học sinh lên chạm nút Quay trên bảng tương tác hoặc giáo viên bấm từ điện thoại.', supportsTeams: true },
  { id: 14, slug: 'word-bingo', nameEn: 'Word Bingo', nameVi: 'Bingo từ vựng', category: 'vocabulary', difficulty: 'basic', stages: ['primary', 'lower-secondary', 'cambridge'], rules: 'Nghe từ được gọi, tìm và đánh dấu trên bảng 3×3 để tạo thành 1 hàng ngang, dọc hoặc chéo!', teacherGuide: 'Yêu cầu học sinh hô "Bingo!" và đọc to cả 3 từ trong hàng để nhận sao.', supportsTeams: false },
  { id: 15, slug: 'whats-missing', nameEn: "What's Missing?", nameVi: 'Tìm đồ vật biến mất', category: 'vocabulary', difficulty: 'basic', stages: ['primary', 'cambridge'], rules: 'Ghi nhớ 6 đồ vật trên khay trong 8 giây. Khi màn kéo xuống, 1 đồ vật biến mất — hãy gọi tên nó!', teacherGuide: 'Khuyến khích câu hoàn chỉnh: "The [object] is missing!" để luyện cấu trúc.', supportsTeams: true },
  { id: 16, slug: 'describe-and-guess', nameEn: 'Describe and Guess', nameVi: 'Mô tả và đoán', category: 'speaking', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Một bạn nhìn hình và mô tả bằng 3 gợi ý (không nói tên từ), cả lớp hoặc đồng đội đoán từ bí mật!', teacherGuide: 'Phù hợp kiểu chơi Hot Seat: học sinh đoán quay lưng lại màn chiếu.', supportsTeams: true },
  { id: 17, slug: 'find-someone-who', nameEn: 'Find Someone Who', nameVi: 'Tìm bạn phù hợp', category: 'speaking', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Hỏi đáp các bạn trong lớp và ghi tên bạn phù hợp vào từng ô khảo sát.', teacherGuide: 'Cho học sinh di chuyển 3 phút quanh lớp rồi báo cáo bằng tiếng Anh.', supportsTeams: false },
  { id: 18, slug: 'question-builder', nameEn: 'Question Builder', nameVi: 'Sắp xếp từ thành câu hỏi', category: 'grammar', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'cambridge'], rules: 'Bấm chọn các mảnh từ theo đúng trật tự ngữ pháp để tạo thành câu hỏi hoàn chỉnh.', teacherGuide: 'Hiệu quả để ôn mẫu câu hỏi giao tiếp và Flyers Part 2.', supportsTeams: true },
  { id: 19, slug: 'information-gap', nameEn: 'Information Gap', nameVi: 'Tìm thông tin còn thiếu', category: 'speaking', difficulty: 'standard', stages: ['lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Học sinh A và Học sinh B luân phiên xem phiếu riêng, đặt câu hỏi để điền đủ các ô dấu ?.', teacherGuide: 'Cho các cặp ngồi đối diện nhau, không nhìn màn hình của bạn cùng cặp.', supportsTeams: true },
  { id: 20, slug: 'story-chain', nameEn: 'Story Chain', nameVi: 'Nối tiếp câu chuyện', category: 'story', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Mỗi lượt bốc 1 thẻ hình + 1 từ nối (First/Then/Next/Finally) để nối tiếp thành câu chuyện sáng tạo.', teacherGuide: 'Ghi nhanh từng câu vào bảng chuyện chung rồi mời 1 bạn đọc lại toàn bộ.', supportsTeams: true },

  // ========= GAMES 21–30 (THCS / THPT Language Focus & Skills) =========
  { id: 21, slug: 'grammar-builder', nameEn: 'Grammar Builder', nameVi: 'Xây cấu trúc ngữ pháp', category: 'grammar', difficulty: 'standard', stages: ['lower-secondary', 'upper-secondary'], rules: 'Chọn mảnh ngữ pháp chính xác để hoàn thiện câu chuẩn GDPT 2018.', teacherGuide: 'Giải thích vì sao các phương án nhiễu sai thì/cấu trúc sau mỗi lượt.', supportsTeams: true },
  { id: 22, slug: 'sentence-transformer', nameEn: 'Sentence Transformer', nameVi: 'Biến đổi & Viết lại câu', category: 'grammar', difficulty: 'advanced', stages: ['lower-secondary', 'upper-secondary'], rules: 'Viết lại câu giữ nguyên nghĩa bằng cấu trúc cho trước (Bị động, Điều kiện, Mệnh đề quan hệ).', teacherGuide: 'Dùng ôn tập chuyên sâu cho kỳ thi vào lớp 10 và Tốt nghiệp THPT.', supportsTeams: true },
  { id: 23, slug: 'pronunciation-stress-match', nameEn: 'Stress & Sound Match', nameVi: 'Bắt nhịp Trọng âm & Phát âm', category: 'exam-prep', difficulty: 'standard', stages: ['lower-secondary', 'upper-secondary'], rules: 'Nghe phát âm và chọn từ có vị trí trọng âm hoặc nguyên âm khác với 3 từ còn lại.', teacherGuide: 'Cho cả lớp đọc đồng thanh 4 từ kèm vỗ tay tại âm tiết nhấn trọng âm.', supportsTeams: true },
  { id: 24, slug: 'listening-dictation-sprint', nameEn: 'Listening Dictation Sprint', nameVi: 'Nghe chép tốc độ', category: 'speaking', difficulty: 'standard', stages: ['primary', 'lower-secondary', 'upper-secondary'], rules: 'Nghe câu tiếng Anh mẫu ở tốc độ chuẩn rồi gõ chính xác từ khóa còn thiếu.', teacherGuide: 'Cho nghe tối đa 2 lần để rèn độ nhạy âm nối và âm cuối.', supportsTeams: false },
  { id: 25, slug: 'debate-pros-cons', nameEn: 'Debate: Pros & Cons', nameVi: 'Tranh biện Ủng hộ / Phản đối', category: 'speaking', difficulty: 'advanced', stages: ['upper-secondary', 'lower-secondary'], rules: 'Hai đội rút chủ đề tranh biện THPT (AI, Đô thị tương lai, Mạng xã hội) và đưa 2 luận điểm thuyết phục.', teacherGuide: 'Khuyến khích dùng từ nối học thuật: Furthermore, On the other hand, Consequently.', supportsTeams: true },
  { id: 26, slug: 'headline-summarizer', nameEn: 'Headline Summarizer', nameVi: 'Tóm tắt tiêu đề học thuật', category: 'exam-prep', difficulty: 'advanced', stages: ['upper-secondary', 'lower-secondary'], rules: 'Đọc nhanh đoạn tin ngắn trong 20 giây và chọn tiêu đề khái quát đúng ý chính nhất.', teacherGuide: 'Rèn kỹ năng Skimming tìm Main Idea cho bài đọc hiểu THPT.', supportsTeams: true },
  { id: 27, slug: 'error-spotter', nameEn: 'Error Spotter', nameVi: 'Thợ săn lỗi sai ngữ pháp', category: 'grammar', difficulty: 'advanced', stages: ['lower-secondary', 'upper-secondary'], rules: 'Phát hiện 1 cụm từ gạch chân mắc lỗi ngữ pháp/từ loại trong câu và nêu cách sửa đúng.', teacherGuide: 'Mời học sinh giải thích quy tắc sửa lỗi để cả lớp ghi nhớ.', supportsTeams: true },
  { id: 28, slug: 'phrasal-verb-bridge', nameEn: 'Phrasal Verb Bridge', nameVi: 'Cầu nối Cụm động từ', category: 'vocabulary', difficulty: 'standard', stages: ['lower-secondary', 'upper-secondary'], rules: 'Ghép đúng động từ với tiểu từ (pass down, cut down on, look up, carry out) khớp ngữ cảnh.', teacherGuide: 'Yêu cầu học sinh đặt thêm 1 câu ví dụ thực tế với cụm động từ vừa ghép.', supportsTeams: true },
  { id: 29, slug: 'academic-collocation', nameEn: 'Academic Collocation Lab', nameVi: 'Kết hợp từ học thuật', category: 'vocabulary', difficulty: 'advanced', stages: ['upper-secondary'], rules: 'Chọn từ kết hợp tự nhiên nhất (carbon footprint, renewable energy, critical thinking, lifelong learning).', teacherGuide: 'Phân biệt cụm từ tự nhiên trong tiếng Anh học thuật B1–B2.', supportsTeams: true },
  { id: 30, slug: 'reading-inference-vault', nameEn: 'Reading Inference Vault', nameVi: 'Giải mã Suy luận Đọc hiểu', category: 'exam-prep', difficulty: 'advanced', stages: ['upper-secondary', 'lower-secondary'], rules: 'Đọc đoạn văn ngắn và chọn suy luận logic chính xác nhất (Inference Question) để mở khóa rương điểm.', teacherGuide: 'Hướng dẫn học sinh gạch chân bằng chứng trong văn bản trước khi chốt đáp án.', supportsTeams: true },

  // ========= GAMES 31–40 (Cloze, Idioms, Exam 10/12 & Presentation) =========
  { id: 31, slug: 'cloze-passage-challenge', nameEn: 'Cloze Passage Challenge', nameVi: 'Điền khuyết đoạn văn chuẩn đề thi', category: 'exam-prep', difficulty: 'advanced', stages: ['lower-secondary', 'upper-secondary'], rules: 'Hoàn thành nhanh đoạn văn 3 chỗ trống theo cấu trúc Đề thi vào 10 & Tốt nghiệp THPT mới.', teacherGuide: 'Nhắc học sinh quan sát từ loại trước và sau chỗ trống.', supportsTeams: true },
  { id: 32, slug: 'synonym-antonym-duel', nameEn: 'Synonym & Antonym Duel', nameVi: 'Đấu trường Đồng nghĩa – Trái nghĩa', category: 'vocabulary', difficulty: 'standard', stages: ['lower-secondary', 'upper-secondary'], rules: 'Phân biệt nhanh câu hỏi CLOSEST vs OPPOSITE meaning để ghi điểm tối đa cho đội mình.', teacherGuide: 'Lưu ý học sinh đọc thật kỹ yêu cầu Đồng nghĩa hay Trái nghĩa.', supportsTeams: true },
  { id: 33, slug: 'idiom-detective', nameEn: 'Idiom Detective', nameVi: 'Thám tử Thành ngữ tiếng Anh', category: 'vocabulary', difficulty: 'advanced', stages: ['upper-secondary'], rules: 'Đoán nghĩa bóng của thành ngữ thông dụng qua ngữ cảnh thực tế (once in a blue moon, break the ice...).', teacherGuide: 'Khuyến khích học sinh dùng lại thành ngữ trong phần Speaking.', supportsTeams: true },
  { id: 34, slug: 'essay-outline-architect', nameEn: 'Essay Outline Architect', nameVi: 'Kiến trúc sư Dàn ý Bài luận', category: 'grammar', difficulty: 'advanced', stages: ['upper-secondary'], rules: 'Sắp xếp 4 câu thành 1 đoạn văn mạch lạc: Topic Sentence → Supporting Ideas → Example → Conclusion.', teacherGuide: 'Luyện trực tiếp dạng bài sắp xếp câu/đoạn văn trong đề Tốt nghiệp THPT mới.', supportsTeams: true },
  { id: 35, slug: 'career-pitch-arena', nameEn: 'Career Pitch Arena', nameVi: 'Đấu trường Phỏng vấn & Hướng nghiệp', category: 'speaking', difficulty: 'advanced', stages: ['upper-secondary'], rules: 'Bốc câu hỏi phỏng vấn thực tế và trả lời trong 30 giây nêu rõ năng lực + ví dụ cụ thể.', teacherGuide: 'Đánh giá theo 3 tiêu chí: Rõ ý, Tự tin, Từ vựng nghề nghiệp phù hợp.', supportsTeams: true },
  { id: 36, slug: 'eco-city-quiz-rally', nameEn: 'Eco-City Quiz Rally', nameVi: 'Chặng đua Đô thị Xanh & Bền vững', category: 'classroom', difficulty: 'standard', stages: ['lower-secondary', 'upper-secondary'], rules: 'Trả lời liên hoàn các câu hỏi tiếng Anh về Môi trường, Năng lượng sạch và Đô thị thông minh.', teacherGuide: 'Tích hợp kiến thức liên môn Địa lý – Công nghệ – Tiếng Anh GDPT 2018.', supportsTeams: true },
  { id: 37, slug: 'exam-10-sprint', nameEn: 'Grade 10 Entrance Sprint', nameVi: 'Tăng tốc Ôn thi vào lớp 10', category: 'exam-prep', difficulty: 'advanced', stages: ['lower-secondary'], rules: 'Chinh phục chặng câu hỏi tổng hợp Phát âm – Ngữ pháp – Viết lại câu chuẩn đề tuyển sinh lớp 10.', teacherGuide: 'Dùng khởi động đầu giờ ôn thi lớp 9.', supportsTeams: true },
  { id: 38, slug: 'exam-12-mock-blitz', nameEn: 'High School Exam Blitz', nameVi: 'Bứt tốc Tốt nghiệp THPT', category: 'exam-prep', difficulty: 'advanced', stages: ['upper-secondary'], rules: 'Giải nhanh chùm câu hỏi Đọc điền – Sắp xếp đoạn – Collocations theo định dạng đề minh họa mới.', teacherGuide: 'Phù hợp ôn luyện tập trung cho khối 12.', supportsTeams: true },
  { id: 39, slug: 'presentation-opener-lab', nameEn: 'Presentation Opener Lab', nameVi: 'Luyện Mở bài Thuyết trình ấn tượng', category: 'speaking', difficulty: 'standard', stages: ['lower-secondary', 'upper-secondary'], rules: 'Chọn cách mở đầu thuyết trình thu hút (Câu hỏi mở, Số liệu, Câu chuyện) và luyện nói to.', teacherGuide: 'Giúp học sinh vượt qua tâm lý ngại nói khi thuyết trình dự án Unit.', supportsTeams: true },
  { id: 40, slug: 'peer-feedback-bingo', nameEn: 'Peer Feedback Bingo', nameVi: 'Bingo Nhận xét Đồng đẳng tích cực', category: 'classroom', difficulty: 'basic', stages: ['primary', 'lower-secondary', 'upper-secondary', 'cambridge'], rules: 'Học sinh nghe bạn nói và đánh dấu 3 tiêu chí bạn làm tốt (Clear Voice, Full Sentence, Eye Contact...) để tặng sao!', teacherGuide: 'Xây dựng văn hóa đánh giá tích cực trong lớp học tiếng Anh thông minh.', supportsTeams: false },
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
