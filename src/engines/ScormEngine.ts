import JSZip from 'jszip';
import type { CambridgeThematicUnit } from '../types';
import { LEVEL_META } from '../data/assets';

export type ScormVersion = '1.2' | '2004';

export interface ScormExportOptions {
  version: ScormVersion;
  passingScore: number;
  organizationName?: string;
}

export interface ScormValidationReport {
  fileName: string;
  fileSizeKb: number;
  valid: boolean;
  detectedVersion: 'SCORM 1.2' | 'SCORM 2004' | 'Không xác định';
  hasManifest: boolean;
  hasOrganizations: boolean;
  hasResources: boolean;
  launchHref: string | null;
  launchFileExists: boolean;
  fileCount: number;
  checks: Array<{ label: string; passed: boolean; detail: string }>;
}

export interface LmsLearnerRecord {
  id: string;
  studentName: string;
  className: string;
  cambridgeLevel: string;
  lessonTitle: string;
  completionStatus: 'completed' | 'incomplete' | 'passed' | 'failed';
  scorePercent: number;
  durationMinutes: number;
  updatedAt: string;
  source: 'local-app' | 'imported-lms';
}

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildScormPreviewHtml(
  unit: CambridgeThematicUnit,
  options: ScormExportOptions,
): string {
  const meta = LEVEL_META[unit.cambridgeLevel];
  const quizItems = [
    ...unit.reading.questions.slice(0, 3),
    ...unit.listening.questions.slice(0, 2),
  ].filter((q) => q.options && q.options.length > 0);

  const safeQuiz =
    quizItems.length > 0
      ? quizItems
      : unit.vocabulary.slice(0, 4).map((v, idx) => ({
          id: `v-q-${idx}`,
          prompt: `What is the Vietnamese meaning of "${v.word}"?`,
          options: [
            v.meaningVi,
            unit.vocabulary[(idx + 1) % unit.vocabulary.length]?.meaningVi || 'đồ vật',
            unit.vocabulary[(idx + 2) % unit.vocabulary.length]?.meaningVi || 'hoạt động',
            unit.vocabulary[(idx + 3) % unit.vocabulary.length]?.meaningVi || 'địa điểm',
          ],
          answer: v.meaningVi,
          explanationVi: `${v.word} (${v.phonetic}): ${v.meaningVi}. Example: ${v.example}`,
        }));

  const quizJson = JSON.stringify(
    safeQuiz.map((q) => ({
      prompt: q.prompt,
      options: q.options || [],
      answer: q.answer,
      explanationVi: q.explanationVi,
    })),
  );

  const vocabHtml = unit.vocabulary
    .slice(0, 6)
    .map(
      (v) => `
      <div class="card">
        <div class="word-row">
          <strong>${escapeHtml(v.word)}</strong>
          <span class="ipa">${escapeHtml(v.phonetic)}</span>
          <button type="button" class="speak-btn" onclick="speakWord('${escapeHtml(v.word).replace(/'/g, "\\'")}')">Nghe</button>
        </div>
        <p class="vi">${escapeHtml(v.meaningVi)}</p>
        <p class="ex">${escapeHtml(v.example)}</p>
      </div>`,
    )
    .join('');

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(unit.code)} – ${escapeHtml(unit.title)} (SCORM ${options.version})</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; background: #f8fafc; color: #0f172a; line-height: 1.55; }
    .topbar { background: #162c53; color: #fff; padding: 16px 24px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; }
    .topbar h1 { margin: 0; font-size: 20px; }
    .topbar p { margin: 4px 0 0; font-size: 14px; color: #cbd5e1; }
    .wrap { max-width: 960px; margin: 24px auto; padding: 0 16px 40px; }
    .section { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; margin-bottom: 20px; }
    .section h2 { margin: 0 0 12px; font-size: 18px; color: #162c53; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .card { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; background: #f8fafc; }
    .word-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .ipa { font-size: 13px; color: #4f46e5; }
    .vi { margin: 6px 0 4px; font-weight: 600; font-size: 15px; }
    .ex { margin: 0; font-size: 13px; color: #475569; }
    .speak-btn { border: none; background: #e0e7ff; color: #1e3a8a; padding: 4px 10px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 13px; }
    .q-block { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 12px; }
    .opt-btn { display: block; width: 100%; text-align: left; margin-top: 8px; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; cursor: pointer; font-size: 15px; }
    .opt-btn.selected { border-color: #162c53; background: #eff6ff; font-weight: 700; }
    .primary-btn { background: #162c53; color: #fff; border: none; padding: 12px 20px; border-radius: 10px; font-size: 15px; font-weight: 700; cursor: pointer; }
    .result { margin-top: 14px; padding: 14px; border-radius: 10px; background: #ecfdf5; border: 1px solid #a7f3d0; font-weight: 600; }
    .scorm-log { font-family: ui-monospace, monospace; font-size: 12px; background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 10px; max-height: 150px; overflow: auto; }
  </style>
</head>
<body>
  <header class="topbar">
    <div>
      <h1>${escapeHtml(unit.code)} – ${escapeHtml(unit.title)}</h1>
      <p>${escapeHtml(meta.fullName)} (${escapeHtml(meta.cefr)}) · ${escapeHtml(unit.titleVi)} · Chuẩn SCORM ${options.version}</p>
    </div>
    <div style="font-size:14px;font-weight:700;">Mức đạt: ${options.passingScore}%</div>
  </header>

  <main class="wrap">
    <section class="section">
      <h2>1. Từ vựng trọng tâm (Cambridge Vocabulary)</h2>
      <div class="grid">${vocabHtml}</div>
    </section>

    <section class="section">
      <h2>2. Bài đọc hiểu &amp; Luyện tập nhanh</h2>
      <p style="font-size:15px;color:#334155;margin-top:0;">${escapeHtml(unit.reading.passage)}</p>
      <div id="quiz-root"></div>
      <button type="button" class="primary-btn" onclick="submitQuiz()">Nộp bài &amp; Gửi điểm SCORM</button>
      <div id="result-box"></div>
    </section>

    <section class="section">
      <h2>3. Nhật ký giao tiếp SCORM ${options.version} API</h2>
      <div id="scorm-log" class="scorm-log"></div>
    </section>
  </main>

  <script>
    const SCORM_VERSION = "${options.version}";
    const PASSING_SCORE = ${options.passingScore};
    const QUIZ = ${quizJson};
    const answers = {};

    function logApi(msg) {
      const el = document.getElementById('scorm-log');
      const line = '[' + new Date().toLocaleTimeString() + '] ' + msg;
      if (el) el.innerHTML += line + '<br/>';
      try { window.parent.postMessage({ type: 'ENGLISH_SMART_SCORM_EVENT', message: line }, '*'); } catch (e) {}
    }

    function findApi(win) {
      let attempts = 0;
      while (win && attempts < 10) {
        if (SCORM_VERSION === '2004' && win.API_1484_11) return win.API_1484_11;
        if (SCORM_VERSION === '1.2' && win.API) return win.API;
        if (win.parent === win) break;
        win = win.parent;
        attempts++;
      }
      return null;
    }

    const scormApi = findApi(window);
    if (scormApi) {
      if (SCORM_VERSION === '2004') {
        scormApi.Initialize('');
        scormApi.SetValue('cmi.completion_status', 'incomplete');
        logApi('API_1484_11.Initialize("") -> connected to LMS');
      } else {
        scormApi.LMSInitialize('');
        scormApi.LMSSetValue('cmi.core.lesson_status', 'incomplete');
        logApi('API.LMSInitialize("") -> connected to LMS');
      }
    } else {
      logApi('Chế độ xem trước độc lập (không có LMS host) — ghi nhận sự kiện SCORM mô phỏng.');
    }

    function speakWord(w) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(w);
        u.lang = 'en-GB';
        window.speechSynthesis.speak(u);
      }
    }

    function renderQuiz() {
      const root = document.getElementById('quiz-root');
      root.innerHTML = QUIZ.map((q, idx) => {
        const opts = q.options.map((opt, oi) =>
          '<button type="button" class="opt-btn ' + (answers[idx] === opt ? 'selected' : '') + '" onclick="pick(' + idx + ',' + oi + ')">' +
          String.fromCharCode(65 + oi) + '. ' + opt + '</button>'
        ).join('');
        return '<div class="q-block"><div><strong>Câu ' + (idx + 1) + ':</strong> ' + q.prompt + '</div>' + opts + '</div>';
      }).join('');
    }

    window.pick = function(qi, oi) {
      answers[qi] = QUIZ[qi].options[oi];
      renderQuiz();
    };

    window.submitQuiz = function() {
      let correct = 0;
      QUIZ.forEach((q, idx) => {
        if (answers[idx] === q.answer) correct++;
      });
      const score = Math.round((correct / Math.max(1, QUIZ.length)) * 100);
      const passed = score >= PASSING_SCORE;
      const box = document.getElementById('result-box');
      box.innerHTML = '<div class="result">Kết quả luyện tập nội bộ: ' + correct + '/' + QUIZ.length + ' câu đúng (' + score + '%) — ' + (passed ? 'Đạt chuẩn hoàn thành' : 'Chưa đạt mức ' + PASSING_SCORE + '%, hãy thử lại') + '.</div>';

      if (scormApi) {
        if (SCORM_VERSION === '2004') {
          scormApi.SetValue('cmi.score.raw', String(score));
          scormApi.SetValue('cmi.score.min', '0');
          scormApi.SetValue('cmi.score.max', '100');
          scormApi.SetValue('cmi.score.scaled', String((score / 100).toFixed(2)));
          scormApi.SetValue('cmi.completion_status', 'completed');
          scormApi.SetValue('cmi.success_status', passed ? 'passed' : 'failed');
          scormApi.Commit('');
          logApi('SCORM 2004 Commit -> score=' + score + ', success=' + (passed ? 'passed' : 'failed'));
        } else {
          scormApi.LMSSetValue('cmi.core.score.raw', String(score));
          scormApi.LMSSetValue('cmi.core.score.min', '0');
          scormApi.LMSSetValue('cmi.core.score.max', '100');
          scormApi.LMSSetValue('cmi.core.lesson_status', passed ? 'passed' : 'completed');
          scormApi.LMSCommit('');
          logApi('SCORM 1.2 LMSCommit -> score=' + score + ', status=' + (passed ? 'passed' : 'completed'));
        }
      } else {
        logApi('Simulated SCORM ' + SCORM_VERSION + ' Commit -> score=' + score + '%, status=' + (passed ? 'passed' : 'incomplete'));
      }
      try {
        window.parent.postMessage({ type: 'ENGLISH_SMART_SCORM_SCORE', score, passed, unitCode: '${escapeHtml(unit.code)}' }, '*');
      } catch (e) {}
    };

    window.addEventListener('beforeunload', function() {
      if (!scormApi) return;
      if (SCORM_VERSION === '2004') scormApi.Terminate('');
      else scormApi.LMSFinish('');
    });

    renderQuiz();
  </script>
</body>
</html>`;
}

function buildManifestXml(unit: CambridgeThematicUnit, options: ScormExportOptions): string {
  const orgName = options.organizationName || 'ENGLISH SMART Cambridge English';
  const safeId = unit.code.replace(/[^A-Za-z0-9_-]/g, '_');

  if (options.version === '1.2') {
    return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST_${safeId}_SCORM12" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG_${safeId}">
    <organization identifier="ORG_${safeId}">
      <title>${escapeXml(orgName)} – ${escapeXml(unit.title)}</title>
      <item identifier="ITEM_${safeId}" identifierref="RES_${safeId}">
        <title>${escapeXml(unit.code)}: ${escapeXml(unit.title)}</title>
        <adlcp:masteryscore>${options.passingScore}</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_${safeId}" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html" />
      <file href="metadata.json" />
    </resource>
  </resources>
</manifest>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="MANIFEST_${safeId}_SCORM2004" version="1.0"
  xmlns="http://www.imsglobal.org/xsd/imscp_v1p1"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_v1p3"
  xmlns:imsss="http://www.imsglobal.org/xsd/imsss">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>2004 4th Edition</schemaversion>
  </metadata>
  <organizations default="ORG_${safeId}">
    <organization identifier="ORG_${safeId}">
      <title>${escapeXml(orgName)} – ${escapeXml(unit.title)}</title>
      <item identifier="ITEM_${safeId}" identifierref="RES_${safeId}">
        <title>${escapeXml(unit.code)}: ${escapeXml(unit.title)}</title>
        <imsss:sequencing>
          <imsss:objectives>
            <imsss:primaryObjective objectiveID="PRIMARY_${safeId}" satisfiedByMeasure="true">
              <imsss:minNormalizedMeasure>${(options.passingScore / 100).toFixed(2)}</imsss:minNormalizedMeasure>
            </imsss:primaryObjective>
          </imsss:objectives>
        </imsss:sequencing>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES_${safeId}" type="webcontent" adlcp:scormType="sco" href="index.html">
      <file href="index.html" />
      <file href="metadata.json" />
    </resource>
  </resources>
</manifest>`;
}

/** Generate & trigger download of a real SCORM 1.2 or SCORM 2004 ZIP package */
export async function exportScormPackage(
  unit: CambridgeThematicUnit,
  options: ScormExportOptions,
): Promise<{ fileName: string; sizeKb: number }> {
  const zip = new JSZip();
  zip.file('imsmanifest.xml', buildManifestXml(unit, options));
  zip.file('index.html', buildScormPreviewHtml(unit, options));
  zip.file(
    'metadata.json',
    JSON.stringify(
      {
        generator: 'ENGLISH SMART – Cambridge English Learning & Practice',
        author: 'Thầy Hồ Nguyễn Đa Thiện',
        scormVersion: options.version,
        unitId: unit.id,
        unitCode: unit.code,
        cambridgeLevel: unit.cambridgeLevel,
        cefrLevel: unit.cefrLevel,
        passingScore: options.passingScore,
        exportedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const fileName = `english-smart-${unit.code.toLowerCase()}-scorm-${options.version.replace('.', '')}.zip`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);

  return { fileName, sizeKb: Math.max(1, Math.round(blob.size / 1024)) };
}

/** Validate any uploaded SCORM .zip package */
export async function validateScormZip(file: File): Promise<ScormValidationReport> {
  const zip = await JSZip.loadAsync(file);
  const fileNames = Object.keys(zip.files).filter((n) => !zip.files[n].dir);
  const manifestEntry = zip.file('imsmanifest.xml') || zip.file(/imsmanifest\.xml$/i)[0];

  let manifestText = '';
  if (manifestEntry) {
    manifestText = await manifestEntry.async('text');
  }

  const hasManifest = Boolean(manifestEntry);
  const hasOrganizations = /<organizations[\s>]/i.test(manifestText);
  const hasResources = /<resources[\s>]/i.test(manifestText);

  let detectedVersion: ScormValidationReport['detectedVersion'] = 'Không xác định';
  if (/2004|adlcp_v1p3/i.test(manifestText)) detectedVersion = 'SCORM 2004';
  else if (/1\.2|adlcp_rootv1p2/i.test(manifestText)) detectedVersion = 'SCORM 1.2';

  const hrefMatch = manifestText.match(/<resource[^>]*href=["']([^"']+)["']/i);
  const launchHref = hrefMatch ? hrefMatch[1] : null;
  const launchFileExists = launchHref
    ? fileNames.some((n) => n === launchHref || n.endsWith(`/${launchHref}`))
    : false;

  const checks = [
    {
      label: 'Tồn tại tệp imsmanifest.xml ở gốc gói',
      passed: hasManifest,
      detail: hasManifest ? 'Đã tìm thấy imsmanifest.xml hợp lệ.' : 'Thiếu imsmanifest.xml — LMS sẽ không nhận gói SCORM.',
    },
    {
      label: 'Nhận diện chuẩn phiên bản SCORM',
      passed: detectedVersion !== 'Không xác định',
      detail: detectedVersion !== 'Không xác định' ? `Phát hiện chuẩn ${detectedVersion}.` : 'Không xác định được schemaversion 1.2 hoặc 2004.',
    },
    {
      label: 'Cấu trúc <organizations> và <resources>',
      passed: hasOrganizations && hasResources,
      detail: hasOrganizations && hasResources ? 'Đủ nút <organizations> và <resources>.' : 'Thiếu thẻ khai báo tổ chức hoặc tài nguyên.',
    },
    {
      label: 'Tệp khởi chạy (Launch href) tồn tại trong gói',
      passed: launchFileExists,
      detail: launchHref
        ? launchFileExists
          ? `Tìm thấy tệp khởi chạy "${launchHref}".`
          : `Manifest trỏ đến "${launchHref}" nhưng không tìm thấy trong file ZIP.`
        : 'Không tìm thấy thuộc tính href trong thẻ <resource>.',
    },
  ];

  return {
    fileName: file.name,
    fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
    valid: checks.every((c) => c.passed),
    detectedVersion,
    hasManifest,
    hasOrganizations,
    hasResources,
    launchHref,
    launchFileExists,
    fileCount: fileNames.length,
    checks,
  };
}

/** Export LMS Gradebook Report in CSV (Excel / Moodle / Canvas compatible) */
export function exportLmsReportCsv(records: LmsLearnerRecord[]): void {
  const header = [
    'Student Name',
    'Class',
    'Cambridge Level',
    'Lesson / Unit',
    'Status',
    'Score (%)',
    'Duration (min)',
    'Updated At',
    'Source',
  ];
  const rows = records.map((r) => [
    r.studentName,
    r.className,
    r.cambridgeLevel,
    r.lessonTitle,
    r.completionStatus,
    String(r.scorePercent),
    String(r.durationMinutes),
    r.updatedAt,
    r.source,
  ]);
  const csv = [header, ...rows]
    .map((cols) => cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `english-smart-lms-report-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Export LMS Gradebook Report in JSON */
export function exportLmsReportJson(records: LmsLearnerRecord[]): void {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          system: 'ENGLISH SMART – Cambridge English Learning & Practice',
          exportedAt: new Date().toISOString(),
          totalRecords: records.length,
          records,
        },
        null,
        2,
      ),
    ],
    { type: 'application/json' },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `english-smart-lms-report-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Parse imported LMS CSV or JSON report */
export async function parseLmsReportFile(file: File): Promise<LmsLearnerRecord[]> {
  const text = await file.text();
  if (file.name.toLowerCase().endsWith('.json')) {
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed.records) ? parsed.records : [];
    return list.map((item: Record<string, unknown>, idx: number) => ({
      id: `imp-${Date.now()}-${idx}`,
      studentName: String(item.studentName || item.name || `Học sinh ${idx + 1}`),
      className: String(item.className || item.class || 'Lớp nhập LMS'),
      cambridgeLevel: String(item.cambridgeLevel || item.level || 'PET – B1'),
      lessonTitle: String(item.lessonTitle || item.lesson || 'Cambridge Practice'),
      completionStatus:
        item.completionStatus === 'passed' ||
        item.completionStatus === 'failed' ||
        item.completionStatus === 'incomplete'
          ? item.completionStatus
          : 'completed',
      scorePercent: Number(item.scorePercent ?? item.score ?? 80) || 0,
      durationMinutes: Number(item.durationMinutes ?? 15) || 15,
      updatedAt: String(item.updatedAt || new Date().toISOString().slice(0, 10)),
      source: 'imported-lms',
    }));
  }

  // CSV parsing (handles quoted values cleanly)
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length <= 1) return [];

  return lines.slice(1).map((line, idx) => {
    const cols = line
      .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
      .map((c) => c.replace(/^"|"$/g, '').replace(/""/g, '"').trim());
    const score = Number(cols[5] ?? 80);
    return {
      id: `imp-csv-${Date.now()}-${idx}`,
      studentName: cols[0] || `Học sinh ${idx + 1}`,
      className: cols[1] || 'Lớp nhập LMS',
      cambridgeLevel: cols[2] || 'PET – B1',
      lessonTitle: cols[3] || 'Cambridge Practice',
      completionStatus:
        cols[4] === 'passed' || cols[4] === 'failed' || cols[4] === 'incomplete'
          ? cols[4]
          : 'completed',
      scorePercent: Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 0,
      durationMinutes: Number(cols[6] ?? 15) || 15,
      updatedAt: cols[7] || new Date().toISOString().slice(0, 10),
      source: 'imported-lms',
    };
  });
}
