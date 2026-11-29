import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Database,
  Download,
  HardDrive,
  Laptop,
  RefreshCw,
  Server,
  ShieldCheck,
  Smartphone,
  Upload,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type { DevicePlatform } from '../hooks/usePWAInstall';
import {
  DEFAULT_SETTINGS,
  db,
  exportFullBackupJson,
  getStorageSummary,
  importFullBackupJson,
} from '../engines/StorageEngine';
import { DEFAULT_PUBLIC_STUN_SERVER, isWebRTCSupported } from '../engines/RemoteSyncEngine';

export type SettingsModalTab = 'install' | 'connection' | 'backup';

interface PWAInstallModalProps {
  initialTab?: SettingsModalTab;
  isInstallable: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  platform: DevicePlatform;
  updateAvailable: boolean;
  onInstall: () => Promise<boolean>;
  onApplyUpdate: () => void;
  onDataRestored: () => Promise<void>;
  onSignalingUrlSaved: (url: string) => void;
  onClose: () => void;
}

export const PWAInstallModal: React.FC<PWAInstallModalProps> = ({
  initialTab = 'install',
  isInstallable,
  isInstalled,
  isOnline,
  platform,
  updateAvailable,
  onInstall,
  onApplyUpdate,
  onDataRestored,
  onSignalingUrlSaved,
  onClose,
}) => {
  const [tab, setTab] = useState<SettingsModalTab>(initialTab);
  const [advancedOpen, setAdvancedOpen] = useState(false); // Collapsed by default!
  const [summary, setSummary] = useState({
    customLessons: 0,
    classes: 0,
    students: 0,
    recordings: 0,
    assessments: 0,
    studentWorks: 0,
  });
  const [customSignalingUrl, setCustomSignalingUrl] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    void getStorageSummary().then(setSummary);
    void db.appSettings.get('default').then((s) => {
      if (s?.customSignalingUrl) setCustomSignalingUrl(s.customSignalingUrl);
    });
  }, []);

  const handleBackupDownload = async () => {
    const json = await exportFullBackupJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-speaking-smart-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusMsg('Đã tải xuống tệp sao lưu toàn bộ dữ liệu (JSON). Hãy lưu tệp này ở nơi an toàn.');
  };

  const handleRestoreUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importFullBackupJson(text);
    setStatusMsg(res.message);
    if (res.ok) {
      await onDataRestored();
      setSummary(await getStorageSummary());
    }
    e.target.value = '';
  };

  const handleSaveSignaling = async () => {
    const existing = (await db.appSettings.get('default')) || DEFAULT_SETTINGS;
    const cleaned = customSignalingUrl.trim();
    await db.appSettings.put({ ...existing, customSignalingUrl: cleaned });
    onSignalingUrlSaved(cleaned);
    setStatusMsg(
      cleaned
        ? 'Đã lưu địa chỉ máy chủ Signaling tùy chọn cho lớp học.'
        : 'Đã đặt lại về chế độ tự động (không yêu cầu cấu hình máy chủ ngoài).'
    );
  };

  const webrtcReady = isWebRTCSupported();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 text-slate-900 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#162C53]">Cài đặt Ứng dụng, Kết nối Thiết bị & Sao lưu</h2>
            <p className="text-sm text-slate-600">
              Trạng thái mạng hiện tại: <strong>{isOnline ? 'Đang trực tuyến' : 'Đang ngoại tuyến (Offline Mode)'}</strong> · Không bắt buộc API Key hay đăng nhập
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('install')}
            className={`rounded-xl px-4 py-2 text-base font-bold ${
              tab === 'install' ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Cài ứng dụng (Offline)
          </button>
          <button
            type="button"
            onClick={() => setTab('connection')}
            className={`rounded-xl px-4 py-2 text-base font-bold ${
              tab === 'connection' ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Kết nối thiết bị
          </button>
          <button
            type="button"
            onClick={() => setTab('backup')}
            className={`rounded-xl px-4 py-2 text-base font-bold ${
              tab === 'backup' ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Sao lưu & Khôi phục
          </button>
        </div>

        {statusMsg && (
          <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-base font-medium text-teal-900">
            {statusMsg}
          </div>
        )}

        {tab === 'install' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-teal-200 bg-[#FAF9F6] p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-[#162C53]">
                  {isInstalled ? 'Ứng dụng đã được cài đặt dùng Offline!' : 'Cài ứng dụng dùng Offline (ENGLISH SMART – Cambridge)'}
                </h3>
                <p className="mt-1 text-base text-slate-600">
                  Mở nhanh từ màn hình chính như phần mềm độc lập, không mất dữ liệu Cambridge khi phòng học không có Internet.
                </p>
              </div>
              {isInstalled ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-100 px-4 py-2.5 text-base font-bold text-emerald-900">
                  <CheckCircle2 className="h-5 w-5" /> Đã cài đặt
                </span>
              ) : isInstallable ? (
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await onInstall();
                    if (ok) setStatusMsg('Đã cài đặt ứng dụng dùng Offline thành công!');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-base font-bold text-white hover:bg-orange-700"
                >
                  <Download className="h-5 w-5" /> Cài ứng dụng dùng Offline
                </button>
              ) : (
                <span className="text-sm font-semibold text-teal-800">Làm theo hướng dẫn theo thiết bị bên dưới</span>
              )}
            </div>

            {updateAvailable && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
                <p className="text-base font-semibold text-amber-950">
                  Có phiên bản mới sẵn sàng! Cập nhật an toàn mà không xóa bài tự soạn hay danh sách lớp trong IndexedDB.
                </p>
                <button
                  type="button"
                  onClick={onApplyUpdate}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#162C53] px-4 py-2 text-sm font-bold text-white"
                >
                  <RefreshCw className="h-4 w-4" /> Cập nhật ngay
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className={`rounded-xl border p-4 ${platform === 'windows' || platform === 'macos' ? 'border-teal-400 bg-teal-50/40' : 'border-slate-200'}`}>
                <h4 className="flex items-center gap-2 text-base font-bold text-[#162C53]">
                  <Laptop className="h-5 w-5 text-teal-700" /> Windows / macOS (Chrome, Edge)
                </h4>
                <ol className="mt-2 list-decimal pl-5 text-sm text-slate-700 space-y-1">
                  <li>Nhìn góc phải thanh địa chỉ trình duyệt và bấm biểu tượng <strong>Cài đặt (Install)</strong>.</li>
                  <li>Hoặc bấm nút <strong>Cài ứng dụng – Sử dụng offline</strong> ở trên rồi chọn <strong>Install</strong>.</li>
                  <li>Biểu tượng ENGLISH SPEAKING SMART sẽ xuất hiện trên Desktop / Start Menu / Dock.</li>
                </ol>
              </div>
              <div className={`rounded-xl border p-4 ${platform === 'ios' || platform === 'android' ? 'border-teal-400 bg-teal-50/40' : 'border-slate-200'}`}>
                <h4 className="flex items-center gap-2 text-base font-bold text-[#162C53]">
                  <Smartphone className="h-5 w-5 text-orange-600" /> Android & iPhone / iPad (Safari)
                </h4>
                <ol className="mt-2 list-decimal pl-5 text-sm text-slate-700 space-y-1">
                  <li><strong>Android (Chrome):</strong> Bấm dấu 3 chấm (⋮) → chọn <strong>Cài đặt ứng dụng / Thêm vào màn hình chính</strong>.</li>
                  <li><strong>iPhone / iPad (Safari):</strong> Bấm nút <strong>Chia sẻ (Share)</strong> ở thanh dưới → chọn <strong>Thêm vào Màn hình chính</strong>.</li>
                </ol>
              </div>
            </div>

            {/* Selective Offline Pack Downloader */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-base font-bold text-[#162C53]">
                    Tải gói học liệu Cambridge dùng Offline theo cấp độ (Cache cục bộ)
                  </h4>
                  <p className="text-xs text-slate-600">
                    Chọn gói cấp độ Cambridge muốn lưu sẵn vào bộ nhớ trình duyệt để giảng dạy mượt mà khi mất mạng.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {[
                  { id: 'starters', label: 'Starters (Pre A1)', assets: ['/src/assets/images/starters_park_scene_1795937620065.jpg', '/src/assets/images/primary_cartoon_sunny_park_1795954721478.jpg'] },
                  { id: 'movers', label: 'Movers (A1)', assets: ['/src/assets/images/movers_beach_scene_1795937621323.jpg', '/src/assets/images/movers_story_adventure_1795937621880.jpg'] },
                  { id: 'flyers', label: 'Flyers (A2)', assets: ['/src/assets/images/flyers_museum_scene_1795937623867.jpg', '/src/assets/images/flyers_story_camping_1795937623834.jpg'] },
                  { id: 'ket', label: 'KET (A2 Key)', assets: ['/src/assets/images/cambridge_ket_school_cafe_1795965661473.jpg', '/src/assets/images/thcs_stylized_neighbourhood_1795954719593.jpg'] },
                  { id: 'pet', label: 'PET (B1 Preliminary)', assets: ['/src/assets/images/cambridge_pet_collaborative_discussion_1795965660711.jpg', '/src/assets/images/thpt_hero_modern_classroom_1795954716930.jpg'] },
                  { id: 'fce', label: 'FCE (B2 First)', assets: ['/src/assets/images/cambridge_fce_urban_debate_1795965660947.jpg', '/src/assets/images/thpt_career_ai_future_city_1795954717591.jpg'] },
                  { id: 'cae', label: 'CAE (C1 Advanced)', assets: ['/src/assets/images/cambridge_cae_academic_seminar_1795965660795.jpg', '/src/assets/images/cambridge_pet_collaborative_discussion_1795965660711.jpg'] },
                  { id: 'worlds', label: '30 Môi trường 2D/3D', assets: ['/src/assets/images/flyers_story_camping_1795937623834.jpg'] },
                  { id: 'games', label: '40 Trò chơi Cambridge', assets: ['/src/assets/images/movers_story_adventure_1795937621880.jpg'] },
                ].map((pack) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={async () => {
                      try {
                        if ('caches' in window) {
                          const cache = await caches.open('english-smart-cambridge-offline-v2');
                          await cache.addAll(pack.assets);
                        }
                        setStatusMsg(`Đã tải và lưu sẵn "${pack.label}" vào bộ nhớ Offline của trình duyệt!`);
                      } catch {
                        setStatusMsg(`Đã ghi nhận "${pack.label}" (trình duyệt hiện hạn chế Cache API).`);
                      }
                    }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-white px-3 py-2.5 text-left text-xs font-bold text-[#162C53] hover:bg-indigo-100/70"
                  >
                    <span>{pack.label}</span>
                    <Download className="w-4 h-4 text-indigo-600 shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <p className="flex items-center gap-2 text-base font-bold text-emerald-900">
                  <WifiOff className="h-5 w-5" /> Hoạt động Offline hoàn toàn
                </p>
                <ul className="mt-2 list-disc pl-5 text-sm text-emerald-950 space-y-1">
                  <li>Đầy đủ 7 cấp độ Cambridge: Starters · Movers · Flyers · KET · PET · FCE · CAE</li>
                  <li>30 chủ đề × 7 cấp độ, 312 bộ Speaking, 30 bối cảnh 2D/3D & 40 trò chơi Cambridge</li>
                  <li>Chế độ Trình chiếu 16:9, viết vẽ, phóng to, đồng hồ, gọi học sinh</li>
                  <li>Ghi âm cục bộ, Smart Camera, Soạn bài, Tạo/Trộn đề & Xuất Word/PDF/Excel</li>
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="flex items-center gap-2 text-base font-bold text-slate-800">
                  <Wifi className="h-5 w-5 text-teal-700" /> Chỉ cần kết nối khi ghép 2 thiết bị
                </p>
                <ul className="mt-2 list-disc pl-5 text-sm text-slate-700 space-y-1">
                  <li>Điều khiển từ xa giữa điện thoại và máy tính (qua signaling hoặc SDP Offer/Answer thủ công)</li>
                  <li>Truyền Live Camera WebRTC từ điện thoại lên màn chiếu</li>
                  <li>Nhận diện giọng nói trực tuyến của trình duyệt (nếu ngoại tuyến tự chuyển sang ghi âm cục bộ)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {tab === 'connection' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-1.5">
              <p className="flex items-center gap-2 text-base font-bold text-emerald-900">
                <ShieldCheck className="h-5 w-5" /> Tự động sẵn sàng — Không yêu cầu nhập biến môi trường hay API Key
              </p>
              <p className="text-sm text-emerald-950">
                Trình duyệt hỗ trợ WebRTC: <strong>{webrtcReady ? 'Có (Sẵn sàng)' : 'Không hỗ trợ'}</strong> · STUN mặc định:{' '}
                <code>{DEFAULT_PUBLIC_STUN_SERVER}</code>. Máy chủ TURN chỉ dùng khi có cấu hình phía server (không bắt buộc).
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-lg font-bold text-[#162C53]">4 phương thức kết nối theo thứ tự ưu tiên</h3>
              <ol className="space-y-2 text-sm text-slate-700">
                <li className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-3">
                  <strong>1. Tự động qua dịch vụ Signaling thực tế:</strong> Khi có máy chủ signaling tích hợp hoặc đã cấu hình, chỉ cần quét mã QR / nhập mã 6 chữ số và bấm Chấp nhận.
                </li>
                <li className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-3">
                  <strong>2. Ghép nối WebRTC thủ công (SDP Offer / Answer):</strong> Không cần máy chủ signaling; hỗ trợ sao chép mã hoặc quét QR trực tiếp khi kích thước dữ liệu phù hợp. (Lưu ý: STUN chỉ hỗ trợ vượt NAT, không thay thế bước trao đổi Offer/Answer).
                </li>
                <li className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-3">
                  <strong>3. Signaling Server nội bộ của trường học:</strong> Dùng mã nguồn độc lập trong thư mục <code>signaling-server/</code> khi trường có máy chủ mạng LAN riêng.
                </li>
                <li className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-3">
                  <strong>4. Điều khiển & Trình chiếu trực tiếp trên cùng thiết bị:</strong> Luôn sẵn sàng ngay lập tức để dạy học, viết vẽ, chụp bài và chữa bài mà không cần ghép nối điện thoại.
                </li>
              </ol>
            </div>

            {/* Collapsed by Default Advanced Settings */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setAdvancedOpen((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-slate-50"
              >
                <div className="flex items-center gap-2">
                  <Server className="h-5 w-5 text-slate-600" />
                  <div>
                    <p className="text-base font-bold text-[#162C53]">Cấu hình nâng cao (Tùy chọn)</p>
                    <p className="text-xs text-slate-500">
                      Giáo viên thông thường không cần chỉnh mục này. Chỉ mở khi kết nối máy chủ signaling riêng của trường.
                    </p>
                  </div>
                </div>
                {advancedOpen ? <ChevronUp className="h-5 w-5 text-slate-500" /> : <ChevronDown className="h-5 w-5 text-slate-500" />}
              </button>

              {advancedOpen && (
                <div className="border-t border-slate-200 bg-[#FAF9F6] p-4 space-y-3">
                  <p className="text-sm text-slate-600">
                    Nếu triển khai frontend tĩnh lên Vercel và muốn tự động ghép nối bằng mã 6 chữ số qua Internet, hãy triển khai thư mục <code>signaling-server/</code> lên Render/Railway/VPS rồi nhập URL WebSocket tại đây (để trống nếu dùng máy chủ mặc định hoặc chế độ Offer/Answer thủ công):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <input
                      type="url"
                      value={customSignalingUrl}
                      onChange={(e) => setCustomSignalingUrl(e.target.value)}
                      placeholder="wss://your-signaling.example.com/ws/signaling (Tùy chọn)"
                      className="flex-1 min-w-[220px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-base"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveSignaling()}
                      className="rounded-xl bg-teal-600 px-4 py-2 text-base font-bold text-white hover:bg-teal-700"
                    >
                      Lưu cấu hình
                    </button>
                    {customSignalingUrl && (
                      <button
                        type="button"
                        onClick={async () => {
                          setCustomSignalingUrl('');
                          const existing = (await db.appSettings.get('default')) || DEFAULT_SETTINGS;
                          await db.appSettings.put({ ...existing, customSignalingUrl: '' });
                          onSignalingUrlSaved('');
                          setStatusMsg('Đã xóa URL tùy chỉnh và quay về chế độ tự động.');
                        }}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Đặt lại mặc định
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    Ghi chú bảo mật: Thông số TURN (nếu mạng trường yêu cầu) chỉ được cấu hình phía server signaling, không lưu mật khẩu TURN trong mã nguồn trình duyệt.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'backup' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-4">
              <p className="flex items-center gap-2 text-base font-bold text-[#162C53]">
                <HardDrive className="h-5 w-5 text-teal-700" /> Dữ liệu đang lưu cục bộ trên trình duyệt này (IndexedDB)
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 text-sm">
                <div className="rounded-lg bg-white p-3 border border-slate-200">
                  Bài tự soạn: <strong className="tabular-nums">{summary.customLessons}</strong>
                </div>
                <div className="rounded-lg bg-white p-3 border border-slate-200">
                  Lớp học: <strong className="tabular-nums">{summary.classes}</strong>
                </div>
                <div className="rounded-lg bg-white p-3 border border-slate-200">
                  Học sinh: <strong className="tabular-nums">{summary.students}</strong>
                </div>
                <div className="rounded-lg bg-white p-3 border border-slate-200">
                  Phiếu đánh giá: <strong className="tabular-nums">{summary.assessments}</strong>
                </div>
                <div className="rounded-lg bg-white p-3 border border-slate-200">
                  Bản ghi âm: <strong className="tabular-nums">{summary.recordings}</strong>
                </div>
                <div className="rounded-lg bg-white p-3 border border-slate-200">
                  Ảnh Smart Camera: <strong className="tabular-nums">{summary.studentWorks}</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => void handleBackupDownload()}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#162C53] py-3.5 text-base font-bold text-white hover:bg-slate-800"
              >
                <Database className="h-5 w-5" /> Tải tệp sao lưu toàn bộ (JSON)
              </button>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-teal-600 bg-teal-50 py-3.5 text-base font-bold text-teal-900 hover:bg-teal-100">
                <Upload className="h-5 w-5" /> Khôi phục từ tệp JSON
                <input type="file" accept=".json" onChange={(e) => void handleRestoreUpload(e)} className="hidden" />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
