import JSZip from 'jszip';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';
import type { ClassroomGroup, Lesson, SpeakingAssessment, Student } from '../types';
import { validateLessonPayload } from '../schemas/lessonSchema';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function exportLessonAsJson(lesson: Lesson) {
  const blob = new Blob([JSON.stringify(lesson, null, 2)], { type: 'application/json;charset=utf-8' });
  triggerDownload(blob, `${lesson.code || lesson.id}.json`);
}

export async function exportLessonAsZip(lesson: Lesson) {
  const zip = new JSZip();
  zip.file('lesson.json', JSON.stringify(lesson, null, 2));
  zip.file(
    'README.txt',
    `ENGLISH SPEAKING SMART – Lesson Package\nTitle: ${lesson.title}\nLevel: ${lesson.level.toUpperCase()} - ${lesson.partLabel}\nTopic: ${lesson.topic}\n`
  );
  if (lesson.illustration.customImageUrl?.startsWith('data:image/')) {
    const base64 = lesson.illustration.customImageUrl.split(',')[1];
    if (base64) {
      zip.file('assets/custom-scene.jpg', base64, { base64: true });
    }
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(blob, `${lesson.code || lesson.id}-package.zip`);
}

export function exportLessonAsPdf(lesson: Lesson) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  let y = 44;

  pdf.setFontSize(18);
  pdf.text(`ENGLISH SPEAKING SMART`, 40, y);
  y += 22;
  pdf.setFontSize(13);
  pdf.text(`${lesson.level.toUpperCase()} | ${lesson.partLabel} | Topic: ${lesson.topic}`, 40, y);
  y += 20;
  pdf.setFontSize(15);
  pdf.text(lesson.title, 40, y);
  y += 24;

  pdf.setFontSize(12);
  pdf.text('1. Key Vocabulary:', 40, y);
  y += 16;
  lesson.vocabulary.forEach((v, idx) => {
    const line = `${idx + 1}. ${v.word} ${v.phonetic} - ${v.example}`;
    const wrapped = pdf.splitTextToSize(line, 515) as string[];
    pdf.text(wrapped, 48, y);
    y += wrapped.length * 14 + 4;
  });

  y += 10;
  pdf.text('2. Sentence Patterns:', 40, y);
  y += 16;
  lesson.sentencePatterns.forEach((p) => {
    const wrapped = pdf.splitTextToSize(`- ${p}`, 515) as string[];
    pdf.text(wrapped, 48, y);
    y += wrapped.length * 14 + 4;
  });

  y += 10;
  pdf.text('3. Speaking Practice Questions:', 40, y);
  y += 16;
  lesson.questions.forEach((q, idx) => {
    if (y > 740) {
      pdf.addPage();
      y = 48;
    }
    const qLines = pdf.splitTextToSize(`Q${idx + 1}: ${q.prompt}`, 515) as string[];
    pdf.text(qLines, 48, y);
    y += qLines.length * 14 + 2;
    const aLines = pdf.splitTextToSize(`Model: ${q.modelAnswer}`, 500) as string[];
    pdf.setTextColor(70, 90, 120);
    pdf.text(aLines, 60, y);
    pdf.setTextColor(0, 0, 0);
    y += aLines.length * 14 + 8;
  });

  pdf.save(`${lesson.code || lesson.id}-worksheet.pdf`);
}

/**
 * Generates a real, valid OOXML Microsoft Word (.docx) practice worksheet via JSZip
 */
