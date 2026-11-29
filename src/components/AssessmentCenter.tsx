import React, { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  Layers,
  Shuffle,
  Sparkles,
  Table2,
} from 'lucide-react';
import type { CognitiveLevel, Lesson, QuestionBankItem, SkillType } from '../types';
import { useGrade } from '../context/GradeContext';
import { getGradeLabel } from '../data/assets';
import { K12_CURRICULUM_UNITS } from '../data/curriculumK12Data';
import { MockTestCenter } from './MockTestCenter';

interface AssessmentCenterProps {
  allCambridgeLessons: Lesson[];
}

type AssessmentTab = 'bank' | 'generator' | 'matrix' | 'exam-prep' | 'cambridge';

const COGNITIVE_LABELS: Record<CognitiveLevel, string> = {
  'nhan-biet': 'Nhận biết',
  'thong-hieu': 'Thông hiểu',
  'van-dung': 'Vận dụng',
  'van-dung-cao': 'Vận dụng cao',
};

/** Build rich multi-grade Question Bank directly from K-12 curriculum + specialized Grade 9 & Grade 12 exam items */
function buildQuestionBank(): QuestionBankItem[] {
  const items: QuestionBankItem[] = [];

  K12_CURRICULUM_UNITS.forEach((unit) => {
    // 1. Vocabulary MCQ (Nhận biết)
    const firstVocab = unit.vocabulary[0];
    if (firstVocab) {
      const distractors = unit.vocabulary.slice(1, 4).map((v) => v.meaningVi);
      items.push({
        id: `qb-${unit.code}-v1`,
        stage: unit.stage,
        grade: unit.grade,
        unitCode: unit.code,
        skill: 'vocabulary',
        cognitiveLevel: 'nhan-biet',
        questionType: 'mcq',
        stem: `Choose the Vietnamese meaning of "${firstVocab.word}" (${firstVocab.phonetic}) in ${unit.title}:`,
        options: [firstVocab.meaningVi, ...distractors].slice(0, 4),
        answer: firstVocab.meaningVi,
        explanationVi: `"${firstVocab.word}" có nghĩa là "${firstVocab.meaningVi}". Ví dụ: ${firstVocab.example}`,
        points: 0.5,
        examTag: unit.examPrepTag,
      });
    }

    // 2. Listening MCQ (Thông hiểu)
    const lq = unit.listening.questions[0];
    if (lq) {
      items.push({
        id: `qb-${unit.code}-l1`,
        stage: unit.stage,
        grade: unit.grade,
        unitCode: unit.code,
        skill: 'listening',
        cognitiveLevel: 'thong-hieu',
        questionType: 'mcq',
        stem: `[Listening – ${unit.code}] ${lq.prompt}`,
        options: lq.options,
        answer: lq.answer,
        explanationVi: lq.explanationVi,
        points: 1.0,
        examTag: unit.examPrepTag,
      });
    }

    // 3. Reading MCQ (Vận dụng)
    const rq = unit.reading.questions[0];
    if (rq) {
      items.push({
        id: `qb-${unit.code}-r1`,
        stage: unit.stage,
        grade: unit.grade,
        unitCode: unit.code,
        skill: 'reading',
        cognitiveLevel: 'van-dung',
        questionType: 'mcq',
        stem: `[Reading – ${unit.reading.title}] ${rq.prompt}`,
        options: rq.options,
        answer: rq.answer,
        explanationVi: rq.explanationVi,
        points: 1.0,
        examTag: unit.examPrepTag,
      });
    }

    // 4. Sentence Transformation (Vận dụng cao)
    const rw = unit.writing.sentenceTransformations[0];
    if (rw) {
      items.push({
        id: `qb-${unit.code}-w1`,
        stage: unit.stage,
        grade: unit.grade,
        unitCode: unit.code,
        skill: 'writing',
        cognitiveLevel: 'van-dung-cao',
        questionType: 'rewrite',
        stem: `Rewrite the sentence keeping the same meaning: "${rw.original}" → ${rw.cue}`,
        answer: rw.answer,
        explanationVi: rw.explanationVi,
        points: 1.5,
        examTag: unit.examPrepTag,
      });
    }
  });

  // Extra authentic Grade 9 Entrance & Grade 12 National Exam items
  items.push(
    {
      id: 'qb-exam9-1',
      stage: 'lower-secondary',
      grade: 'grade-9',
      unitCode: 'EXAM-10',
      skill: 'pronunciation',
      cognitiveLevel: 'nhan-biet',
      questionType: 'mcq',
      stem: '[Thi vào 10] Mark the letter A, B, C, or D whose underlined vowel is pronounced differently: artisan, handicraft, helper, attract',
      options: ['artisan (/ɑː/)', 'handicraft (/æ/)', 'attract (/æ/)', 'bamboo (/æ/)'],
      answer: 'artisan (/ɑː/)',
      explanationVi: 'artisan phát âm /ɑː/, các phương án còn lại phát âm /æ/.',
      points: 0.5,
      examTag: 'grade-9-entrance',
    },
    {
      id: 'qb-exam9-2',
      stage: 'lower-secondary',
      grade: 'grade-9',
      unitCode: 'EXAM-10',
      skill: 'grammar',
      cognitiveLevel: 'thong-hieu',
      questionType: 'mcq',
      stem: '[Thi vào 10] The community library ___ we often borrow bilingual books was renovated last year.',
      options: ['where', 'which', 'who', 'whose'],
      answer: 'where',
      explanationVi: 'Chỉ nơi chốn làm trạng ngữ trong mệnh đề quan hệ -> dùng "where".',
      points: 0.5,
      examTag: 'grade-9-entrance',
    },
    {
      id: 'qb-exam12-1',
      stage: 'upper-secondary',
      grade: 'grade-12',
      unitCode: 'EXAM-THPT',
      skill: 'grammar',
      cognitiveLevel: 'van-dung',
      questionType: 'mcq',
      stem: '[Tốt nghiệp THPT] Candidates are advised to get their cover letters ___ carefully before attending an interview.',
      options: ['proofread', 'proofreading', 'to proofread', 'proofreads'],
      answer: 'proofread',
      explanationVi: 'Cấu trúc bị động sai khiến: get + O(vật) + V3/ed (proofread).',
      points: 1.0,
      examTag: 'grade-12-national',
    },
    {
      id: 'qb-exam12-2',
      stage: 'upper-secondary',
      grade: 'grade-12',
      unitCode: 'EXAM-THPT',
      skill: 'vocabulary',
      cognitiveLevel: 'van-dung-cao',
      questionType: 'mcq',
      stem: '[Tốt nghiệp THPT] To thrive in an AI-assisted workplace, graduates must embrace ___ learning throughout their careers.',
      options: ['lifelong', 'lifetime', 'long-lived', 'everlasting'],
      answer: 'lifelong',
      explanationVi: 'Collocation chuẩn: lifelong learning (học tập suốt đời).',
      points: 1.0,
      examTag: 'grade-12-national',
    },
  );

  return items;
}

