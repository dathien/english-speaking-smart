import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Play,
  RotateCcw,
  Sparkles,
  Users,
  Volume2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AnnotationStroke } from '../types';
import { AnnotationCanvas } from '../engines/AnnotationCanvas';
import { speakText } from '../engines/SpeakingEngine';

const GUIDE_SECTIONS: Array<{ id: number; title: string; steps: string[] }> = [
  {
    id: 1,
    title: '1. Tổng quan hệ thống ENGLISH SMART – Cambridge English',
    steps: [
      'Ứng dụng phục vụ 3 vai trò: Giáo viên, Học sinh và Phụ huynh ngay trên máy tính, máy tính bảng và điện thoại mà không cần nhập API Key hay đăng nhập bắt buộc.',
      'Hỗ trợ đầy đủ 7 cấp độ Cambridge từ Pre A1 Starters đến C1 Advanced (Starters, Movers, Flyers, KET, PET, FCE, CAE) với 30 chủ đề học tập, 312 bộ Speaking, 30 môi trường 2D/3D và 40 trò chơi tương tác hoạt động mượt mà cả khi Offline.',
    ],
  },
  {
    id: 2,
    title: '2. Hướng dẫn dạy Speaking Pre A1 Starters (Parts 1–4)',
    steps: [
      'Mở mục Starters → chọn Part 1 đến Part 4 (12 bài mỗi phần).',
      'Cho học sinh làm quen từ vựng trước (Pre-Vocabulary), chạm đồ vật trong tranh để nghe phát âm, kéo thẻ đồ vật vào đúng vị trí giới từ (in/on/under/next to) rồi luyện trả lời câu hỏi cá nhân.',
    ],
  },
  {
    id: 3,
    title: '3. Hướng dẫn dạy Speaking A1 Movers (Parts 1–4)',
    steps: [
      'Part 1: Mở chế độ 2 tranh cạnh nhau để học sinh tìm và mô tả trọn câu các điểm khác biệt.',
      'Part 2: Sử dụng Picture Story Studio (4 tranh) qua 5 hoạt động tương tác. Part 3: Cho học sinh chọn Odd One Out và chấp nhận mọi lý do hợp lý bằng tiếng Anh.',
    ],
  },
  {
    id: 4,
    title: '4. Hướng dẫn dạy Speaking A2 Flyers (Parts 1–4)',
    steps: [
      'Part 1: Bật chế độ "Chỉ hiện tranh thí sinh" khi luyện đề để mô phỏng đúng giám khảo đọc mô tả và thí sinh phản hồi điểm khác biệt.',
      'Part 2: Luyện Information Exchange hai chiều (trả lời câu hỏi và tự đặt câu hỏi). Part 3: Kể chuyện 5 tranh có từ nối mạch lạc.',
    ],
  },
  {
    id: 5,
    title: '5. Quy trình 8 bước dạy 1 tiết Speaking hoàn chỉnh',
    steps: [
      'Đi tuần tự 8 thanh bước trên đầu bài học: 1. Giới thiệu → 2. Warm-up → 3. Pre-Vocabulary → 4. Picture Walk → 5. Speaking Practice → 6. Recap → 7. Exit Ticket Game → 8. Assessment.',
    ],
  },
  {
    id: 6,
    title: '6. Khai thác Picture Story Studio (5 hoạt động kể chuyện)',
    steps: [
      'Mỗi bài chuyện có đủ 5 tab: 1. Sắp xếp lại tranh → 2. Gọi tên nhân vật & đồ vật → 3. Đặt câu hỏi What/Where/Why → 4. Thảo luận nhóm → 5. Kể trọn câu chuyện (có thể bật/tắt gợi ý và ghi âm).',
    ],
  },
  {
    id: 7,
    title: '7. Tổ chức 20 trò chơi lớp học & Exit Ticket cuối tiết',
    steps: [
      'Vào mục Trò chơi để chọn 1 trong 20 trò chơi đúng chuẩn tiếng Anh Cambridge, hỗ trợ chia 2 đội, đồng hồ đếm ngược, toàn màn hình và chỉnh sửa nội dung câu hỏi trực tiếp.',
      'Trong Exit Ticket Game, giáo viên có thể nhập danh sách lớp, chọn số thẻ 12/16/20/24 và bấm cộng sao xác nhận sau khi học sinh trả lời đúng.',
    ],
  },
  {
    id: 8,
    title: '8. Soạn bài mới & Nhân bản bài học (Make My Own Copy)',
    steps: [
      'Vào mục Soạn bài → chọn bất kỳ bài chuẩn nào rồi bấm "Make My Own Copy" để chỉnh sửa theo ý muốn mà không bao giờ làm hỏng 144 bài gốc.',
      'Hỗ trợ nhập trực tiếp JPG/PNG/WebP/PDF/DOCX/JSON/ZIP và xuất phiếu bài tập DOCX, PDF, Excel, JSON, ZIP.',
    ],
  },
  {
    id: 9,
    title: '9. Sử dụng Chế độ Trình chiếu trên máy chiếu / TV lớp học',
    steps: [
      'Bấm nút "Trình chiếu" trên thanh công cụ để mở giao diện 16:9 chữ lớn (28–56px).',
      'Sử dụng thanh công cụ nổi (có thể đưa lên trên/xuống dưới hoặc thu gọn) để phóng to 50–400%, kéo vùng nhìn, khoanh tròn/gạch chân, chiếu laser, ẩn/hiện đáp án và gọi học sinh ngẫu nhiên.',
    ],
  },
  {
    id: 10,
    title: '10. Kết nối Smart Classroom Remote (Điều khiển bằng điện thoại)',
    steps: [
      'Trong chế độ Trình chiếu, bấm "Kết nối điện thoại" để hiện mã QR và mã phòng 6 chữ số.',
      'Dùng điện thoại quét QR hoặc mở đường dẫn /remote, nhập mã 6 số rồi bấm "Chấp nhận" trên máy tính để điều khiển slide, vẽ bảng đồng bộ và gọi học sinh từ cuối lớp.',
    ],
  },
  {
    id: 11,
    title: '11. Chụp & Chữa bài bằng Smart Camera',
    steps: [
      'Mở Smart Camera trên máy tính hoặc tab "Chụp bài" trên điện thoại điều khiển để chụp vở học sinh.',
      'Cân chỉnh độ sáng, tương phản, đen trắng, xoay/cắt (luôn giữ ảnh gốc), khoanh lỗi trực tiếp, bật "Ẩn tên học sinh" và so sánh tối đa 4 bài cạnh nhau.',
    ],
  },
  {
    id: 12,
    title: '12. Soi vở trực tiếp với Live Camera vật thể',
    steps: [
      'Bật Live Camera để biến điện thoại thành máy soi vật thể qua WebRTC MediaStream (micro mặc định tắt chống vọng âm).',
      'Bấm "Đóng băng khung hình" để giữ hình vở học sinh và khoanh chữa lỗi ngay trên màn chiếu.',
    ],
  },
  {
    id: 13,
    title: '13. Tổ chức Thi thử Cambridge Speaking',
    steps: [
      'Vào mục Thi thử → chọn cấp độ (Starters / Movers / Flyers) và chọn Chế độ Thi thử (đề sạch) hoặc Luyện tập (có gợi ý).',
      'Bật Kịch bản Giám khảo để giáo viên/phụ huynh đọc câu hỏi chuẩn, ghi âm bài nói và lưu nhận xét Rubric sau khi hoàn thành cả 4 Parts.',
    ],
  },
  {
    id: 14,
    title: '14. Quản lý lớp học, Chấm Rubric & Xuất báo cáo',
    steps: [
      'Vào mục Lớp học để tạo lớp, nhập danh sách từ file Excel/CSV hoặc dán nhiều dòng, giao bài và theo dõi sao thưởng.',
      'Xuất báo cáo tổng hợp ra file Excel (.xlsx) hoặc PDF gửi phụ huynh cuối tuần/cuối tháng.',
    ],
  },
  {
    id: 15,
    title: '15. Cài đặt ứng dụng PWA để dùng Offline không cần mạng',
    steps: [
      'Bấm "Cài đặt ứng dụng" trên thanh công cụ → chọn "Cài ứng dụng – Sử dụng offline" (hoặc Chia sẻ → Thêm vào Màn hình chính trên iPhone/iPad).',
      'Các bài học, trò chơi, ghi âm cục bộ và trình soạn bài hoạt động hoàn chỉnh ngay cả khi mất mạng.',
    ],
  },
  {
    id: 16,
    title: '16. Sao lưu & Khôi phục dữ liệu an toàn',
    steps: [
      'Dữ liệu lớp học, học sinh, bài tự soạn và đánh giá được lưu trong IndexedDB của trình duyệt.',
      'Trước khi đổi máy hoặc cài lại trình duyệt, hãy bấm "Sao lưu dữ liệu" để tải tệp JSON dự phòng và khôi phục lại bất cứ lúc nào.',
    ],
  },
];

