import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  Camera,
  ClipboardCheck,
  Database,
  Download,
  Edit3,
  Eye,
  FileArchive,
  FileCheck2,
  FileSpreadsheet,
  FileUp,
  HelpCircle,
  Images,
  Laptop,
  Package,
  PenTool,
  Presentation,
  RefreshCw,
  Search,
  Shuffle,
  Smartphone,
  Upload,
  Video,
  Volume2,
  WifiOff,
} from 'lucide-react';
import type { Lesson, LessonStage } from '../types';
import { LEVEL_META } from '../data/assets';
import { filterAssets } from '../data/assetManager';
import { useCambridge } from '../context/CambridgeContext';
import { exportLessonAsJson, importLessonFromFile } from '../engines/ImportExportEngine';
import { db } from '../engines/StorageEngine';
import { speakText } from '../engines/SpeakingEngine';
import { LessonEditor } from './LessonEditor';
import { UserGuide } from './UserGuide';
import { ScormLmsStudio, type ScormStudioTab } from './ScormLmsStudio';
import { SmartCameraStudio } from '../engines/SmartCameraStudio';
import { LiveCameraStudio } from '../engines/LiveCameraStudio';
import type { ScormVersion } from '../engines/ScormEngine';
import type { SettingsModalTab } from './PWAInstallModal';

export type TeacherToolSection =
  | 'overview'
  | 'editor'
  | 'assets'
  | 'present'
  | 'smart-camera'
  | 'live-camera'
  | 'scorm'
  | 'guide';

export type TeacherToolGroupAnchor =
  | 'all'
  | 'authoring'
  | 'presentation'
  | 'assessment'
  | 'scorm-lms'
  | 'data';

interface TeacherToolsHubProps {
  allLessons: Lesson[];
  initialSection?: TeacherToolSection;
  activeGroupFilter: TeacherToolGroupAnchor;
  editorTargetLesson: Lesson | null;
  ttsAccent: 'en-GB' | 'en-US';
  ttsRate: number;
  onChangeSection: (section: TeacherToolSection) => void;
  onSelectEditorLesson: (lesson: Lesson | null) => void;
  onLessonsChanged: () => Promise<void>;
  onPreviewLesson: (lesson: Lesson) => void;
  onPresentLesson: (lesson: Lesson, stage?: LessonStage) => void;
  onOpenRemote: (laptopTest: boolean) => void;
  onOpenExamTab: (tab: 'mock-test' | 'bank' | 'generator' | 'validator') => void;
  onOpenClassroomGrading: () => void;
  onOpenPwaModal: (tab: SettingsModalTab) => void;
}

interface ToolCardItem {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  actionLabel: string;
  onClick: () => void;
}

interface ToolGroupDef {
  id: Exclude<TeacherToolGroupAnchor, 'all'>;
  title: string;
  subtitle: string;
  tools: ToolCardItem[];
}