const ALL_QUESTIONS = buildQuestionBank();

function shuffleArray<T>(arr: T[], seedOffset: number): T[] {
  const copy = [...arr];
  let seed = 101 + seedOffset * 97;
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Generate a real minimal valid .docx file using JSZip (already installed) */
async function downloadDocxFile(filename: string, title: string, lines: string[]) {
  const escapeXml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const paragraphs = [title, '', ...lines]
    .map(
      (line) =>
        `<w:p><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`,
    )
    .join('');

  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
  );
  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
  );
  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${paragraphs}</w:body>
</w:document>`,
  );

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const AssessmentCenter: React.FC<AssessmentCenterProps> = ({ allCambridgeLessons }) => {
  const { stage, grade } = useGrade();

  const [activeTab, setActiveTab] = useState<AssessmentTab>(
    stage === 'cambridge'
      ? 'cambridge'
      : grade === 'grade-9' || grade === 'grade-12'
        ? 'exam-prep'
        : 'bank',
  );
  const [skillFilter, setSkillFilter] = useState<SkillType | 'all'>('all');
  const [cogFilter, setCogFilter] = useState<CognitiveLevel | 'all'>('all');
  const [scopeAllGrades, setScopeAllGrades] = useState(false);

  // Exam Generator & Shuffler state
  const [examTitle, setExamTitle] = useState(`Đề kiểm tra Tiếng Anh ${getGradeLabel(grade)} – Chuẩn GDPT 2018`);
  const [examMinutes, setExamMinutes] = useState(45);
  const [variantCount, setVariantCount] = useState(4);
  const [activeVariantIdx, setActiveVariantIdx] = useState(0);
  const [showAnswerKey, setShowAnswerKey] = useState(true);
  const [exportNotice, setExportNotice] = useState('');

  // Quick interactive test state for Exam Prep tab
  const [prepAnswers, setPrepAnswers] = useState<Record<string, string>>({});
  const [prepSubmitted, setPrepSubmitted] = useState(false);

  const filteredQuestions = useMemo(() => {
    return ALL_QUESTIONS.filter((q) => {
      if (!scopeAllGrades && stage !== 'cambridge') {
        if (q.grade !== grade && q.stage !== stage) return false;
      }
      if (skillFilter !== 'all' && q.skill !== skillFilter) return false;
      if (cogFilter !== 'all' && q.cognitiveLevel !== cogFilter) return false;
      return true;
    });
  }, [grade, stage, scopeAllGrades, skillFilter, cogFilter]);

  const examSourceQuestions = useMemo(() => {
    const exact = ALL_QUESTIONS.filter((q) => q.grade === grade);
    if (exact.length >= 6) return exact.slice(0, 10);
    const stageMatch = ALL_QUESTIONS.filter((q) => q.stage === stage);
    if (stageMatch.length >= 4) return stageMatch.slice(0, 10);
    return ALL_QUESTIONS.slice(0, 10);
  }, [grade, stage]);

  const shuffledVariants = useMemo(() => {
    return Array.from({ length: variantCount }, (_, i) => {
      const code = String(101 + i);
      const questions = shuffleArray(examSourceQuestions, i + 1).map((q, qIdx) => ({
        ...q,
        options: q.options ? shuffleArray(q.options, i * 17 + qIdx) : undefined,
      }));
      return { code, questions };
    });
  }, [examSourceQuestions, variantCount]);

  const currentVariant = shuffledVariants[activeVariantIdx] || shuffledVariants[0];

  // Auto-computed Exam Matrix & Specification counts
  const matrixRows = useMemo(() => {
    const skills: SkillType[] = ['vocabulary', 'pronunciation', 'grammar', 'listening', 'reading', 'writing'];
    return skills
      .map((skill) => {
        const list = examSourceQuestions.filter((q) => q.skill === skill);
        return {
          skill,
          nb: list.filter((q) => q.cognitiveLevel === 'nhan-biet').length,
          th: list.filter((q) => q.cognitiveLevel === 'thong-hieu').length,
          vd: list.filter((q) => q.cognitiveLevel === 'van-dung').length,
          vdc: list.filter((q) => q.cognitiveLevel === 'van-dung-cao').length,
          total: list.length,
          points: list.reduce((acc, q) => acc + q.points, 0),
        };
      })
      .filter((r) => r.total > 0);
  }, [examSourceQuestions]);

  const examPrepQuestions = useMemo(() => {
    const tag = grade === 'grade-9' ? 'grade-9-entrance' : 'grade-12-national';
    const tagged = ALL_QUESTIONS.filter((q) => q.examTag === tag);
    return tagged.length > 0 ? tagged : ALL_QUESTIONS.filter((q) => q.stage === 'upper-secondary');
  }, [grade]);

  const handleExportWord = async () => {
    const lines: string[] = [
      `Thời gian làm bài: ${examMinutes} phút · Mã đề: ${currentVariant.code}`,
      'Học liệu tham khảo & đề kiểm tra tự tạo bởi ENGLISH SMART (Không phải đề thi chính thức của Bộ GD&ĐT).',
      '------------------------------------------------------------',
      ...currentVariant.questions.flatMap((q, i) => [
        `Câu ${i + 1} (${COGNITIVE_LABELS[q.cognitiveLevel]} - ${q.points}đ): ${q.stem}`,
        ...(q.options ? q.options.map((o, oi) => `   ${String.fromCharCode(65 + oi)}. ${o}`) : ['   → Viết câu trả lời của em...']),
        '',
      ]),
      '=== ĐÁP ÁN & GIẢI THÍCH ===',
      ...currentVariant.questions.map((q, i) => `Câu ${i + 1}: ${q.answer} — ${q.explanationVi}`),
      '',
      'Copyright © 2026 – Phát triển bởi Thầy Hồ Nguyễn Đa Thiện.',
    ];
    await downloadDocxFile(`ENGLISH-SMART-De-${currentVariant.code}.docx`, examTitle, lines);
    setExportNotice(`Đã xuất đề thi Mã đề ${currentVariant.code} sang định dạng Word (.docx)!`);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFontSize(15);
    doc.text(`ENGLISH SMART - Exam Code ${currentVariant.code}`, 40, 48);
    doc.setFontSize(10);
    doc.text(`Duration: ${examMinutes} mins | Grade: ${getGradeLabel(grade)}`, 40, 66);

    let y = 92;
    currentVariant.questions.forEach((q, idx) => {
      if (y > 740) {
        doc.addPage();
        y = 48;
      }
      const stemLines = doc.splitTextToSize(`Q${idx + 1}. ${q.stem}`, 510);
      doc.text(stemLines, 40, y);
      y += stemLines.length * 14 + 4;
      if (q.options) {
        q.options.forEach((opt, oi) => {
          const optLines = doc.splitTextToSize(`   ${String.fromCharCode(65 + oi)}. ${opt}`, 490);
          doc.text(optLines, 48, y);
          y += optLines.length * 13;
        });
      }
      y += 10;
    });

    doc.addPage();
    doc.setFontSize(13);
    doc.text(`Answer Key - Code ${currentVariant.code}`, 40, 48);
    doc.setFontSize(10);
    let ay = 72;
    currentVariant.questions.forEach((q, idx) => {
      const ansLine = doc.splitTextToSize(`Q${idx + 1}: ${q.answer}`, 510);
      doc.text(ansLine, 40, ay);
      ay += ansLine.length * 14 + 4;
    });
    doc.save(`ENGLISH-SMART-Exam-${currentVariant.code}.pdf`);
    setExportNotice(`Đã xuất đề thi Mã đề ${currentVariant.code} sang tệp PDF!`);
  };

  const handleExportExcel = () => {
    const wb = XLSX.utils.book_new();
    const matrixSheet = XLSX.utils.json_to_sheet(
      matrixRows.map((r) => ({
        'Kỹ năng / Nội dung': r.skill.toUpperCase(),
        'Nhận biết': r.nb,
        'Thông hiểu': r.th,
        'Vận dụng': r.vd,
        'Vận dụng cao': r.vdc,
        'Tổng câu': r.total,
        'Tổng điểm': r.points,
      })),
    );
    const keySheet = XLSX.utils.json_to_sheet(
      shuffledVariants.flatMap((v) =>
        v.questions.map((q, i) => ({
          'Mã đề': v.code,
          'Câu': i + 1,
          'Mức độ': COGNITIVE_LABELS[q.cognitiveLevel],
          'Kỹ năng': q.skill,
          'Đáp án đúng': q.answer,
          'Giải thích': q.explanationVi,
        })),
      ),
    );
    XLSX.utils.book_append_sheet(wb, matrixSheet, 'MaTranDe');
    XLSX.utils.book_append_sheet(wb, keySheet, 'DapAnTronDe');
    XLSX.writeFile(wb, `ENGLISH-SMART-MaTran-DapAn-${grade}.xlsx`);
    setExportNotice('Đã xuất Ma trận đề & Bảng đáp án trộn đề sang tệp Excel (.xlsx)!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            Kiểm tra – Đánh giá đồng bộ {getGradeLabel(grade)} · Xuất Word · PDF · Excel
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Ngân hàng câu hỏi, Tạo & Trộn đề, Ma trận & Luyện thi
          </h1>
          <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-300">
            Hệ thống đề luyện tập và ma trận tham khảo chuẩn GDPT 2018 (không thay thế đề thi chính thức hay chứng chỉ Cambridge).
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['bank', 'Ngân hàng câu hỏi', <Layers key="1" className="w-4 h-4" />],
              ['generator', 'Tạo đề & Trộn đề', <Shuffle key="2" className="w-4 h-4" />],
              ['matrix', 'Ma trận & Bản đặc tả', <Table2 key="3" className="w-4 h-4" />],
              ['exam-prep', 'Ôn thi vào 10 & THPT', <GraduationCap key="4" className="w-4 h-4" />],
              ['cambridge', 'Thi thử Cambridge', <Award key="5" className="w-4 h-4" />],
            ] as const
          ).map(([id, label, icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-colors ${
                activeTab === id
                  ? 'bg-indigo-700 text-white shadow-sm'
                  : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100'
              }`}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>
      </section>

      {exportNotice && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* TAB 1: QUESTION BANK */}
      {activeTab === 'bank' && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value as SkillType | 'all')}
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
              >
                <option value="all">Tất cả kỹ năng</option>
                <option value="vocabulary">Từ vựng</option>
                <option value="pronunciation">Phát âm</option>
                <option value="grammar">Ngữ pháp</option>
                <option value="listening">Listening</option>
                <option value="reading">Reading</option>
                <option value="writing">Writing / Viết lại câu</option>
              </select>

              <select
                value={cogFilter}
                onChange={(e) => setCogFilter(e.target.value as CognitiveLevel | 'all')}
                className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
              >
                <option value="all">Tất cả mức độ nhận thức</option>
                <option value="nhan-biet">Nhận biết</option>
                <option value="thong-hieu">Thông hiểu</option>
                <option value="van-dung">Vận dụng</option>
                <option value="van-dung-cao">Vận dụng cao</option>
              </select>

              <button
                type="button"
                onClick={() => setScopeAllGrades((v) => !v)}
                className={`px-3.5 py-2 rounded-xl border text-sm font-semibold ${
                  scopeAllGrades
                    ? 'bg-teal-700 border-teal-700 text-white'
                    : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                {scopeAllGrades ? 'Đang hiện toàn bộ Lớp 1–12' : `Đang lọc theo ${getGradeLabel(grade)}`}
              </button>
            </div>
            <span className="text-sm font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
              {filteredQuestions.length} câu hỏi
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredQuestions.map((q) => (
              <div key={q.id} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-2.5">
                <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400">
                  {getGradeLabel(q.grade)} · {q.unitCode} · {q.skill.toUpperCase()} · {COGNITIVE_LABELS[q.cognitiveLevel]} · {q.points}đ
                </p>
                <p className="text-[16px] font-bold text-slate-900 dark:text-white">{q.stem}</p>
                {q.options && (
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-slate-700 dark:text-slate-300">
                    {q.options.map((opt, oi) => (
                      <li key={opt} className={opt === q.answer ? 'font-bold text-emerald-700 dark:text-emerald-400' : ''}>
                        {String.fromCharCode(65 + oi)}. {opt}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-sm text-emerald-700 dark:text-emerald-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <strong>Đáp án:</strong> {q.answer} · <span className="text-slate-600 dark:text-slate-400">{q.explanationVi}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: EXAM GENERATOR & SHUFFLER */}
      {activeTab === 'generator' && (
        <section className="space-y-5">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Tiêu đề đề kiểm tra</label>
                <input
                  type="text"
                  value={examTitle}
                  onChange={(e) => setExamTitle(e.target.value)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Thời lượng (phút)</label>
                <input
                  type="number"
                  min={15}
                  max={120}
                  value={examMinutes}
                  onChange={(e) => setExamMinutes(Number(e.target.value) || 45)}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Số mã đề trộn</label>
                <select
                  value={variantCount}
                  onChange={(e) => {
                    setVariantCount(Number(e.target.value));
                    setActiveVariantIdx(0);
                  }}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value={2}>2 mã đề (101–102)</option>
                  <option value={4}>4 mã đề (101–104)</option>
                  <option value={6}>6 mã đề (101–106)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                {shuffledVariants.map((v, i) => (
                  <button
                    key={v.code}
                    type="button"
                    onClick={() => setActiveVariantIdx(i)}
                    className={`px-4 py-2 rounded-xl font-bold text-sm ${
                      activeVariantIdx === i
                        ? 'bg-indigo-700 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    Mã đề {v.code}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setShowAnswerKey((v) => !v)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
                >
                  {showAnswerKey ? 'Ẩn đáp án' : 'Hiện đáp án'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleExportWord()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" /> Xuất Word (.docx)
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm whitespace-nowrap"
                >
                  <FileDown className="w-4 h-4" /> Xuất PDF
                </button>
                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4" /> Xuất Excel (.xlsx)
                </button>
              </div>
            </div>
          </div>

          {/* Preview of Active Shuffled Exam Paper */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-wrap justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">{examTitle}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Mã đề {currentVariant.code} · Thời gian: {examMinutes} phút · {currentVariant.questions.length} câu hỏi
                </p>
              </div>
              <span className="font-mono text-lg font-extrabold text-indigo-700 dark:text-indigo-400">
                MÃ ĐỀ {currentVariant.code}
              </span>
            </div>

            <div className="space-y-4">
              {currentVariant.questions.map((q, idx) => (
                <div key={`${currentVariant.code}-${q.id}`} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
                  <p className="text-[16px] font-bold text-slate-900 dark:text-white">
                    Câu {idx + 1} ({COGNITIVE_LABELS[q.cognitiveLevel]}): {q.stem}
                  </p>
                  {q.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700 dark:text-slate-200 pl-2">
                      {q.options.map((opt, oi) => (
                        <p key={opt}>
                          <strong>{String.fromCharCode(65 + oi)}.</strong> {opt}
                        </p>
                      ))}
                    </div>
                  )}
                  {showAnswerKey && (
                    <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 pt-1">
                      Đáp án: {q.answer} — {q.explanationVi}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: EXAM MATRIX & SPECIFICATION TABLE */}
      {activeTab === 'matrix' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Ma trận đề & Bản đặc tả kiểm tra ({getGradeLabel(grade)})
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Phân bổ tự động theo 4 mức độ nhận thức Chương trình GDPT 2018.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm"
            >
              <FileSpreadsheet className="w-4 h-4" /> Xuất Ma trận Excel (.xlsx)
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                  <th className="py-3 px-4 font-bold">Kỹ năng / Kiến thức</th>
                  <th className="py-3 px-4 font-bold text-center">Nhận biết</th>
                  <th className="py-3 px-4 font-bold text-center">Thông hiểu</th>
                  <th className="py-3 px-4 font-bold text-center">Vận dụng</th>
                  <th className="py-3 px-4 font-bold text-center">Vận dụng cao</th>
                  <th className="py-3 px-4 font-bold text-center">Tổng câu</th>
                  <th className="py-3 px-4 font-bold text-center">Tổng điểm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {matrixRows.map((row) => (
                  <tr key={row.skill} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-4 font-bold uppercase text-slate-900 dark:text-white">{row.skill}</td>
                    <td className="py-3 px-4 text-center tabular-nums">{row.nb}</td>
                    <td className="py-3 px-4 text-center tabular-nums">{row.th}</td>
                    <td className="py-3 px-4 text-center tabular-nums">{row.vd}</td>
                    <td className="py-3 px-4 text-center tabular-nums">{row.vdc}</td>
                    <td className="py-3 px-4 text-center font-bold tabular-nums">{row.total}</td>
                    <td className="py-3 px-4 text-center font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
                      {row.points.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Specification Table */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Bản đặc tả yêu cầu cần đạt</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <p className="font-bold text-slate-900 dark:text-white">Nhận biết & Thông hiểu (50–60%)</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  Nhận diện đúng trọng âm, phát âm nguyên âm/phụ âm, nghĩa từ vựng chủ đề và thông tin tường minh trong bài nghe – đọc.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <p className="font-bold text-slate-900 dark:text-white">Vận dụng & Vận dụng cao (40–50%)</p>
                <p className="mt-1 text-slate-600 dark:text-slate-300">
                  Suy luận ý chính đoạn đọc, biến đổi cấu trúc câu (Bị động, Điều kiện, Mệnh đề quan hệ, Sai khiến) và viết đoạn văn mạch lạc.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: GRADE 9 ENTRANCE & GRADE 12 NATIONAL HIGH SCHOOL EXAM PREP */}
      {activeTab === 'exam-prep' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1">
                <Sparkles className="w-4 h-4" /> Khu ôn thi chuyên sâu GDPT 2018
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                {grade === 'grade-9'
                  ? 'Luyện đề Tuyển sinh vào lớp 10 (Khối 9)'
                  : 'Luyện đề Ôn thi Tốt nghiệp THPT (Khối 12)'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setPrepAnswers({});
                setPrepSubmitted(false);
              }}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
            >
              Làm lại đề luyện tập
            </button>
          </div>

          <div className="space-y-4">
            {examPrepQuestions.map((q, idx) => {
              const picked = prepAnswers[q.id];
              const isMcq = Boolean(q.options && q.options.length > 0);
              const isCorrect =
                picked &&
                picked.trim().toLowerCase().replace(/[.,!?]/g, '') ===
                  q.answer.trim().toLowerCase().replace(/[.,!?]/g, '');

              return (
                <div key={q.id} className="p-5 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-3">
                  <p className="text-[16px] font-bold text-slate-900 dark:text-white">
                    Câu {idx + 1}. {q.stem}
                  </p>
                  {isMcq ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options!.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setPrepAnswers((p) => ({ ...p, [q.id]: opt }))}
                          className={`p-3.5 rounded-xl border text-left text-sm font-semibold ${
                            picked === opt
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-950 dark:text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={picked || ''}
                      onChange={(e) => setPrepAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                      placeholder="Nhập câu viết lại của em..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  )}
                  {prepSubmitted && (
                    <p className={`text-sm font-semibold ${isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {isCorrect ? 'Chính xác! ' : `Đáp án chuẩn: ${q.answer}. `}
                      {q.explanationVi}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setPrepSubmitted(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
          >
            <ClipboardCheck className="w-5 h-5" /> Nộp bài & Xem giải thích chi tiết
          </button>
        </section>
      )}

      {/* TAB 5: PRESERVED CAMBRIDGE MOCK TEST CENTER */}
      {activeTab === 'cambridge' && <MockTestCenter allLessons={allCambridgeLessons} />}
    </div>
  );
};
