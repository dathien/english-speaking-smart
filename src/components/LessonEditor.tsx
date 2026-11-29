import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Eye,
  FileDown,
  FileText,
  FileUp,
  ImagePlus,
  Images,
  Mic,
  Plus,
  Presentation,
  RotateCw,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CambridgeLevel, CambridgePart, Lesson } from '../types';
import { CAMBRIDGE_30_TOPICS } from '../data/cambridgeCurriculumData';
import { CAMBRIDGE_LEVELS_ORDER, LEVEL_META } from '../data/assets';
import { ASSET_REGISTRY } from '../data/assetManager';
import { useCambridge } from '../context/CambridgeContext';
import { SceneIllustration } from '../engines/IllustrationEngine';
import {
  exportLessonAsDocx,
  exportLessonAsJson,
  exportLessonAsPdf,
  exportLessonAsZip,
  importLessonFromFile,
} from '../engines/ImportExportEngine';
import { db } from '../engines/StorageEngine';

interface LessonEditorProps {
  allLessons: Lesson[];
  initialLesson?: Lesson | null;
  onLessonsChanged: () => Promise<void>;
  onPreviewLesson: (lesson: Lesson) => void;
  onPresentLesson: (lesson: Lesson) => void;
}

function createBlankLesson(defaultLevel: CambridgeLevel = 'pet'): Lesson {
  const now = Date.now();
  return {
    id: `custom-${now}`,
    programId: 'cambridge-english',
    code: `CUSTOM-${String(now).slice(-4)}`,
    title: 'My Custom Cambridge Lesson',
    titleVi: 'Bài giảng Cambridge giáo viên tự tạo',
    level: defaultLevel,
    cefrLevel: LEVEL_META[defaultLevel].cefr,
    part: 1,
    partLabel: LEVEL_META[defaultLevel].parts[1].title,
    topic: CAMBRIDGE_30_TOPICS[0].topicEn,
    durationMinutes: 30,
    objectives: [
      'Nhận diện và phát âm chính xác từ vựng chủ đề bài học.',
      'Trả lời trọn câu các câu hỏi theo chuẩn Cambridge English.',
    ],
    isOfficialExamFormat: true,
    materialCategory: 'original-practice',
    isCustom: true,
    originType: 'teacher-created',
    version: 1,
    createdAt: now,
    updatedAt: now,
    illustration: {
      sceneTheme: 'classroom',
      characterName: 'Minh',
      characterGender: 'boy',
      hairColor: '#2B2118',
      shirtColor: '#2563EB',
      secondaryColor: '#0D9488',
      props: ['book', 'pencil', 'bag', 'apple'],
      weather: 'sunny',
    },
    vocabulary: [
      {
        id: `v-${now}-1`,
        word: 'classroom',
        phonetic: '/ˈklɑːs.ruːm/',
        meaningVi: 'lớp học',
        example: 'There are twenty desks in my classroom.',
        objectKey: 'book',
      },
      {
        id: `v-${now}-2`,
        word: 'pencil',
        phonetic: '/ˈpen.səl/',
        meaningVi: 'bút chì',
        example: 'The yellow pencil is on the desk.',
        objectKey: 'pencil',
      },
    ],
    sentencePatterns: ['There is a ... on the ...', 'I can see ... in the picture.'],
    warmupPrompt: 'Look at the picture and name three things you can see.',
    warmupQuestions: ['What is your favourite thing in this picture?', 'Where is the book?'],
    pictureWalkQuestions: ['Who is in the picture?', 'What are they doing?'],
    questions: [
      {
        id: `q-${now}-1`,
        prompt: 'What can you see on the table?',
        hint: 'Use: There is / There are...',
        modelAnswer: 'There is a red book and a pencil on the table.',
        sentencePattern: 'There is a [noun] on the table.',
      },
    ],
    teacherGuide: [
      'Cho học sinh nghe phát âm mẫu trước khi luyện cặp.',
      'Khuyến khích học sinh trả lời đầy đủ chủ ngữ và vị ngữ.',
    ],
    assessmentCriteria: [
      'Nhận diện đúng từ vựng trọng tâm.',
      'Phát âm rõ ràng âm cuối.',
      'Phản xạ tự tin khi giáo viên hỏi thêm.',
    ],
    recapTasks: ['Nói lại 3 từ mới vừa học.', 'Đặt 1 câu mô tả bức tranh.'],
    timerSeconds: 120,
  };
}