export const TeacherToolsHub: React.FC<TeacherToolsHubProps> = ({
  allLessons,
  initialSection = 'overview',
  activeGroupFilter,
  editorTargetLesson,
  ttsAccent,
  ttsRate,
  onChangeSection,
  onSelectEditorLesson,
  onLessonsChanged,
  onPreviewLesson,
  onPresentLesson,
  onOpenRemote,
  onOpenExamTab,
  onOpenClassroomGrading,
  onOpenPwaModal,
}) => {
  const { level } = useCambridge();
  const levelMeta = LEVEL_META[level];

  const [scormTab, setScormTab] = useState<ScormStudioTab>('export');
  const [scormVersion, setScormVersion] = useState<ScormVersion>('1.2');
  const [assetSearch, setAssetSearch] = useState('');
  const [importNotice, setImportNotice] = useState('');
  const [audioTestText, setAudioTestText] = useState(
    'Good morning class! Today we are practising Cambridge speaking skills together.',
  );

  const filteredAssets = useMemo(
    () => filterAssets({ level, search: assetSearch }),
    [level, assetSearch],
  );

  const handleQuickImportLesson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await importLessonFromFile(file);
      if (result.error) {
        setImportNotice(result.error);
        e.target.value = '';
        return;
      }

      let readyLesson: Lesson;
      if (result.lesson) {
        readyLesson = {
          ...result.lesson,
          isCustom: true,
          originType: 'teacher-created',
          updatedAt: Date.now(),
        };
      } else {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Imported Cambridge Lesson';
        const snippet = (result.extractedText || '').slice(0, 260).trim();
        readyLesson = {
          id: `imported-${Date.now()}`,
          programId: 'cambridge-english',
          code: `IMP-${level.toUpperCase()}-${String(Date.now()).slice(-4)}`,
          title: cleanTitle,
          titleVi: `Học liệu nhập từ ${file.name}`,
          level,
          cefrLevel: levelMeta.cefr,
          part: 1,
          partLabel: `${levelMeta.shortName} · Imported Material`,
          topic: 'School',
          durationMinutes: 35,
          objectives: [
            `Practice Cambridge ${levelMeta.shortName} speaking & vocabulary from imported material`,
            'Use complete sentences and clear pronunciation in pair interaction',
          ],
          isOfficialExamFormat: false,
          materialCategory: 'supplementary',
          isCustom: true,
          originType: 'teacher-created',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          illustration: {
            sceneTheme: 'classroom',
            characterName: 'Minh',
            characterGender: 'boy',
            hairColor: '#1E293B',
            shirtColor: '#2563EB',
            secondaryColor: '#F59E0B',
            props: ['book', 'board'],
            weather: 'sunny',
            customImageUrl: result.extractedImageDataUrl,
          },
          vocabulary: [
            {
              id: `v-${Date.now()}-1`,
              word: 'classroom',
              phonetic: '/ˈklɑːsruːm/',
              meaningVi: 'phòng học',
              example: 'We are discussing our lesson in the classroom.',
              objectKey: 'classroom',
            },
          ],
          sentencePatterns: ['In this picture, I can see...', 'I would like to talk about...'],
          warmupPrompt: snippet || `Explore the imported material "${cleanTitle}" and discuss key details.`,
          warmupQuestions: ['What can you see in this lesson material?', 'Which new words stand out to you?'],
          pictureWalkQuestions: ['Describe the main scene or topic in 2–3 sentences.'],
          questions: [
            {
              id: `q-${Date.now()}-1`,
              prompt: snippet ? `Read and discuss: ${snippet}` : `Talk about ${cleanTitle} in your own words.`,
              hint: 'Use full sentences and connect ideas with because / so / however.',
              modelAnswer: 'This material introduces key vocabulary and ideas that we can use in daily communication.',
            },
          ],
          teacherGuide: ['Review imported content, add custom vocabulary cards, and launch Presentation Studio.'],
          assessmentCriteria: ['Vocabulary', 'Grammar', 'Pronunciation', 'Fluency'],
          recapTasks: ['Summarize 3 main takeaways from the lesson.'],
        };
      }

      await db.customLessons.put(readyLesson);
      await onLessonsChanged();
      setImportNotice(`Đã nhập thành công bài giảng "${readyLesson.title}" vào kho học liệu cục bộ.`);
      onSelectEditorLesson(readyLesson);
      onChangeSection('editor');
    } catch {
      setImportNotice('Không thể nhập tệp. Hãy sử dụng tệp JSON, DOCX, PDF, ảnh hoặc ZIP học liệu hợp lệ.');
    }
    e.target.value = '';
  };

  const openScormWith = (tab: ScormStudioTab, version: ScormVersion = '1.2') => {
    setScormTab(tab);
    setScormVersion(version);
    onChangeSection('scorm');
  };

  const toolGroups: ToolGroupDef[] = useMemo(
    () => [
      {
        id: 'authoring',
        title: '1. Soạn và quản lý học liệu',
        subtitle: 'Tạo bài giảng Cambridge 7 cấp độ, chỉnh sửa bài gốc và quản lý kho ảnh/âm thanh chuẩn 16:9.',
        tools: [
          {
            id: 'create-lesson',
            title: 'Soạn bài',
            description: 'Tạo bài giảng Cambridge mới theo đúng cấu trúc cấp độ và chủ đề đang chọn.',
            icon: Edit3,
            actionLabel: 'Tạo bài mới',
            onClick: () => {
              onSelectEditorLesson(null);
              onChangeSection('editor');
            },
          },
          {
            id: 'edit-lesson',
            title: 'Chỉnh sửa học liệu',
            description: 'Nhân bản (Make My Own Copy) và chỉnh sửa an toàn mà không làm hỏng bài gốc.',
            icon: PenTool,
            actionLabel: 'Mở trình chỉnh sửa',
            onClick: () => {
              onSelectEditorLesson(allLessons.find((l) => l.level === level) || allLessons[0] || null);
              onChangeSection('editor');
            },
          },
          {
            id: 'question-bank',
            title: 'Ngân hàng câu hỏi',
            description: 'Tra cứu và lọc câu hỏi 7 cấp độ Cambridge theo kỹ năng và phần thi.',
            icon: BookOpen,
            actionLabel: 'Mở ngân hàng',
            onClick: () => onOpenExamTab('bank'),
          },
          {
            id: 'media-manager',
            title: 'Quản lý hình ảnh và âm thanh',
            description: 'Duyệt kho hình minh họa 16:9 sắc nét và kiểm thử giọng đọc tiếng Anh UK/US.',
            icon: Images,
            actionLabel: 'Mở kho media',
            onClick: () => onChangeSection('assets'),
          },
        ],
      },
      {
        id: 'presentation',
        title: '2. Trình chiếu thông minh',
        subtitle: 'Biến màn hình máy chiếu/TV thành bảng tương tác kèm điều khiển từ xa và soi vở trực tiếp.',
        tools: [
          {
            id: 'presentation-studio',
            title: 'Presentation Studio',
            description: 'Trình chiếu 16:9 chữ lớn, phóng to, bút vẽ, laser, đồng hồ và gọi học sinh.',
            icon: Presentation,
            actionLabel: 'Mở trình chiếu',
            onClick: () => onChangeSection('present'),
          },
          {
            id: 'phone-remote',
            title: 'Điều khiển điện thoại',
            description: 'Kết nối điện thoại thật bằng mã QR / WebRTC để điều khiển lớp từ xa.',
            icon: Smartphone,
            actionLabel: 'Mở điều khiển',
            onClick: () => onOpenRemote(false),
          },
          {
            id: 'laptop-test',
            title: 'Kiểm thử trên laptop',
            description: 'Mở tab điều khiển cùng máy tính qua BroadcastChannel để tập giảng nhanh.',
            icon: Laptop,
            actionLabel: 'Mở chế độ thử',
            onClick: () => onOpenRemote(true),
          },
          {
            id: 'smart-camera',
            title: 'Smart Camera',
            description: 'Chụp ảnh bài làm học sinh, cân chỉnh ánh sáng, xoay cắt và giữ nguyên ảnh gốc.',
            icon: Camera,
            actionLabel: 'Mở Smart Camera',
            onClick: () => onChangeSection('smart-camera'),
          },
          {
            id: 'live-camera',
            title: 'Live Camera',
            description: 'Soi vở trực tiếp như máy chiếu vật thể và đóng băng khung hình để nhận xét.',
            icon: Video,
            actionLabel: 'Mở Live Camera',
            onClick: () => onChangeSection('live-camera'),
          },
          {
            id: 'photo-correction',
            title: 'Chụp và chữa bài',
            description: 'Khoanh lỗi trực tiếp bằng bút màu, ẩn tên học sinh và so sánh nhiều bài.',
            icon: PenTool,
            actionLabel: 'Mở bảng chữa bài',
            onClick: () => onChangeSection('smart-camera'),
          },
        ],
      },
      {
        id: 'assessment',
        title: '3. Kiểm tra và luyện thi',
        subtitle: 'Tạo đề kiểm tra Cambridge, trộn đề giữ nguyên ngữ cảnh đoạn đọc/nghe và chấm Rubric.',
        tools: [
          {
            id: 'exam-builder',
            title: 'Tạo đề',
            description: 'Lắp ráp đề luyện tập Cambridge theo cấp độ, kỹ năng và xuất Word/PDF/Excel.',
            icon: ClipboardCheck,
            actionLabel: 'Tạo đề mới',
            onClick: () => onOpenExamTab('generator'),
          },
          {
            id: 'exam-shuffle',
            title: 'Trộn đề',
            description: 'Tự động đảo đề thông minh nhưng vẫn giữ nguyên nhóm câu cùng đoạn đọc/nghe.',
            icon: Shuffle,
            actionLabel: 'Trộn đề ngay',
            onClick: () => onOpenExamTab('generator'),
          },
          {
            id: 'exam-manager',
            title: 'Quản lý đề',
            description: 'Kiểm định chất lượng dữ liệu đề thi, đáp án và sửa nhanh bài học lỗi.',
            icon: FileCheck2,
            actionLabel: 'Kiểm định đề',
            onClick: () => onOpenExamTab('validator'),
          },
          {
            id: 'rubric-grading',
            title: 'Chấm bài',
            description: 'Chấm điểm Speaking theo tiêu chí Cambridge Rubric và lưu nhận xét từng em.',
            icon: Award,
            actionLabel: 'Mở bảng chấm',
            onClick: onOpenClassroomGrading,
          },
          {
            id: 'cambridge-mock',
            title: 'Cambridge Mock Test',
            description: 'Tổ chức thi thử bấm giờ cho cả 7 cấp độ Starters, Movers, Flyers, KET, PET, FCE, CAE.',
            icon: BookOpen,
            actionLabel: 'Vào thi thử',
            onClick: () => onOpenExamTab('mock-test'),
          },
        ],
      },
      {
        id: 'scorm-lms',
        title: '4. SCORM và LMS',
        subtitle: 'Xuất gói SCORM 1.2 / 2004 chuẩn quốc tế, kiểm tra manifest, xem trước và theo dõi kết quả LMS.',
        tools: [
          {
            id: 'scorm-12',
            title: 'Xuất SCORM 1.2',
            description: 'Đóng gói bài học Cambridge thành tệp ZIP chuẩn ADL SCORM 1.2 chạy trên Moodle/LMS.',
            icon: Package,
            actionLabel: 'Xuất SCORM 1.2',
            onClick: () => openScormWith('export', '1.2'),
          },
          {
            id: 'scorm-2004',
            title: 'Xuất SCORM 2004',
            description: 'Đóng gói bài học chuẩn SCORM 2004 4th Edition kèm sequencing và mastery score.',
            icon: FileArchive,
            actionLabel: 'Xuất SCORM 2004',
            onClick: () => openScormWith('export', '2004'),
          },
          {
            id: 'scorm-validate',
            title: 'Kiểm tra gói SCORM',
            description: 'Quét tệp ZIP để xác minh imsmanifest.xml, phiên bản và tệp khởi chạy href.',
            icon: FileCheck2,
            actionLabel: 'Kiểm tra ZIP',
            onClick: () => openScormWith('validate'),
          },
          {
            id: 'scorm-preview',
            title: 'Xem trước học liệu',
            description: 'Chạy thử trực tiếp gói bài giảng SCORM kèm nhật ký giao tiếp API ngay trên trình duyệt.',
            icon: Eye,
            actionLabel: 'Xem trước SCO',
            onClick: () => openScormWith('preview'),
          },
          {
            id: 'learning-analytics',
            title: 'Theo dõi kết quả học tập',
            description: 'Tổng hợp tiến độ hoàn thành bài, điểm luyện tập trung bình và ghi âm của học sinh.',
            icon: BarChart3,
            actionLabel: 'Xem phân tích',
            onClick: () => openScormWith('analytics'),
          },
          {
            id: 'lms-export',
            title: 'Báo cáo LMS',
            description: 'Xuất bảng điểm và trạng thái hoàn thành định dạng CSV/JSON chuẩn cho LMS.',
            icon: FileSpreadsheet,
            actionLabel: 'Xuất báo cáo',
            onClick: () => openScormWith('analytics'),
          },
          {
            id: 'lms-import',
            title: 'Nhập báo cáo LMS',
            description: 'Tải lên tệp báo cáo CSV hoặc JSON từ Moodle/Canvas để tổng hợp trong ứng dụng.',
            icon: FileUp,
            actionLabel: 'Nhập báo cáo',
            onClick: () => openScormWith('analytics'),
          },
        ],
      },
      {
        id: 'data',
        title: '5. Quản lý dữ liệu',
        subtitle: 'Nhập/xuất học liệu rời, sao lưu toàn bộ IndexedDB và quản lý gói học liệu dùng Offline.',
        tools: [
          {
            id: 'import-material',
            title: 'Nhập học liệu',
            description: 'Nhập trực tiếp bài giảng từ JSON, DOCX hoặc ZIP vào thư viện giáo viên.',
            icon: Upload,
            actionLabel: 'Chọn tệp nhập',
            onClick: () => {
              const input = document.getElementById('teacher-quick-import-input') as HTMLInputElement | null;
              input?.click();
            },
          },
          {
            id: 'export-material',
            title: 'Xuất học liệu',
            description: 'Xuất nhanh bài giảng hiện tại ra tệp JSON để chia sẻ với đồng nghiệp.',
            icon: Download,
            actionLabel: 'Xuất bài mẫu JSON',
            onClick: () => {
              const target = allLessons.find((l) => l.level === level) || allLessons[0];
              if (target) {
                exportLessonAsJson(target);
                setImportNotice(`Đã xuất bài giảng "${target.title}" ra tệp JSON.`);
              }
            },
          },
          {
            id: 'backup-all',
            title: 'Sao lưu',
            description: 'Tạo bản sao lưu toàn bộ lớp học, học sinh, bài soạn và đánh giá dạng JSON.',
            icon: Database,
            actionLabel: 'Mở sao lưu',
            onClick: () => onOpenPwaModal('backup'),
          },
          {
            id: 'restore-all',
            title: 'Khôi phục',
            description: 'Phục hồi dữ liệu lớp học và học liệu giáo viên từ tệp sao lưu an toàn.',
            icon: RefreshCw,
            actionLabel: 'Khôi phục dữ liệu',
            onClick: () => onOpenPwaModal('backup'),
          },
          {
            id: 'offline-manager',
            title: 'Quản lý dữ liệu Offline',
            description: 'Cài đặt PWA và chọn tải sẵn gói học liệu Cambridge theo từng cấp độ dùng khi mất mạng.',
            icon: WifiOff,
            actionLabel: 'Quản lý Offline',
            onClick: () => onOpenPwaModal('install'),
          },
        ],
      },
    ],
    [
      allLessons,
      level,
      onChangeSection,
      onOpenClassroomGrading,
      onOpenExamTab,
      onOpenPwaModal,
      onOpenRemote,
      onSelectEditorLesson,
    ],
  );

  const visibleGroups = useMemo(() => {
    if (activeGroupFilter === 'all') return toolGroups;
    return toolGroups.filter((g) => g.id === activeGroupFilter);
  }, [activeGroupFilter, toolGroups]);

  // Sub-views (when a specific interactive teacher tool is open)
  if (initialSection !== 'overview') {
    const sectionTitles: Record<Exclude<TeacherToolSection, 'overview'>, string> = {
      editor: 'Soạn & Chỉnh sửa bài giảng Cambridge (7 cấp độ)',
      assets: 'Quản lý Hình ảnh 16:9 & Âm thanh Cambridge',
      present: 'Presentation Studio – Chọn bài trình chiếu 16:9',
      'smart-camera': 'Smart Camera – Chụp & Chữa bài học sinh',
      'live-camera': 'Live Camera – Máy soi vật thể trực tiếp',
      scorm: 'Trung tâm SCORM 1.2 / 2004 & Báo cáo LMS',
      guide: 'Hướng dẫn sử dụng ENGLISH SMART',
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onChangeSection('overview')}
              className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[15px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
            >
              <ArrowLeft className="h-[18px] w-[18px]" />
              <span>Tổng quan Công cụ GV</span>
            </button>
            <h1 className="text-xl font-extrabold text-[#162C53] dark:text-white">
              {sectionTitles[initialSection]}
            </h1>
          </div>
        </div>

        {initialSection === 'editor' && (
          <LessonEditor
            allLessons={allLessons}
            initialLesson={editorTargetLesson}
            onLessonsChanged={onLessonsChanged}
            onPreviewLesson={onPreviewLesson}
            onPresentLesson={(l) => onPresentLesson(l, 'speaking')}
          />
        )}

        {initialSection === 'assets' && (
          <div className="space-y-6">
            {/* Audio / TTS Tester */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
              <h2 className="text-lg font-extrabold text-[#162C53] dark:text-white flex items-center gap-2">
                <Volume2 className="h-5 w-5 text-indigo-600" />
                Kiểm thử phát âm &amp; Âm thanh giảng dạy (Web Speech API)
              </h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={audioTestText}
                  onChange={(e) => setAudioTestText(e.target.value)}
                  className="flex-1 min-h-[44px] rounded-[10px] border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 text-[15px]"
                />
                <button
                  type="button"
                  onClick={() => speakText(audioTestText, { lang: ttsAccent, rate: ttsRate })}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] bg-[#162C53] text-[15px] font-bold text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  <Volume2 className="h-[18px] w-[18px]" /> Nghe đọc mẫu ({ttsAccent === 'en-GB' ? 'UK' : 'US'})
                </button>
              </div>
            </div>

            {/* 16:9 Cambridge Image Library */}
            <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#162C53] dark:text-white">
                    Kho Hình ảnh Học liệu Cambridge chuẩn 16:9 ({filteredAssets.length} ảnh cho {levelMeta.shortName})
                  </h2>
                  <p className="text-[15px] text-slate-600 dark:text-slate-300">
                    Hình minh họa lưu cục bộ trong dự án, sắc nét cho màn chiếu lớp học và hoạt động Offline.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={assetSearch}
                    onChange={(e) => setAssetSearch(e.target.value)}
                    placeholder="Lọc theo chủ đề ảnh..."
                    className="w-full min-h-[42px] rounded-[10px] border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-3 text-[15px]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60"
                  >
                    <div className="aspect-video bg-slate-200 dark:bg-slate-800">
                      <img
                        src={asset.path}
                        alt={asset.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-3.5 space-y-1">
                      <p className="text-[15px] font-bold text-slate-900 dark:text-white line-clamp-1">
                        {asset.name}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {asset.nameVi}
                      </p>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {asset.topic}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {initialSection === 'present' && (
          <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-[#162C53] dark:text-white">
                  Trình chiếu Lớp học 16:9 (Presentation Studio)
                </h2>
                <p className="text-[15px] text-slate-600 dark:text-slate-300">
                  Mở chế độ trình chiếu cỡ chữ lớn trên máy chiếu/TV với bút vẽ, laser, đồng hồ, gọi học sinh và kết nối điện thoại.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onPresentLesson(allLessons[0], 'speaking')}
                className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] bg-[#162C53] px-5 text-[15px] font-bold text-white hover:bg-slate-800 whitespace-nowrap"
              >
                <Presentation className="h-5 w-5" /> Mở nhanh Trình chiếu
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {allLessons.slice(0, 12).map((l) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {l.code} · {LEVEL_META[l.level].shortName}
                    </p>
                    <p className="truncate text-[15px] font-bold text-slate-900 dark:text-white">
                      {l.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPresentLesson(l, 'speaking')}
                    className="shrink-0 min-h-[40px] rounded-[10px] bg-indigo-600 px-3.5 text-[15px] font-bold text-white hover:bg-indigo-700 whitespace-nowrap"
                  >
                    Trình chiếu
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {initialSection === 'smart-camera' && <SmartCameraStudio />}

        {initialSection === 'live-camera' && <LiveCameraStudio />}

        {initialSection === 'scorm' && (
          <ScormLmsStudio initialTab={scormTab} initialVersion={scormVersion} />
        )}

        {initialSection === 'guide' && <UserGuide />}
      </div>
    );
  }

  // Overview Dashboard: Clean 5-Group CSS Grid of all Teacher Tools
  return (
    <div className="space-y-8">
      <input
        id="teacher-quick-import-input"
        type="file"
        accept=".json,.docx,.zip"
        onChange={(e) => void handleQuickImportLesson(e)}
        className="hidden"
      />

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
        <div className="space-y-1">
          <p className="text-[14px] font-bold text-indigo-600 dark:text-indigo-400">
            Công cụ Giáo viên · Cấp độ đang chọn: {levelMeta.shortName} – {levelMeta.cefr}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#162C53] dark:text-white">
            Trung tâm Công cụ Giảng dạy Cambridge
          </h1>
          <p className="text-[15px] text-slate-600 dark:text-slate-300 max-w-3xl">
            Toàn bộ công cụ soạn bài, trình chiếu thông minh, kiểm tra luyện thi, đóng gói SCORM 1.2/2004, phân tích học tập LMS và quản lý dữ liệu được tổ chức khoa học thành 5 nhóm chức năng thực tế.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onChangeSection('guide')}
          className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[15px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
        >
          <HelpCircle className="h-[18px] w-[18px]" />
          <span>Hướng dẫn sử dụng</span>
        </button>
      </div>

      {importNotice && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-[15px] font-semibold text-emerald-900 dark:text-emerald-200">
          {importNotice}
        </div>
      )}

      {/* 5 Organized Groups (CSS Grid) */}
      <div className="space-y-8">
        {visibleGroups.map((group) => (
          <section key={group.id} className="space-y-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#162C53] dark:text-white">
                {group.title}
              </h2>
              <p className="text-[15px] text-slate-600 dark:text-slate-400">{group.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {group.tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={tool.onClick}
                    className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 text-left transition hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <div className="space-y-2.5">
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] bg-slate-100 dark:bg-slate-800 text-[#162C53] dark:text-indigo-300 group-hover:bg-[#162C53] group-hover:text-white dark:group-hover:bg-indigo-600 transition">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-[17px] font-extrabold text-slate-900 dark:text-white">
                        {tool.title}
                      </h3>
                      <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                    <span className="text-[15px] font-bold text-indigo-700 dark:text-indigo-400 group-hover:underline">
                      {tool.actionLabel} →
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
