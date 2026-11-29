# ENGLISH SPEAKING SMART

**Cambridge Starters · Movers · Flyers – Interactive Speaking & Smart Classroom**  
*Hệ thống luyện nói tiếng Anh thông minh*

Copyright © 2026 – Phát triển bởi **Thầy Hồ Nguyễn Đa Thiện**

> **Lưu ý học thuật:** Đây là ứng dụng giáo dục độc lập phục vụ tổ chức luyện nói và thi thử theo cấu trúc định dạng Cambridge Young Learners (Pre A1 Starters, A1 Movers, A2 Flyers). Không phải sản phẩm chính thức của Cambridge Assessment English; bảng đánh giá Rubric 6 tiêu chí dùng cho luyện tập lớp học, không thay thế điểm khiên (Shields) chính thức.

---

## Tính năng chính

1. **144 bài giảng tương tác chuẩn định dạng Cambridge Speaking** (48 Starters, 48 Movers, 48 Flyers — 12 bài/Part × 4 Parts, phủ đủ 20 chủ đề giao tiếp tiểu học) theo quy trình 8 bước giảng dạy hoàn chỉnh.
2. **Picture Story Interactive Studio** với 5 hoạt động chuyên sâu (Sắp xếp tranh, Gọi tên người & vật, Đặt câu hỏi, Thảo luận nhóm, Kể chuyện 4 tranh Movers / 5 tranh Flyers).
3. **20 trò chơi lớp học tương tác thực thụ** + **Exit Ticket Game** nhiều màu sắc (12/16/20/24 thẻ, chọn học sinh công bằng không lặp, nhập danh sách Excel/CSV, xác nhận cộng sao thủ công).
4. **Trình soạn bài trực quan (Lesson Editor)** hỗ trợ *Make My Own Copy* (không bao giờ ghi đè bài gốc), nhập thực tế `JPG, PNG, WebP, PDF (kể cả PDF scan), DOCX, JSON, ZIP` và xuất `JSON, ZIP, PDF, DOCX, Excel`.
5. **Chế độ Trình chiếu lớp học 16:9 (Presentation Studio)** với chữ lớn 28–56px, phóng to 50–400%, kéo vùng nhìn, bảng vẽ chuẩn hóa tọa độ, con trỏ laser, đồng hồ, gọi học sinh và thưởng sao.
6. **Smart Classroom Remote (Điều khiển bằng điện thoại)** qua mã QR & mã phòng 6 chữ số (WebSocket Signaling + WebRTC DataChannel & MediaStream + ghép nối thủ công Offer/Answer), yêu cầu chủ phòng phê duyệt trước khi điều khiển.
7. **Smart Camera & Live Camera vật thể**: Chụp vở học sinh, chỉnh sáng/tương phản/đen trắng/xoay/cắt không phá ảnh gốc, khoanh chữa lỗi, ẩn tên học sinh, so sánh 1–4 bài và soi vở trực tiếp qua WebRTC (micro mặc định tắt).
8. **Phòng Thi thử Cambridge Speaking** (Chế độ Luyện tập & Chế độ Thi thử đề sạch), **Quản lý lớp học – Đánh giá Rubric – Xuất báo cáo Excel/PDF** cho 3 vai trò (*Giáo viên, Học sinh, Phụ huynh*), hoạt động hoàn toàn offline qua **PWA + IndexedDB (Dexie.js)**.

---

## Cài đặt & Chạy cục bộ (Local Development)

Yêu cầu: **Node.js 20+** (khuyến nghị Node.js 22+).

```bash
npm install
npm run dev
```

Ứng dụng và máy chủ WebSocket Signaling tích hợp sẽ chạy tại: `http://localhost:3000`  
Kiểm tra trạng thái máy chủ signaling: `http://localhost:3000/api/health`

## Build sản phẩm (Production Build)

```bash
npm run build
npm run start
```

---

## Triển khai GitHub & Vercel (Không bắt buộc biến môi trường)