const SANDBOX_STUDENTS = ['Minh Anh', 'Gia Bảo', 'Ngọc Hân', 'Quốc Hưng', 'Khánh Linh'];

export const UserGuide: React.FC = () => {
  const [strokes, setStrokes] = useState<AnnotationStroke[]>([]);
  const [sandboxZoom, setSandboxZoom] = useState(1);
  const [picked, setPicked] = useState('Chưa chọn');
  const [flippedCard, setFlippedCard] = useState(false);
  const [practiceStepsDone, setPracticeStepsDone] = useState<string[]>([]);

  const markStep = (key: string) => {
    setPracticeStepsDone((prev) => (prev.includes(key) ? prev : [...prev, key]));
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-[#162C53]">Hướng Dẫn Sử Dụng & 1 Phút Thực Hành</h1>
        <p className="mt-1 text-base text-slate-600">
          16 hướng dẫn ngắn gọn, rõ ràng dành cho giáo viên, học sinh và phụ huynh — kèm khu vực thực hành thử trực tiếp ngay bên dưới.
        </p>
      </div>

      {/* Interactive 1-Minute Practice Sandbox */}
      <section className="rounded-2xl border-2 border-teal-300 bg-white p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-teal-700">
              <Sparkles className="h-4 w-4" /> Khu vực thực hành nhanh
            </p>
            <h2 className="text-2xl font-extrabold text-[#162C53]">1 phút làm quen công cụ lớp học thông minh</h2>
          </div>
          <span className="text-base font-bold text-emerald-700 tabular-nums">
            Đã thử: {practiceStepsDone.length} / 5 thao tác
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* 1. Draw & Zoom Sandbox */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-base font-bold text-[#162C53]">Thử khoanh tròn & phóng to trên bảng:</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSandboxZoom((z) => Math.max(0.75, z - 0.25));
                    markStep('zoom');
                  }}
                  className="rounded-lg border border-slate-300 p-1.5 hover:bg-slate-100"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold tabular-nums w-12 text-center">{Math.round(sandboxZoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => {
                    setSandboxZoom((z) => Math.min(2, z + 0.25));
                    markStep('zoom');
                  }}
                  className="rounded-lg border border-slate-300 p-1.5 hover:bg-slate-100"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStrokes([])}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-semibold hover:bg-slate-100"
                >
                  <RotateCcw className="h-4 w-4" /> Xóa nét
                </button>
              </div>
            </div>

            <div className="relative h-56 overflow-hidden rounded-xl border border-slate-300 bg-[#FAF9F6]">
              <div
                className="flex h-full w-full flex-col items-center justify-center p-6 text-center transition-transform"
                style={{ transform: `scale(${sandboxZoom})` }}
              >
                <p className="text-2xl font-extrabold text-[#162C53]">“The red ball is under the tree.”</p>
                <p className="mt-2 text-base text-slate-600">Hãy kéo chuột hoặc ngón tay để khoanh tròn từ “under”!</p>
              </div>
              <AnnotationCanvas
                strokes={strokes}
                activeTool="circle"
                color="#EA580C"
                strokeWidth={5}
                onStrokeComplete={(s) => {
                  setStrokes((prev) => [...prev, s]);
                  markStep('draw');
                }}
              />
            </div>
          </div>

          {/* 2. Quick Classroom Actions Sandbox */}
          <div className="space-y-3 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-base font-bold text-[#162C53]">Nghe phát âm mẫu (TTS)</p>
                <p className="text-sm text-slate-600">“Good morning, class! Let’s speak English!”</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  speakText('Good morning, class! Let us speak English together!');
                  markStep('tts');
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-base font-bold text-white hover:bg-teal-700"
              >
                <Volume2 className="h-5 w-5" /> Nghe thử
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-base font-bold text-[#162C53]">Gọi học sinh công bằng</p>
                <p className="text-sm font-semibold text-orange-700">Đang mời: {picked}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPicked(SANDBOX_STUDENTS[Math.floor(Math.random() * SANDBOX_STUDENTS.length)]);
                  markStep('pick');
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-base font-bold text-slate-950 hover:bg-amber-400"
              >
                <Users className="h-5 w-5" /> Chọn HS
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setFlippedCard((v) => !v);
                markStep('card');
              }}
              className={`w-full rounded-xl p-4 text-left transition-all ${
                flippedCard
                  ? 'border-2 border-emerald-400 bg-emerald-50 text-emerald-950'
                  : 'bg-[#162C53] text-white hover:bg-slate-800'
              }`}
            >
              <p className="text-sm font-bold uppercase tracking-wide opacity-80">
                {flippedCard ? 'Thẻ Exit Ticket đã lật!' : 'Bấm để lật thử thẻ Exit Ticket #1'}
              </p>
              <p className="mt-1 text-lg font-extrabold">
                {flippedCard ? 'Say 3 animals you can see at the zoo! (+2 ★)' : 'Thử cảm giác lật thẻ cuối tiết học'}
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* 16 Step-by-Step Teacher Guides */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {GUIDE_SECTIONS.map((sec) => (
          <article key={sec.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
            <h3 className="flex items-start gap-2 text-lg font-bold text-[#162C53]">
              <BookOpen className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
              <span>{sec.title}</span>
            </h3>
            <ul className="space-y-1.5 pl-7 text-base text-slate-700 list-disc">
              {sec.steps.map((st, i) => (
                <li key={i}>{st}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
  );
};
