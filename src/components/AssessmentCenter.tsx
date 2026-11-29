import React, { useEffect, useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileDown,
  FileSpreadsheet,
  FileText,
  Flag,
  GraduationCap,
  Play,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Volume2,
  Wrench,
} from 'lucide-react';
import type { CambridgeLevel, Lesson, QuestionBankItem } from '../types';
import { CAMBRIDGE_LEVELS_ORDER, LEVEL_META, isYLELevel } from '../data/assets';
import { CAMBRIDGE_THEMATIC_UNITS } from '../data/cambridgeCurriculumData';
import { CAMBRIDGE_SPEAKING_SETS } from '../data/cambridgeSpeakingSets';
import { VIRTUAL_WORLD_ENVS } from '../data/virtualWorldData';
import { useCambridge } from '../context/CambridgeContext';
import { speakText } from '../engines/SpeakingEngine';
import { MockTestCenter } from './MockTestCenter';

export type AssessmentTab = 'mock-test' | 'bank' | 'generator' | 'validator';

interface AssessmentCenterProps {
  allCambridgeLessons: Lesson[];
  externalTab?: AssessmentTab;
  onTabChange?: (tab: AssessmentTab) => void;
  onOpenLessonEditor?: (lesson: Lesson) => void;
}

/** Build 100% Cambridge Question Bank across all 7 levels with sharedContextId preservation */
function buildCambridgeQuestionBank(): QuestionBankItem[] {
  const items: QuestionBankItem[] = [];

  CAMBRIDGE_THEMATIC_UNITS.forEach((unit) => {
    // 1. Vocabulary MCQ
    const v0 = unit.vocabulary[0];
    if (v0) {
      const distractors = unit.vocabulary.slice(1, 4).map((v) => v.meaningVi);
      items.push({
        id: `qb-${unit.id}-v1`,
        programId: 'cambridge-english',
        cambridgeLevel: unit.cambridgeLevel,
        cefrLevel: unit.cefrLevel,
        unitCode: unit.code,
        topic: unit.topicEn,
        skill: 'vocabulary',
        examPart: `${LEVEL_META[unit.cambridgeLevel].shortName} Vocabulary`,
        taskType: 'Multiple Choice',
        difficulty: unit.difficulty,
        materialCategory: 'original-practice',
        questionType: 'mcq',
        stem: `Choose the accurate Vietnamese meaning of "${v0.word}" (${v0.phonetic}) in the topic "${unit.topicEn}":`,
        options: [v0.meaningVi, ...distractors].slice(0, 4),
        answer: v0.meaningVi,
        explanationVi: `"${v0.word}" có nghĩa là "${v0.meaningVi}". Ví dụ: ${v0.example}`,
        points: 1,
      });
    }

    // 2. Listening questions sharing the same audio script (sharedContextId protects order!)
    unit.listening.questions.forEach((lq, idx) => {
      items.push({
        id: `qb-${unit.id}-l${idx + 1}`,
        programId: 'cambridge-english',
        cambridgeLevel: unit.cambridgeLevel,
        cefrLevel: unit.cefrLevel,
        unitCode: unit.code,
        topic: unit.topicEn,
        skill: 'listening',
        examPart: unit.listening.examPart,
        taskType: unit.listening.taskType,
        difficulty: unit.difficulty,
        materialCategory: unit.listening.materialCategory,
        sharedContextId: `audio-${unit.id}`,
        sharedContextText: unit.listening.script,
        questionType: 'mcq',
        stem: lq.prompt,
        options: lq.options,
        answer: lq.answer,
        explanationVi: lq.explanationVi,
        points: 1,
      });
    });

    // 3. Reading questions sharing the same reading passage (sharedContextId protects order!)
    unit.reading.questions.forEach((rq, idx) => {
      items.push({
        id: `qb-${unit.id}-r${idx + 1}`,
        programId: 'cambridge-english',
        cambridgeLevel: unit.cambridgeLevel,
        cefrLevel: unit.cefrLevel,
        unitCode: unit.code,
        topic: unit.topicEn,
        skill: 'reading',
        examPart: unit.reading.examPart,
        taskType: unit.reading.taskType,
        difficulty: unit.difficulty,
        materialCategory: unit.reading.materialCategory,
        sharedContextId: `reading-${unit.id}`,
        sharedContextText: unit.reading.passage,
        questionType: 'mcq',
        stem: rq.prompt,
        options: rq.options,
        answer: rq.answer,
        explanationVi: rq.explanationVi,
        points: 1,
      });
    });

    // 4. Use of English (for FCE & CAE)
    if (unit.useOfEnglish) {
      unit.useOfEnglish.questions.forEach((uq, idx) => {
        items.push({
          id: `qb-${unit.id}-uoe${idx + 1}`,
          programId: 'cambridge-english',
          cambridgeLevel: unit.cambridgeLevel,
          cefrLevel: unit.cefrLevel,
          unitCode: unit.code,
          topic: unit.topicEn,
          skill: 'use-of-english',
          examPart: unit.useOfEnglish!.taskLabel,
          taskType: unit.useOfEnglish!.taskType,
          difficulty: 'advanced',
          materialCategory: 'official-format',
          questionType: uq.options ? 'mcq' : 'word-formation',
          stem: uq.prompt,
          options: uq.options,
          answer: uq.answer,
          explanationVi: uq.explanationVi,
          points: 1,
        });
      });
    }

    // 5. Grammar / Writing Sentence Transformation
    const rw = unit.writing.sentenceTransformations[0];
    if (rw) {
      items.push({
        id: `qb-${unit.id}-w1`,
        programId: 'cambridge-english',
        cambridgeLevel: unit.cambridgeLevel,
        cefrLevel: unit.cefrLevel,
        unitCode: unit.code,
        topic: unit.topicEn,
        skill: 'writing',
        examPart: unit.writing.examPart,
        taskType: 'Sentence Transformation',
        difficulty: unit.difficulty,
        materialCategory: unit.writing.materialCategory,
        questionType: 'rewrite',
        stem: `Rewrite the sentence keeping the same meaning: "${rw.original}" → ${rw.cue}`,
        answer: rw.answer,
        explanationVi: rw.explanationVi,
        points: 2,
      });
    }
  });

  return items;
}