1. **Đẩy mã nguồn lên GitHub** với tên repository đề xuất: `english-speaking-smart`.
2. **Triển khai Frontend lên Vercel** (`https://english-speaking-smart.vercel.app/`):
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - **Không cần tạo file `.env` hay khai báo bất kỳ Environment Variable nào trên Vercel** để build và chạy đầy đủ trang chủ, 144 bài học, 20 trò chơi, soạn bài, trình chiếu, viết vẽ, Smart Camera, lớp học và PWA Offline.
   - File `vercel.json` đã cấu hình sẵn SPA rewrite cho `/remote` và các đường dẫn nội bộ.

## Kiến trúc kết nối 2 thiết bị linh hoạt (4 phương thức ưu tiên)

WebRTC tự động cấu hình máy chủ STUN công cộng mặc định `stun:stun.l.google.com:19302` (TURN chỉ dùng khi cấu hình phía server, không bắt buộc và không đưa thông tin xác thực dài hạn vào frontend):

1. **Phương thức 1 – Tự động qua dịch vụ Signaling thực tế**: Khi chạy bằng `npm run dev` / `npm start` hoặc đã triển khai `signaling-server/`, máy tính tạo mã phòng 6 chữ số và QR Code để ghép nối tự động.
2. **Phương thức 2 – WebRTC SDP Offer/Answer thủ công (Sao chép hoặc QR Code)**: Hoạt động không cần máy chủ signaling (STUN chỉ hỗ trợ vượt NAT, không thay thế bước trao đổi Offer/Answer).
3. **Phương thức 3 – Signaling Server nội bộ của trường học**: Quản trị viên triển khai thư mục `signaling-server/` (`cd signaling-server && npm install && npm start`) rồi nhập URL tùy chọn trong **Cài đặt ứng dụng → Kết nối thiết bị → Cấu hình nâng cao** (mặc định thu gọn).
4. **Phương thức 4 – Điều khiển trực tiếp trên cùng thiết bị**: Toàn bộ trình chiếu, viết vẽ, phóng to, gọi học sinh và chữa bài hoạt động ngay trên máy tính mà không cần kết nối điện thoại.

Tham khảo các biến tùy chọn trong file `.env.example` (toàn bộ đều được đánh dấu tùy chọn, không bắt buộc khi build hay chạy).

---

## Kiểm thử trên 2 thiết bị thật (Máy tính + Điện thoại)

1. Mở ứng dụng trên máy tính (trình chiếu lên TV/máy chiếu), bấm **Trình chiếu → Kết nối điện thoại**.
2. Dùng camera điện thoại quét **mã QR** hoặc truy cập `/remote` và nhập **mã phòng 6 chữ số** (có thời hạn 2 giờ, giới hạn chống dò mã).
3. Trên máy tính, bấm **Chấp nhận** yêu cầu kết nối của điện thoại.
4. Kiểm tra các thao tác đồng bộ hai chiều: chuyển slide, bật/tắt đáp án, vẽ bảng & chiếu laser, phóng to 50–400%, chụp ảnh vở (Smart Camera) và bật Live Camera soi bài trực tiếp.

---

## Lưu ý trình duyệt & Quyền riêng tư

- **Quyền Camera / Micro**: Cần truy cập qua `HTTPS` (hoặc `http://localhost`). Micro trong Live Camera luôn tắt mặc định; toàn bộ track camera/micro được giải phóng ngay khi đóng.
- **Safari / iOS**: Hỗ trợ cài đặt offline qua nút *Chia sẻ (Share) → Thêm vào Màn hình chính*. Nhận diện giọng nói (SpeechRecognition) phụ thuộc hỗ trợ từng trình duyệt và kết nối Internet; nếu không hỗ trợ, ứng dụng tự động dùng chế độ ghi âm cục bộ để không gián đoạn bài học.
- **Dữ liệu học sinh**: Ảnh bài làm, bản ghi âm, danh sách lớp và phiếu đánh giá được lưu cục bộ trong **IndexedDB** của thiết bị, không tự động tải lên máy chủ bên thứ ba. Hãy sử dụng tính năng **Sao lưu dữ liệu (JSON)** định kỳ trước khi đổi thiết bị.