export async function exportLessonAsDocx(lesson: Lesson) {
  const zip = new JSZip();

  const paragraphs: string[] = [
    `ENGLISH SPEAKING SMART - PRACTICE WORKSHEET`,
    `${lesson.title} (${lesson.titleVi})`,
    `Level: ${lesson.level.toUpperCase()} | ${lesson.partLabel} | Topic: ${lesson.topic}`,
    ` `,
    `1. KEY VOCABULARY`,
    ...lesson.vocabulary.map((v, i) => `${i + 1}. ${v.word} ${v.phonetic} (${v.meaningVi}) — ${v.example}`),
    ` `,
    `2. SENTENCE PATTERNS`,
    ...lesson.sentencePatterns.map((p) => `• ${p}`),
    ` `,
    `3. SPEAKING QUESTIONS & HINTS`,
    ...lesson.questions.flatMap((q, i) => [
      `Question ${i + 1}: ${q.prompt}`,
      `Hint: ${q.hint}`,
      `Sample Answer: ${q.modelAnswer}`,
      ` `,
    ]),
    `4. TEACHER NOTES`,
    ...lesson.teacherGuide.map((g) => `• ${g}`),
    ` `,
    `Copyright © 2026 – Phát triển bởi Thầy Hồ Nguyễn Đa Thiện`,
  ];

  const bodyXml = paragraphs
    .map(
      (text, idx) =>
        `<w:p><w:r>${
          idx < 2 ? '<w:rPr><w:b/><w:sz w:val="28"/></w:rPr>' : '<w:rPr><w:sz w:val="22"/></w:rPr>'
        }<w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`
    )
    .join('');

  zip.file(
    '[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );

  zip.file(
    '_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`
  );

  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${bodyXml}</w:body>
</w:document>`
  );

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  triggerDownload(blob, `${lesson.code || lesson.id}-worksheet.docx`);
}

export function exportClassReportExcel(
  classroom: ClassroomGroup,
  students: Student[],
  assessments: SpeakingAssessment[]
) {
  const wb = XLSX.utils.book_new();
  const studentRows = students.map((s, idx) => ({
    STT: idx + 1,
    'Họ và tên': s.name,
    Nhóm: s.groupName || '',
    'Số sao': s.stars,
    'Số bài hoàn thành': s.lessonsCompleted,
    'Thời lượng luyện (phút)': s.practiceMinutes,
    'Từ vựng đã học': s.vocabLearned,
    'Ghi chú phụ huynh': s.parentNote || '',
  }));
  const ws1 = XLSX.utils.json_to_sheet(studentRows);
  XLSX.utils.book_append_sheet(wb, ws1, 'DanhSachHocSinh');

  const asmRows = assessments.map((a) => ({
    'Học sinh': a.studentName,
    'Bài học': a.lessonTitle,
    'Cấp độ': a.level.toUpperCase(),
    'Chế độ': a.mode === 'mock-test' ? 'Thi thử' : 'Luyện tập',
    Vocabulary: a.criteria.vocabulary,
    Grammar: a.criteria.grammar,
    Pronunciation: a.criteria.pronunciation,
    Fluency: a.criteria.fluency,
    Interaction: a.criteria.interaction,
    'Task Completion': a.criteria.taskCompletion,
    'Nhận xét': a.teacherComment,
    'Nhiệm vụ tiếp theo': a.followUpTask,
  }));
  const ws2 = XLSX.utils.json_to_sheet(asmRows.length ? asmRows : [{ 'Thông báo': 'Chưa có phiếu đánh giá' }]);
  XLSX.utils.book_append_sheet(wb, ws2, 'DanhGiaSpeaking');

  XLSX.writeFile(wb, `BaoCao-${classroom.name.replace(/\s+/g, '_')}.xlsx`);
}

export function exportClassReportPdf(
  classroom: ClassroomGroup,
  students: Student[],
  assessments: SpeakingAssessment[]
) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  let y = 44;
  pdf.setFontSize(17);
  pdf.text(`ENGLISH SPEAKING SMART - CLASS REPORT`, 40, y);
  y += 22;
  pdf.setFontSize(12);
  pdf.text(`Class: ${classroom.name} | Level: ${classroom.level.toUpperCase()} | Year: ${classroom.schoolYear}`, 40, y);
  y += 22;

  pdf.text(`Student Progress Summary (${students.length} students):`, 40, y);
  y += 18;
  students.forEach((s, i) => {
    if (y > 750) {
      pdf.addPage();
      y = 48;
    }
    pdf.text(
      `${i + 1}. ${s.name} | Stars: ${s.stars} | Lessons: ${s.lessonsCompleted} | Practice: ${s.practiceMinutes} min | Vocab: ${s.vocabLearned}`,
      44,
      y
    );
    y += 16;
  });

  if (assessments.length > 0) {
    y += 14;
    pdf.text(`Recent Speaking Assessments (${assessments.length}):`, 40, y);
    y += 16;
    assessments.slice(0, 12).forEach((a) => {
      if (y > 740) {
        pdf.addPage();
        y = 48;
      }
      const line = `${a.studentName} - ${a.lessonTitle}: Vocab=${a.criteria.vocabulary}, Pron=${a.criteria.pronunciation}, Fluency=${a.criteria.fluency}`;
      const wrapped = pdf.splitTextToSize(line, 515) as string[];
      pdf.text(wrapped, 44, y);
      y += wrapped.length * 14 + 4;
    });
  }

  pdf.save(`ClassReport-${classroom.name.replace(/\s+/g, '_')}.pdf`);
}

export async function parseStudentsFromSpreadsheet(file: File): Promise<string[]> {
  const ext = file.name.toLowerCase();
  if (ext.endsWith('.csv') || ext.endsWith('.txt')) {
    const text = await file.text();
    return text
      .split(/\r?\n/)
      .map((line) => line.split(',')[0].trim().replace(/^"|"$/g, ''))
      .filter((n) => n && n.toLowerCase() !== 'name' && n.toLowerCase() !== 'họ và tên' && n.toLowerCase() !== 'stt');
  }
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1 });
  const names: string[] = [];
  for (const row of rows) {
    if (!Array.isArray(row)) continue;
    const candidate = row.find((cell) => typeof cell === 'string' && cell.trim().length >= 2 && !/^(stt|name|họ|tên)/i.test(cell.trim()));
    if (typeof candidate === 'string') {
      names.push(candidate.trim());
    }
  }
  return names;
}

export async function importLessonFromFile(file: File): Promise<{
  lesson?: Lesson;
  extractedText?: string;
  extractedImageDataUrl?: string;
  pdfPages?: Array<{ pageNum: number; dataUrl: string; text: string }>;
  error?: string;
}> {
  const lower = file.name.toLowerCase();

  // 1. JSON Lesson
  if (lower.endsWith('.json')) {
    const text = await file.text();
    try {
      const parsed = JSON.parse(text);
      const result = validateLessonPayload(parsed);
      if (!result.success) {
        return { error: 'Tệp JSON không đúng cấu trúc học liệu ENGLISH SPEAKING SMART.' };
      }
      return { lesson: { ...(result.data as Lesson), id: `custom-${Date.now()}`, isCustom: true } };
    } catch {
      return { error: 'Không thể đọc tệp JSON.' };
    }
  }

  // 2. ZIP Lesson Bundle
  if (lower.endsWith('.zip')) {
    const zip = await JSZip.loadAsync(file);
    const jsonFile = zip.file('lesson.json');
    if (!jsonFile) {
      return { error: 'Tệp ZIP không chứa lesson.json hợp lệ.' };
    }
    const text = await jsonFile.async('string');
    const parsed = JSON.parse(text);
    const check = validateLessonPayload(parsed);
    if (!check.success) {
      return { error: 'Dữ liệu lesson.json trong ZIP không hợp lệ.' };
    }
    return { lesson: { ...(check.data as Lesson), id: `custom-${Date.now()}`, isCustom: true } };
  }

  // 3. DOCX via Mammoth.js
  if (lower.endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    const res = await mammoth.extractRawText({ arrayBuffer });
    return {
      extractedText: res.value.trim(),
    };
  }

  // 4. PDF via PDF.js (renders pages + extracts selectable text; supports scanned PDFs directly as images!)
  if (lower.endsWith('.pdf')) {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
    const buf = await file.arrayBuffer();
    const pdfDoc = await pdfjsLib.getDocument({ data: buf }).promise;
    const maxPages = Math.min(pdfDoc.numPages, 6);
    const pages: Array<{ pageNum: number; dataUrl: string; text: string }> = [];

    for (let p = 1; p <= maxPages; p++) {
      const page = await pdfDoc.getPage(p);
      const viewport = page.getViewport({ scale: 1.35 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      }
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((it) => ('str' in it ? it.str : ''))
        .join(' ')
        .trim();
      pages.push({
        pageNum: p,
        dataUrl: canvas.toDataURL('image/jpeg', 0.85),
        text: pageText,
      });
    }

    return {
      pdfPages: pages,
      extractedText: pages.map((p) => p.text).filter(Boolean).join('\n\n'),
      extractedImageDataUrl: pages[0]?.dataUrl,
    };
  }

  // 5. Image (JPG, PNG, WebP)
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png') || lower.endsWith('.webp')) {
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(file);
    });
    return { extractedImageDataUrl: dataUrl };
  }

  return { error: 'Định dạng tệp chưa được hỗ trợ. Hỗ trợ: JPG, PNG, WebP, PDF, DOCX, JSON, ZIP.' };
}