/** Smart context-preserving shuffle: keeps shared reading/listening groups contiguous and ordered! */
function smartShufflePreservingSharedContext(questions: QuestionBankItem[]): QuestionBankItem[] {
  const blocks: QuestionBankItem[][] = [];
  const groupMap = new Map<string, QuestionBankItem[]>();

  questions.forEach((q) => {
    if (q.sharedContextId) {
      const existing = groupMap.get(q.sharedContextId);
      if (existing) {
        existing.push(q);
      } else {
        const arr = [q];
        groupMap.set(q.sharedContextId, arr);
        blocks.push(arr);
      }
    } else {
      blocks.push([q]);
    }
  });

  // Fisher-Yates shuffle on blocks (never breaking questions within the same passage/audio)
  for (let i = blocks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
  }

  return blocks.flat();
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function exportExamDocx(title: string, questions: QuestionBankItem[], includeAnswers: boolean) {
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
  zip.folder('_rels')?.file(
    '.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
  );

  const lines: string[] = [
    `ENGLISH SMART – CAMBRIDGE ENGLISH PRACTICE TEST`,
    title,
    `Luu y: Day la de luyen tap mo phong theo dinh dang Cambridge, khong phai de thi chinh thuc.`,
    `Ho va ten thi sinh: .......................................  Lop: ...........  Ngay: ..../..../2026`,
    ``,
  ];

  let lastCtx = '';
  questions.forEach((q, idx) => {
    if (q.sharedContextId && q.sharedContextText && q.sharedContextId !== lastCtx) {
      lastCtx = q.sharedContextId;
      lines.push(`[NGU CANH / DOAN VAN / BAI NGHE CHUNG - ${q.examPart}]`);
      lines.push(q.sharedContextText);
      lines.push('');
    }
    lines.push(`Question ${idx + 1} (${q.examPart} | ${q.points} pt): ${q.stem}`);
    if (q.options) {
      q.options.forEach((opt, oi) => {
        lines.push(`   ${String.fromCharCode(65 + oi)}. ${opt}`);
      });
    }
    lines.push('');
  });

  if (includeAnswers) {
    lines.push('================ ANSWER KEY & EXPLANATIONS ================');
    questions.forEach((q, idx) => {
      lines.push(`Q${idx + 1}: ${q.answer} — ${q.explanationVi}`);
    });
  }

  const bodyXml = lines
    .map((line) => `<w:p><w:r><w:t xml:space="preserve">${escapeXml(line)}</w:t></w:r></w:p>`)
    .join('');

  zip.folder('word')?.file(
    'document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${bodyXml}<w:sectPr/></w:body>
</w:document>`,
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}

export const AssessmentCenter: React.FC<AssessmentCenterProps> = ({
  allCambridgeLessons,
  externalTab,
  onTabChange,
  onOpenLessonEditor,
}) => {
  const { level, markMockTestCompleted } = useCambridge();
  const [activeTab, setActiveTabState] = useState<AssessmentTab>(externalTab || 'mock-test');

  useEffect(() => {
    if (externalTab) setActiveTabState(externalTab);
  }, [externalTab]);

  const setActiveTab = (next: AssessmentTab) => {
    setActiveTabState(next);
    onTabChange?.(next);
  };

  const questionBank = useMemo(() => buildCambridgeQuestionBank(), []);

  // --- Tab 1: Interactive Cambridge Mock Test (7 Levels) ---
  const [mockSubMode, setMockSubMode] = useState<'written' | 'yle-speaking'>('written');
  const [mockLevel, setMockLevel] = useState<CambridgeLevel>(level);
  const [mockSkill, setMockSkill] = useState<'all' | 'listening' | 'reading' | 'vocabulary' | 'use-of-english' | 'writing'>('all');
  const [mockStarted, setMockStarted] = useState(false);
  const [mockSubmitted, setMockSubmitted] = useState(false);
  const [mockSecondsLeft, setMockSecondsLeft] = useState(900);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);

  useEffect(() => {
    setMockLevel(level);
  }, [level]);

  const mockQuestions = useMemo(() => {
    const pool = questionBank.filter((q) => {
      if (q.cambridgeLevel !== mockLevel) return false;
      if (mockSkill !== 'all' && q.skill !== mockSkill) return false;
      return true;
    });
    return pool.slice(0, 12);
  }, [questionBank, mockLevel, mockSkill]);

  useEffect(() => {
    if (!mockStarted || mockSubmitted) return;
    const id = window.setInterval(() => {
      setMockSecondsLeft((s) => {
        if (s <= 1) {
          setMockSubmitted(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mockStarted, mockSubmitted]);

  const startMockTest = () => {
    setMockStarted(true);
    setMockSubmitted(false);
    setCurrentQIdx(0);
    setUserAnswers({});
    setFlaggedIds([]);
    setMockSecondsLeft(mockSkill === 'all' ? 900 : 480);
  };

  const mockScoreResult = useMemo(() => {
    let correct = 0;
    mockQuestions.forEach((q) => {
      const ans = (userAnswers[q.id] || '').trim().toLowerCase().replace(/[.,!?]/g, '');
      const exp = q.answer.trim().toLowerCase().replace(/[.,!?]/g, '');
      if (ans && ans === exp) correct += 1;
    });
    const total = Math.max(1, mockQuestions.length);
    const pct = Math.round((correct / total) * 100);
    const shields = Math.max(1, Math.min(5, Math.ceil((pct / 100) * 5)));
    return { correct, total, pct, shields };
  }, [mockQuestions, userAnswers]);

  const handleSubmitMock = () => {
    setMockSubmitted(true);
    markMockTestCompleted(`mock-${mockLevel}-${mockSkill}`);
  };

  // --- Tab 2: Question Bank filters ---
  const [bankLevel, setBankLevel] = useState<'all' | CambridgeLevel>(level);
  const [bankSkill, setBankSkill] = useState<'all' | QuestionBankItem['skill']>('all');
  const [bankDiff, setBankDiff] = useState<'all' | QuestionBankItem['difficulty']>('all');

  const filteredBank = useMemo(() => {
    return questionBank.filter((q) => {
      if (bankLevel !== 'all' && q.cambridgeLevel !== bankLevel) return false;
      if (bankSkill !== 'all' && q.skill !== bankSkill) return false;
      if (bankDiff !== 'all' && q.difficulty !== bankDiff) return false;
      return true;
    });
  }, [questionBank, bankLevel, bankSkill, bankDiff]);

  // --- Tab 3: Smart Exam Generator ---
  const [genLevel, setGenLevel] = useState<CambridgeLevel>(level);
  const [genCount, setGenCount] = useState(12);
  const [genTitle, setGenTitle] = useState(`Cambridge ${LEVEL_META[level].shortName} Practice Test`);
  const [generatedExam, setGeneratedExam] = useState<QuestionBankItem[]>([]);
  const [showGenAnswers, setShowGenAnswers] = useState(true);

  const handleGenerateExam = (shuffle: boolean) => {
    const pool = questionBank.filter((q) => q.cambridgeLevel === genLevel);
    const base = pool.slice(0, genCount);
    const result = shuffle ? smartShufflePreservingSharedContext(base) : base;
    setGeneratedExam(result);
    setGenTitle(`Cambridge ${LEVEL_META[genLevel].name} Practice Test (${result.length} Questions)`);
  };

  const handleExportPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    let y = 44;
    doc.setFontSize(15);
    doc.text('ENGLISH SMART - CAMBRIDGE PRACTICE TEST', 40, y);
    y += 20;
    doc.setFontSize(12);
    doc.text(genTitle, 40, y);
    y += 22;
    doc.setFontSize(10);
    generatedExam.forEach((q, idx) => {
      if (y > 760) {
        doc.addPage();
        y = 44;
      }
      const wrapped = doc.splitTextToSize(`Q${idx + 1} (${q.examPart}): ${q.stem}`, 510) as string[];
      doc.text(wrapped, 40, y);
      y += wrapped.length * 13 + 4;
      if (q.options) {
        q.options.forEach((o, oi) => {
          doc.text(`   ${String.fromCharCode(65 + oi)}. ${o}`, 48, y);
          y += 12;
        });
      }
      y += 6;
    });
    doc.save(`${genTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`);
  };

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      generatedExam.map((q, idx) => ({
        STT: idx + 1,
        Level: LEVEL_META[q.cambridgeLevel].shortName,
        CEFR: q.cefrLevel,
        Skill: q.skill,
        Part: q.examPart,
        SharedGroup: q.sharedContextId || '',
        Question: q.stem,
        Options: q.options ? q.options.join(' | ') : '',
        Answer: q.answer,
        Explanation: q.explanationVi,
        Points: q.points,
      })),
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'CambridgeExam');
    XLSX.writeFile(wb, `${genTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.xlsx`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ title: genTitle, level: genLevel, questions: generatedExam }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${genTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- Tab 4: Automated Data Quality Validator ---
  const [fixedIssueIds, setFixedIssueIds] = useState<string[]>([]);

  const qualityReport = useMemo(() => {
    const issues: Array<{
      id: string;
      severity: 'error' | 'warning';
      source: string;
      message: string;
      lessonRef?: Lesson;
    }> = [];

    // 1. Check duplicate IDs across Thematic Units
    const seenIds = new Set<string>();
    CAMBRIDGE_THEMATIC_UNITS.forEach((u) => {
      if (seenIds.has(u.id)) {
        issues.push({ id: `dup-${u.id}`, severity: 'error', source: u.code, message: `Trùng mã bài học ${u.id}` });
      }
      seenIds.add(u.id);
      if (!u.heroImage) {
        issues.push({ id: `img-${u.id}`, severity: 'error', source: u.code, message: 'Thiếu hình ảnh minh họa chính.' });
      }
      if (u.vocabulary.length < 4) {
        issues.push({ id: `voc-${u.id}`, severity: 'warning', source: u.code, message: 'Số lượng từ vựng dưới 4 mục.' });
      }
      if ((u.cambridgeLevel === 'fce' || u.cambridgeLevel === 'cae') && !u.useOfEnglish) {
        issues.push({ id: `uoe-${u.id}`, severity: 'error', source: u.code, message: 'Thiếu phần Use of English cho FCE/CAE.' });
      }
    });

    // 2. Check Speaking Sets
    CAMBRIDGE_SPEAKING_SETS.forEach((s) => {
      if (!s.questions.length || !s.examinerScript) {
        issues.push({ id: `spk-${s.id}`, severity: 'error', source: s.code, message: 'Thiếu câu hỏi hoặc lời dẫn giám khảo.' });
      }
    });

    // 3. Check Question Bank missing answers/explanations
    questionBank.forEach((q) => {
      if (!q.answer.trim()) {
        issues.push({ id: `ans-${q.id}`, severity: 'error', source: q.id, message: 'Câu hỏi chưa có đáp án chuẩn.' });
      }
    });

    // 4. Check YLE & Custom Lessons
    allCambridgeLessons.forEach((l) => {
      if (!l.vocabulary.length || !l.questions.length) {
        issues.push({
          id: `les-${l.id}`,
          severity: 'warning',
          source: l.code,
          message: `Bài "${l.title}" cần bổ sung thêm từ vựng hoặc câu hỏi nói.`,
          lessonRef: l,
        });
      }
    });

    // 5. Check 30 Virtual World Environments
    VIRTUAL_WORLD_ENVS.forEach((vw) => {
      if (!vw.heroImage || !vw.tasks.length) {
        issues.push({ id: `vw-${vw.id}`, severity: 'error', source: `2D/3D #${vw.index}`, message: `Bối cảnh ${vw.nameEn} thiếu ảnh hoặc nhiệm vụ.` });
      }
    });

    return {
      totalUnits: CAMBRIDGE_THEMATIC_UNITS.length,
      totalSpeakingSets: CAMBRIDGE_SPEAKING_SETS.length + allCambridgeLessons.length,
      totalQuestions: questionBank.length,
      totalWorlds: VIRTUAL_WORLD_ENVS.length,
      issues: issues.filter((i) => !fixedIssueIds.includes(i.id)),
    };
  }, [questionBank, allCambridgeLessons, fixedIssueIds]);

  const activeMockQ = mockQuestions[currentQIdx];
  const mins = Math.floor(mockSecondsLeft / 60);
  const secs = mockSecondsLeft % 60;

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
            Trung tâm Luyện thi & Kiểm định học liệu Cambridge (Pre A1 Starters → C1 Advanced)
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Luyện thi Cambridge, Trộn đề thông minh & Kiểm tra chất lượng dữ liệu
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Lưu ý minh bạch: Mọi đề thi thử và kết quả trong mục này là học liệu luyện tập theo định dạng Cambridge English, không phải kỳ thi chính thức và không quy đổi thành điểm Cambridge English Scale chính thức.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['mock-test', 'Thi thử Cambridge (7 Cấp độ)', GraduationCap],
              ['bank', `Ngân hàng câu hỏi (${questionBank.length})`, ClipboardCheck],
              ['generator', 'Tạo đề & Trộn đề bảo vệ ngữ cảnh', Shuffle],
              ['validator', 'Kiểm tra chất lượng học liệu', ShieldCheck],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
                activeTab === id
                  ? 'bg-indigo-700 border-indigo-700 text-white'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-indigo-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* TAB 1: CAMBRIDGE MOCK TEST (7 LEVELS) */}
      {activeTab === 'mock-test' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMockSubMode('written')}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold border ${
                mockSubMode === 'written'
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              Thi thử Tổng hợp 7 Cấp độ (Listening · Reading · Use of English · Writing)
            </button>
            <button
              type="button"
              onClick={() => setMockSubMode('yle-speaking')}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold border ${
                mockSubMode === 'yle-speaking'
                  ? 'bg-teal-700 border-teal-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              Mô phỏng Phòng thi Nói YLE (Starters · Movers · Flyers)
            </button>
          </div>

          {mockSubMode === 'yle-speaking' ? (
            <MockTestCenter
              allLessons={allCambridgeLessons}
              initialLevel={isYLELevel(level) ? level : 'starters'}
            />
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
              {!mockStarted ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Chọn cấp độ Cambridge thi thử
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {CAMBRIDGE_LEVELS_ORDER.map((lv) => (
                          <button
                            key={lv}
                            type="button"
                            onClick={() => setMockLevel(lv)}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                              mockLevel === lv
                                ? 'bg-indigo-700 border-indigo-700 text-white'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {LEVEL_META[lv].shortName} ({LEVEL_META[lv].cefr})
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">
                        Chọn phạm vi kỹ năng
                      </label>
                      <select
                        value={mockSkill}
                        onChange={(e) => setMockSkill(e.target.value as typeof mockSkill)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold text-slate-900 dark:text-white"
                      >
                        <option value="all">Full Practice Mock ({mockQuestions.length} câu tổng hợp)</option>
                        <option value="listening">Riêng Listening</option>
                        <option value="reading">Riêng Reading</option>
                        {(mockLevel === 'fce' || mockLevel === 'cae') && (
                          <option value="use-of-english">Riêng Use of English (FCE/CAE)</option>
                        )}
                        <option value="vocabulary">Riêng Vocabulary</option>
                        <option value="writing">Riêng Writing / Transformation</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {LEVEL_META[mockLevel].name} — {LEVEL_META[mockLevel].cefr}
                    </p>
                    <p>{LEVEL_META[mockLevel].scoringNoteVi}</p>
                    <p>Số câu hỏi trong đề: <strong>{mockQuestions.length} câu</strong> · Có đồng hồ đếm ngược, bảng điều hướng câu hỏi, đánh dấu xem lại và giải thích đáp án chi tiết sau khi nộp bài.</p>
                  </div>

                  <button
                    type="button"
                    onClick={startMockTest}
                    disabled={mockQuestions.length === 0}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm disabled:opacity-50"
                  >
                    <Play className="w-4 h-4" />
                    Bắt đầu làm bài thi thử {LEVEL_META[mockLevel].shortName}
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Top Exam Status Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-bold uppercase text-teal-700 dark:text-teal-400">
                        {LEVEL_META[mockLevel].name} · Câu {currentQIdx + 1} / {mockQuestions.length}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        Đã trả lời: {Object.keys(userAnswers).filter((k) => userAnswers[k]?.trim()).length}/{mockQuestions.length} câu
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 font-mono font-bold text-sm">
                        <Clock className="w-4 h-4" />
                        {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
                      </span>
                      {!mockSubmitted ? (
                        <button
                          type="button"
                          onClick={handleSubmitMock}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                        >
                          Nộp bài & Xem kết quả
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={startMockTest}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-700 text-white font-bold text-sm"
                        >
                          <RotateCcw className="w-4 h-4" /> Làm lại đề mới
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Submitted Honest Score Summary */}
                  {mockSubmitted && (
                    <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                          <Award className="w-6 h-6 text-amber-500" />
                          Kết quả luyện tập nội bộ: {mockScoreResult.correct}/{mockScoreResult.total} câu đúng ({mockScoreResult.pct}%)
                        </h3>
                        {isYLELevel(mockLevel) && (
                          <span className="px-3.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-sm">
                            {mockScoreResult.shields} / 5 Khiên luyện tập YLE
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-emerald-900/80 dark:text-emerald-300">
                        {isYLELevel(mockLevel)
                          ? 'Hệ thống hiển thị mức khiên luyện tập nội bộ (1–5 khiên) theo tinh thần đánh giá khích lệ của Pre A1 Starters / A1 Movers / A2 Flyers, không phải chứng chỉ chính thức.'
                          : 'Đây là tỷ lệ hoàn thành luyện tập nội bộ trên ENGLISH SMART, không quy đổi thành điểm Cambridge English Scale chính thức.'}
                      </p>
                    </div>
                  )}

                  {/* Question Navigator Strip */}
                  <div className="flex flex-wrap gap-1.5">
                    {mockQuestions.map((q, idx) => {
                      const answered = Boolean(userAnswers[q.id]?.trim());
                      const flagged = flaggedIds.includes(q.id);
                      const isCur = idx === currentQIdx;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentQIdx(idx)}
                          className={`w-9 h-9 rounded-lg text-xs font-bold border transition-colors ${
                            isCur
                              ? 'bg-indigo-700 border-indigo-700 text-white'
                              : flagged
                                ? 'bg-amber-100 border-amber-400 text-amber-900'
                                : answered
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Question Panel */}
                  {activeMockQ && (
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase text-indigo-700 dark:text-indigo-400">
                          {activeMockQ.examPart} · {activeMockQ.topic}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFlaggedIds((prev) =>
                              prev.includes(activeMockQ.id)
                                ? prev.filter((x) => x !== activeMockQ.id)
                                : [...prev, activeMockQ.id],
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                            flaggedIds.includes(activeMockQ.id)
                              ? 'bg-amber-100 border-amber-400 text-amber-900'
                              : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <Flag className="w-3.5 h-3.5" />
                          {flaggedIds.includes(activeMockQ.id) ? 'Đã đánh dấu xem lại' : 'Đánh dấu xem lại'}
                        </button>
                      </div>

                      {activeMockQ.sharedContextText && (
                        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase text-teal-700 dark:text-teal-400">
                              {activeMockQ.skill === 'listening' ? 'Audio Listening Prompt' : 'Reading Passage'}
                            </span>
                            {activeMockQ.skill === 'listening' && (
                              <button
                                type="button"
                                onClick={() => speakText(activeMockQ.sharedContextText!, { lang: 'en-GB', rate: 0.95 })}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-700 text-white text-xs font-bold"
                              >
                                <Volume2 className="w-3.5 h-3.5" /> Nghe bài nghe (Web Speech)
                              </button>
                            )}
                          </div>
                          {activeMockQ.skill !== 'listening' || mockSubmitted ? (
                            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line">
                              {activeMockQ.sharedContextText}
                            </p>
                          ) : (
                            <p className="text-xs italic text-slate-500">
                              Bấm “Nghe bài nghe” để luyện nghe chân thực (lời thoại đầy đủ sẽ mở sau khi nộp bài).
                            </p>
                          )}
                        </div>
                      )}

                      <p className="text-lg font-bold text-slate-900 dark:text-white">
                        Câu {currentQIdx + 1}: {activeMockQ.stem}
                      </p>

                      {activeMockQ.options ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {activeMockQ.options.map((opt, oi) => {
                            const selected = userAnswers[activeMockQ.id] === opt;
                            const isCorrectOpt = mockSubmitted && opt === activeMockQ.answer;
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={mockSubmitted}
                                onClick={() =>
                                  setUserAnswers((prev) => ({ ...prev, [activeMockQ.id]: opt }))
                                }
                                className={`p-3.5 rounded-xl border text-left text-sm font-semibold transition-colors ${
                                  isCorrectOpt
                                    ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                                    : selected
                                      ? 'bg-indigo-50 border-indigo-600 text-indigo-950 dark:bg-indigo-950/60 dark:text-white'
                                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                <span className="font-bold mr-2">{String.fromCharCode(65 + oi)}.</span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <input
                          type="text"
                          disabled={mockSubmitted}
                          value={userAnswers[activeMockQ.id] || ''}
                          onChange={(e) =>
                            setUserAnswers((prev) => ({ ...prev, [activeMockQ.id]: e.target.value }))
                          }
                          placeholder="Nhập câu trả lời tiếng Anh của bạn..."
                          className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                      )}

                      {mockSubmitted && (
                        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-sm space-y-1">
                          <p className="font-bold text-emerald-700 dark:text-emerald-400">
                            Đáp án chuẩn: {activeMockQ.answer}
                          </p>
                          <p className="text-slate-700 dark:text-slate-300">{activeMockQ.explanationVi}</p>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          disabled={currentQIdx === 0}
                          onClick={() => setCurrentQIdx((i) => Math.max(0, i - 1))}
                          className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold disabled:opacity-40"
                        >
                          ← Câu trước
                        </button>
                        <button
                          type="button"
                          disabled={currentQIdx >= mockQuestions.length - 1}
                          onClick={() => setCurrentQIdx((i) => Math.min(mockQuestions.length - 1, i + 1))}
                          className="px-4 py-2 rounded-xl bg-indigo-700 text-white text-sm font-semibold disabled:opacity-40"
                        >
                          Câu tiếp theo →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: CAMBRIDGE QUESTION BANK */}
      {activeTab === 'bank' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={bankLevel}
              onChange={(e) => setBankLevel(e.target.value as 'all' | CambridgeLevel)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold"
            >
              <option value="all">Tất cả 7 cấp độ Cambridge</option>
              {CAMBRIDGE_LEVELS_ORDER.map((lv) => (
                <option key={lv} value={lv}>
                  {LEVEL_META[lv].name} ({LEVEL_META[lv].cefr})
                </option>
              ))}
            </select>

            <select
              value={bankSkill}
              onChange={(e) => setBankSkill(e.target.value as 'all' | QuestionBankItem['skill'])}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold"
            >
              <option value="all">Mọi kỹ năng</option>
              <option value="vocabulary">Vocabulary</option>
              <option value="listening">Listening</option>
              <option value="reading">Reading</option>
              <option value="use-of-english">Use of English (FCE/CAE)</option>
              <option value="writing">Writing / Transformation</option>
            </select>

            <select
              value={bankDiff}
              onChange={(e) => setBankDiff(e.target.value as 'all' | QuestionBankItem['difficulty'])}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold"
            >
              <option value="all">Mọi độ khó</option>
              <option value="foundation">Foundation</option>
              <option value="standard">Standard</option>
              <option value="advanced">Advanced</option>
            </select>

            <span className="text-sm font-bold text-teal-700 dark:text-teal-400">
              Hiển thị {Math.min(40, filteredBank.length)} / {filteredBank.length} câu hỏi
            </span>
          </div>

          <div className="space-y-3">
            {filteredBank.slice(0, 40).map((q, i) => (
              <div
                key={q.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-indigo-700 dark:text-indigo-400">
                    #{i + 1} · {LEVEL_META[q.cambridgeLevel].shortName} ({q.cefrLevel}) · {q.examPart}
                  </span>
                  {q.sharedContextId && (
                    <span className="text-teal-700 dark:text-teal-400">Nhóm ngữ cảnh: {q.sharedContextId}</span>
                  )}
                </div>
                <p className="font-bold text-slate-900 dark:text-white">{q.stem}</p>
                {q.options && (
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {q.options.map((o, oi) => `${String.fromCharCode(65 + oi)}. ${o}`).join('   |   ')}
                  </p>
                )}
                <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Đáp án: {q.answer} — <span className="font-normal text-slate-600 dark:text-slate-300">{q.explanationVi}</span>
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: SMART EXAM GENERATOR & CONTEXT-SAFE SHUFFLER */}
      {activeTab === 'generator' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Cấp độ Cambridge</label>
              <select
                value={genLevel}
                onChange={(e) => setGenLevel(e.target.value as CambridgeLevel)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold"
              >
                {CAMBRIDGE_LEVELS_ORDER.map((lv) => (
                  <option key={lv} value={lv}>
                    {LEVEL_META[lv].name} ({LEVEL_META[lv].cefr})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Số lượng câu hỏi</label>
              <input
                type="number"
                min={5}
                max={30}
                value={genCount}
                onChange={(e) => setGenCount(Math.max(5, Math.min(30, Number(e.target.value) || 12)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={() => handleGenerateExam(false)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white font-bold text-sm"
              >
                Tạo đề chuẩn
              </button>
              <button
                type="button"
                onClick={() => handleGenerateExam(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm"
              >
                <Shuffle className="w-4 h-4" /> Trộn đề an toàn
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cơ chế trộn đề thông minh luôn bảo toàn nhóm câu hỏi có chung bài đọc, bài nghe hoặc chuỗi tranh (<code>sharedContextId</code>), tuyệt đối không làm tách rời ngữ cảnh chung.
          </p>

          {generatedExam.length > 0 && (
            <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{genTitle}</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 mr-2">
                    <input
                      type="checkbox"
                      checked={showGenAnswers}
                      onChange={(e) => setShowGenAnswers(e.target.checked)}
                    />
                    Kèm đáp án giáo viên
                  </label>
                  <button
                    type="button"
                    onClick={() => void exportExamDocx(genTitle, generatedExam, showGenAnswers)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold"
                  >
                    <FileText className="w-4 h-4" /> Xuất Word (.docx)
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
                  >
                    <FileDown className="w-4 h-4" /> Xuất PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleExportExcel}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold"
                  >
                    <FileSpreadsheet className="w-4 h-4" /> Xuất Excel
                  </button>
                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    JSON
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {generatedExam.map((q, idx) => (
                  <div key={`${q.id}-${idx}`} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 space-y-1">
                    <p className="text-xs font-bold text-teal-700 dark:text-teal-400">
                      Câu {idx + 1} · {q.examPart} ({q.points} điểm)
                    </p>
                    <p className="font-bold text-slate-900 dark:text-white">{q.stem}</p>
                    {q.options && (
                      <p className="text-sm text-slate-700 dark:text-slate-300">
                        {q.options.map((o, oi) => `${String.fromCharCode(65 + oi)}. ${o}`).join('   |   ')}
                      </p>
                    )}
                    {showGenAnswers && (
                      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        Đáp án: {q.answer} — {q.explanationVi}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 4: AUTOMATED DATA QUALITY VALIDATOR */}
      {activeTab === 'validator' && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
              <p className="text-xs font-bold text-slate-500">Đơn vị chủ đề (30×7)</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{qualityReport.totalUnits}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
              <p className="text-xs font-bold text-slate-500">Bộ Speaking Cambridge</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{qualityReport.totalSpeakingSets}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
              <p className="text-xs font-bold text-slate-500">Ngân hàng câu hỏi</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{qualityReport.totalQuestions}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
              <p className="text-xs font-bold text-slate-500">Bối cảnh 2D/3D</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{qualityReport.totalWorlds}/30</p>
            </div>
          </div>

          {qualityReport.issues.length === 0 ? (
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0" />
              <div>
                <h3 className="font-extrabold text-emerald-900 dark:text-emerald-200">
                  Toàn bộ học liệu Cambridge đã vượt qua kiểm định tự động!
                </h3>
                <p className="text-sm text-emerald-800 dark:text-emerald-300">
                  Không phát hiện thiếu đáp án, trùng ID, thiếu hình ảnh minh họa, thiếu Use of English (FCE/CAE) hay sai cấu trúc cấp độ.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <h3 className="text-base font-bold text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Phát hiện {qualityReport.issues.length} mục cần kiểm tra / sửa nhanh
              </h3>
              {qualityReport.issues.map((issue) => (
                <div
                  key={issue.id}
                  className="p-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold uppercase text-amber-800 dark:text-amber-300">
                      {issue.source} · {issue.severity === 'error' ? 'Lỗi' : 'Cảnh báo'}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{issue.message}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {issue.lessonRef && onOpenLessonEditor && (
                      <button
                        type="button"
                        onClick={() => onOpenLessonEditor(issue.lessonRef!)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-700 text-white text-xs font-bold"
                      >
                        <Wrench className="w-3.5 h-3.5" /> Mở trình soạn bài sửa ngay
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setFixedIssueIds((prev) => [...prev, issue.id])}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                    >
                      Đánh dấu đã xử lý
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