export const LessonEditor: React.FC<LessonEditorProps> = ({
  allLessons,
  initialLesson,
  onLessonsChanged,
  onPreviewLesson,
  onPresentLesson,
}) => {
  const { level: currentCambridgeLevel, registerUnsavedGuard } = useCambridge();
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | CambridgeLevel>('all');
  const [draft, setDraft] = useState<Lesson>(() => {
    if (initialLesson) {
      return initialLesson.isCustom
        ? structuredClone(initialLesson)
        : {
            ...structuredClone(initialLesson),
            id: `custom-${Date.now()}`,
            code: `${initialLesson.code}-EDIT`,
            title: `${initialLesson.title} (Giáo viên chỉnh sửa)`,
            isCustom: true,
            originType: 'teacher-edited',
            version: (initialLesson.version || 1) + 1,
            updatedAt: Date.now(),
          };
    }
    return createBlankLesson(currentCambridgeLevel);
  });
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [pdfPages, setPdfPages] = useState<Array<{ pageNum: number; dataUrl: string; text: string }>>([]);
  const [imageRotation, setImageRotation] = useState(0);
  const [showAssetGallery, setShowAssetGallery] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const warnedSwitchRef = useRef(false);
  const initialRenderRef = useRef(true);

  useEffect(() => {
    if (initialRenderRef.current) {
      initialRenderRef.current = false;
      return;
    }
    setIsDirty(true);
    warnedSwitchRef.current = false;
  }, [draft]);

  useEffect(() => {
    registerUnsavedGuard(() => {
      if (!isDirty) return true;
      if (warnedSwitchRef.current) {
        warnedSwitchRef.current = false;
        setIsDirty(false);
        return true;
      }
      warnedSwitchRef.current = true;
      setErrorMessage(
        'Bạn có thay đổi bài giảng chưa lưu! Hãy bấm "Lưu bài học" trước, hoặc bấm chuyển khối lớp một lần nữa để bỏ qua thay đổi.',
      );
      return false;
    });
    return () => registerUnsavedGuard(null);
  }, [isDirty, registerUnsavedGuard]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allLessons
      .filter((l) => (levelFilter === 'all' ? true : l.level === levelFilter))
      .filter(
        (l) =>
          !q ||
          l.title.toLowerCase().includes(q) ||
          l.titleVi.toLowerCase().includes(q) ||
          l.code.toLowerCase().includes(q) ||
          l.topic.toLowerCase().includes(q)
      )
      .slice(0, 60);
  }, [allLessons, levelFilter, search]);

  const loadForEdit = (lesson: Lesson, forceCopy = false) => {
    setPdfPages([]);
    if (!lesson.isCustom || forceCopy) {
      setDraft({
        ...structuredClone(lesson),
        id: `custom-${Date.now()}`,
        code: `${lesson.code}-COPY`,
        title: `${lesson.title} (Bản sao của tôi)`,
        isCustom: true,
        updatedAt: Date.now(),
      });
      setStatusMessage(
        forceCopy || !lesson.isCustom
          ? 'Đã tạo bản sao riêng (Make My Own Copy). Bài học chuẩn của hệ thống luôn được giữ nguyên vẹn.'
          : 'Đã mở bài học để chỉnh sửa.'
      );
    } else {
      setDraft(structuredClone(lesson));
      setStatusMessage(`Đang chỉnh sửa bài tự soạn: ${lesson.title}`);
    }
    setErrorMessage('');
  };

  const handleSave = async () => {
    setErrorMessage('');
    if (!draft.title.trim()) {
      setErrorMessage('Vui lòng nhập tên bài học.');
      return;
    }
    const safePart: CambridgePart =
      draft.level === 'ket' && draft.part > 2 ? 2 : draft.part;
    const toSave: Lesson = {
      ...draft,
      part: safePart,
      cefrLevel: LEVEL_META[draft.level].cefr,
      isCustom: true,
      originType: draft.originType === 'teacher-edited' ? 'teacher-edited' : 'teacher-created',
      version: (draft.version || 0) + 1,
      partLabel: LEVEL_META[draft.level].parts[safePart].title,
      updatedAt: Date.now(),
    };
    await db.customLessons.put(toSave);
    setDraft(toSave);
    setIsDirty(false);
    warnedSwitchRef.current = false;
    await onLessonsChanged();
    setStatusMessage(`Đã lưu bài học (v${toSave.version}) vào thư viện cục bộ IndexedDB thành công!`);
  };

  const handleDeleteCustom = async (lessonId: string) => {
    await db.customLessons.delete(lessonId);
    await onLessonsChanged();
    if (draft.id === lessonId) {
      setDraft(createBlankLesson());
    }
    setStatusMessage('Đã xóa bài học tự soạn.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage('');
    setStatusMessage('Đang đọc và phân tích tệp tải lên...');
    try {
      const res = await importLessonFromFile(file);
      if (res.error) {
        setErrorMessage(res.error);
        setStatusMessage('');
        return;
      }
      if (res.lesson) {
        setDraft(res.lesson);
        setStatusMessage(`Đã nhập trọn gói bài học "${res.lesson.title}" từ ${file.name}. Bấm Lưu để thêm vào thư viện.`);
        return;
      }
      if (res.pdfPages && res.pdfPages.length > 0) {
        setPdfPages(res.pdfPages);
        setDraft((prev) => ({
          ...prev,
          illustration: { ...prev.illustration, customImageUrl: res.pdfPages![0].dataUrl },
          teacherGuide: res.extractedText
            ? [...prev.teacherGuide, `Nội dung trích xuất từ PDF: ${res.extractedText.slice(0, 300)}`]
            : prev.teacherGuide,
        }));
        setStatusMessage(
          `Đã nhập ${res.pdfPages.length} trang PDF. Chọn trang bên dưới để làm tranh trình chiếu (hỗ trợ trực tiếp PDF scan mà không bịa đáp án).`
        );
        return;
      }
      if (res.extractedImageDataUrl) {
        setDraft((prev) => ({
          ...prev,
          illustration: { ...prev.illustration, customImageUrl: res.extractedImageDataUrl },
        }));
        setStatusMessage(`Đã chèn ảnh minh họa từ tệp ${file.name}.`);
        return;
      }
      if (res.extractedText) {
        const lines = res.extractedText
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter((l) => l.length > 6);
        const importedQs = lines.slice(0, 6).map((line, idx) => ({
          id: `imp-q-${Date.now()}-${idx}`,
          prompt: line,
          hint: 'Gợi ý trả lời trọn câu bằng tiếng Anh',
          modelAnswer: 'Giáo viên nhập đáp án mẫu phù hợp trình độ lớp.',
          sentencePattern: draft.sentencePatterns[0] || 'I can see ...',
        }));
        setDraft((prev) => ({
          ...prev,
          questions: importedQs.length ? [...prev.questions, ...importedQs] : prev.questions,
        }));
        setStatusMessage(`Đã trích xuất văn bản từ ${file.name} và tạo ${importedQs.length} câu hỏi luyện nói.`);
      }
    } catch {
      setErrorMessage('Không thể đọc tệp này. Hãy kiểm tra định dạng tệp hợp lệ.');
      setStatusMessage('');
    }
    e.target.value = '';
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, audioDataUrl: reader.result as string }));
        setStatusMessage(`Đã gắn tệp âm thanh "${file.name}" vào bài giảng.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const rotateCustomImage = () => {
    const src = draft.illustration.customImageUrl;
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      setDraft((prev) => ({
        ...prev,
        illustration: { ...prev.illustration, customImageUrl: canvas.toDataURL('image/jpeg', 0.9) },
      }));
      setImageRotation((r) => (r + 90) % 360);
    };
    img.src = src;
  };

  const exportLessonExcel = () => {
    const wb = XLSX.utils.book_new();
    const vocabSheet = XLSX.utils.json_to_sheet(
      draft.vocabulary.map((v, i) => ({
        STT: i + 1,
        Word: v.word,
        Phonetic: v.phonetic,
        'Nghĩa tiếng Việt': v.meaningVi,
        Example: v.example,
      }))
    );
    const qSheet = XLSX.utils.json_to_sheet(
      draft.questions.map((q, i) => ({
        STT: i + 1,
        Question: q.prompt,
        Hint: q.hint,
        'Model Answer': q.modelAnswer,
        Pattern: q.sentencePattern,
      }))
    );
    XLSX.utils.book_append_sheet(wb, vocabSheet, 'Vocabulary');
    XLSX.utils.book_append_sheet(wb, qSheet, 'SpeakingQuestions');
    XLSX.writeFile(wb, `${draft.code || draft.id}.xlsx`);
  };

  const moveQuestion = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draft.questions.length) return;
    const next = [...draft.questions];
    [next[index], next[target]] = [next[target], next[index]];
    setDraft({ ...draft, questions: next });
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#162C53]">Trình soạn bài & Nhập/Xuất học liệu</h1>
          <p className="mt-1 text-base text-slate-600">
            Tạo bài giảng mới, nhân bản từ 144 bài chuẩn (Make My Own Copy), nhập PDF/DOCX/Ảnh/JSON/ZIP và xuất phiếu bài tập thực tế.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDraft(createBlankLesson());
              setPdfPages([]);
              setStatusMessage('Đã tạo khung bài học mới.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Plus className="h-5 w-5 text-teal-700" /> Tạo bài mới
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-4 py-2.5 text-base font-semibold text-teal-900 hover:bg-teal-100">
            <FileUp className="h-5 w-5" /> Nhập file (PDF/DOCX/Ảnh/JSON/ZIP)
            <input
              type="file"
              accept=".json,.zip,.pdf,.docx,.jpg,.jpeg,.png,.webp"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => void handleSave()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-5 py-2.5 text-base font-bold text-white hover:bg-orange-700"
          >
            <Save className="h-5 w-5" /> Lưu bài học
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-base font-medium text-teal-900">
          {statusMessage}
        </div>
      )}
      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-base font-medium text-red-800">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Library Browser (Choose Built-in to Copy or Custom to Edit) */}
        <aside className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-4 h-fit">
          <h2 className="text-lg font-bold text-[#162C53]">Thư viện bài học ({allLessons.length})</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên bài, mã bài, chủ đề..."
              className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-base"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['all', ...CAMBRIDGE_LEVELS_ORDER] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevelFilter(lv)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  levelFilter === lv ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {lv === 'all' ? 'Tất cả (7)' : LEVEL_META[lv].shortName}
              </button>
            ))}
          </div>

          <div className="max-h-[620px] space-y-2 overflow-y-auto pr-1">
            {filteredList.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-3 transition-colors ${
                  draft.id === item.id ? 'border-orange-400 bg-orange-50/50' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      {item.code} · {LEVEL_META[item.level].shortName} ·{' '}
                      {item.originType === 'teacher-created'
                        ? 'Giáo viên tự tạo'
                        : item.originType === 'teacher-edited' || item.isCustom
                          ? 'Giáo viên chỉnh sửa'
                          : 'Học liệu gốc'}
                    </p>
                    <p className="truncate text-base font-bold text-[#162C53]">{item.title}</p>
                    <p className="truncate text-sm text-slate-600">{item.titleVi}</p>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {item.isCustom ? (
                    <>
                      <button
                        type="button"
                        onClick={() => loadForEdit(item, false)}
                        className="rounded-lg bg-[#162C53] px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteCustom(item.id)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Xóa
                      </button>
                    </>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => loadForEdit(item, true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Copy className="h-3.5 w-3.5" /> Make My Own Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Right Editor Form */}
        <section className="space-y-6 lg:col-span-8">
          {/* Quick Preview / Present / Export Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onPreviewLesson(draft)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-base font-semibold text-white hover:bg-teal-700"
              >
                <Eye className="h-5 w-5" /> Xem trước bài học
              </button>
              <button
                type="button"
                onClick={() => onPresentLesson(draft)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#162C53] px-4 py-2 text-base font-semibold text-white hover:bg-slate-800"
              >
                <Presentation className="h-5 w-5" /> Trình chiếu ngay
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-semibold text-slate-600 mr-1">Xuất bài:</span>
              <button
                type="button"
                onClick={() => exportLessonAsJson(draft)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4" /> JSON
              </button>
              <button
                type="button"
                onClick={() => void exportLessonAsZip(draft)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4" /> ZIP
              </button>
              <button
                type="button"
                onClick={() => exportLessonAsPdf(draft)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <FileDown className="h-4 w-4" /> PDF
              </button>
              <button
                type="button"
                onClick={() => void exportLessonAsDocx(draft)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <FileText className="h-4 w-4" /> DOCX
              </button>
              <button
                type="button"
                onClick={exportLessonExcel}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <FileDown className="h-4 w-4" /> Excel
              </button>
            </div>
          </div>

          {/* 1. Core Metadata */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="text-xl font-bold text-[#162C53]">1. Thông tin bài học</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Tên bài học (Tiếng Anh)</label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700">Tiêu đề phụ (Tiếng Việt)</label>
                <input
                  type="text"
                  value={draft.titleVi}
                  onChange={(e) => setDraft({ ...draft, titleVi: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700">Cấp độ Cambridge (7 cấp độ)</label>
                <select
                  value={draft.level}
                  onChange={(e) => {
                    const nextLv = e.target.value as CambridgeLevel;
                    const nextPart: CambridgePart = nextLv === 'ket' && draft.part > 2 ? 2 : draft.part;
                    setDraft({ ...draft, level: nextLv, cefrLevel: LEVEL_META[nextLv].cefr, part: nextPart });
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base"
                >
                  {CAMBRIDGE_LEVELS_ORDER.map((lv) => (
                    <option key={lv} value={lv}>
                      {LEVEL_META[lv].name} ({LEVEL_META[lv].cefr})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  Phần thi ({draft.level === 'ket' ? 'KET: Part 1–2' : 'Part 1–4'})
                </label>
                <select
                  value={draft.part}
                  onChange={(e) => setDraft({ ...draft, part: Number(e.target.value) as CambridgePart })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base"
                >
                  <option value={1}>Part 1 — {LEVEL_META[draft.level].parts[1].titleVi}</option>
                  <option value={2}>Part 2 — {LEVEL_META[draft.level].parts[2].titleVi}</option>
                  {draft.level !== 'ket' && (
                    <>
                      <option value={3}>Part 3 — {LEVEL_META[draft.level].parts[3].titleVi}</option>
                      <option value={4}>Part 4 — {LEVEL_META[draft.level].parts[4].titleVi}</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700">Chủ đề Cambridge (30 Topics)</label>
                <select
                  value={draft.topic}
                  onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-base"
                >
                  {CAMBRIDGE_30_TOPICS.map((t) => (
                    <option key={t.topicEn} value={t.topicEn}>
                      {t.index}. {t.topicEn} ({t.topicVi})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Thời lượng (phút)</label>
                  <input
                    type="number"
                    min={5}
                    max={90}
                    value={draft.durationMinutes}
                    onChange={(e) => setDraft({ ...draft, durationMinutes: Number(e.target.value) || 30 })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Timer trình chiếu (giây)</label>
                  <input
                    type="number"
                    min={30}
                    max={900}
                    value={draft.timerSeconds || 120}
                    onChange={(e) => setDraft({ ...draft, timerSeconds: Number(e.target.value) || 120 })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-base"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Scene Visual, PDF Page Picker & Audio Attachment */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xl font-bold text-[#162C53]">2. Hình ảnh minh họa & Âm thanh bài học</h3>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  <ImagePlus className="h-4 w-4 text-teal-700" /> Thay ảnh (JPG/PNG/WebP)
                  <input type="file" accept="image/*" onChange={(e) => void handleImportFile(e)} className="hidden" />
                </label>
                {draft.illustration.customImageUrl && (
                  <>
                    <button
                      type="button"
                      onClick={rotateCustomImage}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold hover:bg-slate-50"
                    >
                      <RotateCw className="h-4 w-4" /> Xoay 90° ({imageRotation}°)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({ ...draft, illustration: { ...draft.illustration, customImageUrl: undefined } })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      Dùng tranh 2D mặc định
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setShowAssetGallery((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                    showAssetGallery
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Images className="h-4 w-4 text-indigo-600" /> Kho tranh chuẩn ({ASSET_REGISTRY.length})
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  <Upload className="h-4 w-4 text-orange-600" /> Tải file âm thanh
                  <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
                </label>
              </div>
            </div>

            {showAssetGallery && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-indigo-950">
                    Thư viện Học liệu chuẩn 16:9 (Asset Manager) — Chọn tranh để gán trực tiếp vào bài giảng:
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAssetGallery(false)}
                    className="text-xs font-bold text-indigo-700 hover:underline"
                  >
                    Thu gọn
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {ASSET_REGISTRY.map((asset) => {
                    const selected = draft.illustration.customImageUrl === asset.path;
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => {
                          setDraft({
                            ...draft,
                            illustration: { ...draft.illustration, customImageUrl: asset.path },
                          });
                          setStatusMessage(`Đã gán hình minh họa "${asset.nameVi}" từ Kho Học liệu.`);
                        }}
                        className={`group text-left rounded-xl border-2 overflow-hidden bg-white transition-all ${
                          selected ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-indigo-400'
                        }`}
                      >
                        <div className="aspect-video w-full overflow-hidden bg-slate-100">
                          <img
                            src={asset.path}
                            alt={asset.nameVi}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="p-2">
                          <p className="text-xs font-bold text-slate-800 line-clamp-1">{asset.nameVi}</p>
                          <p className="text-[11px] text-slate-500 line-clamp-1">{asset.topic}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="max-w-xl">
              <SceneIllustration spec={draft.illustration} />
            </div>

            {pdfPages.length > 0 && (
              <div className="space-y-2 rounded-xl border border-teal-200 bg-teal-50/60 p-3">
                <p className="text-sm font-bold text-teal-900">Chọn trang PDF để dùng làm tranh chính:</p>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {pdfPages.map((pg) => (
                    <button
                      key={pg.pageNum}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          illustration: { ...draft.illustration, customImageUrl: pg.dataUrl },
                        })
                      }
                      className={`shrink-0 rounded-lg border-2 p-1 bg-white ${
                        draft.illustration.customImageUrl === pg.dataUrl ? 'border-orange-500' : 'border-slate-200'
                      }`}
                    >
                      <img src={pg.dataUrl} alt={`Trang ${pg.pageNum}`} className="h-24 w-32 object-cover rounded" />
                      <p className="mt-1 text-center text-xs font-bold text-slate-700">Trang {pg.pageNum}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {draft.audioDataUrl && (
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <Mic className="h-5 w-5 text-teal-700" />
                <audio controls src={draft.audioDataUrl} className="h-9 flex-1" />
                <button
                  type="button"
                  onClick={() => setDraft({ ...draft, audioDataUrl: undefined })}
                  className="text-sm font-semibold text-red-700 hover:underline"
                >
                  Gỡ âm thanh
                </button>
              </div>
            )}
          </div>

          {/* 3. Vocabulary Editor */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#162C53]">3. Từ vựng trọng tâm ({draft.vocabulary.length})</h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    vocabulary: [
                      ...draft.vocabulary,
                      {
                        id: `v-${Date.now()}`,
                        word: 'new word',
                        phonetic: '/njuː wɜːd/',
                        meaningVi: 'từ mới',
                        example: 'This is a new word.',
                        objectKey: 'book',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-teal-700"
              >
                <Plus className="h-4 w-4" /> Thêm từ vựng
              </button>
            </div>
            <div className="space-y-3">
              {draft.vocabulary.map((v, idx) => (
                <div key={v.id} className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-[#FAF9F6] p-3 sm:grid-cols-12">
                  <input
                    type="text"
                    value={v.word}
                    onChange={(e) => {
                      const next = [...draft.vocabulary];
                      next[idx] = { ...v, word: e.target.value };
                      setDraft({ ...draft, vocabulary: next });
                    }}
                    placeholder="Word"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-base font-semibold sm:col-span-3"
                  />
                  <input
                    type="text"
                    value={v.phonetic}
                    onChange={(e) => {
                      const next = [...draft.vocabulary];
                      next[idx] = { ...v, phonetic: e.target.value };
                      setDraft({ ...draft, vocabulary: next });
                    }}
                    placeholder="/phonetic/"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={v.meaningVi}
                    onChange={(e) => {
                      const next = [...draft.vocabulary];
                      next[idx] = { ...v, meaningVi: e.target.value };
                      setDraft({ ...draft, vocabulary: next });
                    }}
                    placeholder="Nghĩa tiếng Việt"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-base sm:col-span-3"
                  />
                  <input
                    type="text"
                    value={v.example}
                    onChange={(e) => {
                      const next = [...draft.vocabulary];
                      next[idx] = { ...v, example: e.target.value };
                      setDraft({ ...draft, vocabulary: next });
                    }}
                    placeholder="Ví dụ tiếng Anh"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm sm:col-span-3"
                  />
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, vocabulary: draft.vocabulary.filter((_, i) => i !== idx) })}
                    className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 sm:col-span-1"
                    title="Xóa từ"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Speaking Questions & Reordering */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#162C53]">4. Câu hỏi luyện nói, gợi ý & đáp án mẫu ({draft.questions.length})</h3>
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    questions: [
                      ...draft.questions,
                      {
                        id: `q-${Date.now()}`,
                        prompt: 'What is happening in the picture?',
                        hint: 'Use Present Continuous: He/She is ...-ing.',
                        modelAnswer: 'The children are playing happily in the park.',
                        sentencePattern: 'He/She is [verb-ing] ...',
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-orange-700"
              >
                <Plus className="h-4 w-4" /> Thêm câu hỏi
              </button>
            </div>
            <div className="space-y-3">
              {draft.questions.map((q, idx) => (
                <div key={q.id} className="space-y-2 rounded-xl border border-slate-200 bg-[#FAF9F6] p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#162C53]">Câu hỏi #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveQuestion(idx, -1)}
                        disabled={idx === 0}
                        className="rounded border border-slate-300 bg-white p-1 hover:bg-slate-100 disabled:opacity-40"
                        title="Đưa lên trên"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQuestion(idx, 1)}
                        disabled={idx === draft.questions.length - 1}
                        className="rounded border border-slate-300 bg-white p-1 hover:bg-slate-100 disabled:opacity-40"
                        title="Đưa xuống dưới"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDraft({ ...draft, questions: draft.questions.filter((_, i) => i !== idx) })}
                        className="rounded border border-red-200 bg-white p-1 text-red-600 hover:bg-red-50"
                        title="Xóa câu hỏi"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={q.prompt}
                    onChange={(e) => {
                      const next = [...draft.questions];
                      next[idx] = { ...q, prompt: e.target.value };
                      setDraft({ ...draft, questions: next });
                    }}
                    placeholder="Câu hỏi tiếng Anh"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-semibold"
                  />
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={q.hint}
                      onChange={(e) => {
                        const next = [...draft.questions];
                        next[idx] = { ...q, hint: e.target.value };
                        setDraft({ ...draft, questions: next });
                      }}
                      placeholder="Gợi ý (Hint)"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      value={q.sentencePattern}
                      onChange={(e) => {
                        const next = [...draft.questions];
                        next[idx] = { ...q, sentencePattern: e.target.value };
                        setDraft({ ...draft, questions: next });
                      }}
                      placeholder="Mẫu câu (Sentence Pattern)"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    value={q.modelAnswer}
                    onChange={(e) => {
                      const next = [...draft.questions];
                      next[idx] = { ...q, modelAnswer: e.target.value };
                      setDraft({ ...draft, questions: next });
                    }}
                    placeholder="Đáp án mẫu (Model Answer)"
                    className="w-full rounded-lg border border-emerald-200 bg-emerald-50/40 px-3 py-1.5 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 5. Teacher Notes & Assessment Criteria */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h3 className="text-xl font-bold text-[#162C53]">5. Ghi chú giáo viên & Tiêu chí đánh giá</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Ghi chú tổ chức lớp (mỗi dòng 1 ý)</label>
                <textarea
                  rows={4}
                  value={draft.teacherGuide.join('\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      teacherGuide: e.target.value.split('\n').filter((s) => s.trim().length > 0),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700">Tiêu chí đánh giá (mỗi dòng 1 ý)</label>
                <textarea
                  rows={4}
                  value={draft.assessmentCriteria.join('\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      assessmentCriteria: e.target.value.split('\n').filter((s) => s.trim().length > 0),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-base"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
