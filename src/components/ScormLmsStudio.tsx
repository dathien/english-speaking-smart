import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  FileArchive,
  FileCheck2,
  FileSpreadsheet,
  FileUp,
  Package,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { LEVEL_META } from '../data/assets';
import { getThematicUnitsByLevel } from '../data/cambridgeCurriculumData';
import { useCambridge } from '../context/CambridgeContext';
import { db } from '../engines/StorageEngine';
import {
  buildScormPreviewHtml,
  exportLmsReportCsv,
  exportLmsReportJson,
  exportScormPackage,
  parseLmsReportFile,
  validateScormZip,
  type LmsLearnerRecord,
  type ScormValidationReport,
  type ScormVersion,
} from '../engines/ScormEngine';

export type ScormStudioTab = 'export' | 'validate' | 'preview' | 'analytics';

interface ScormLmsStudioProps {
  initialTab?: ScormStudioTab;
  initialVersion?: ScormVersion;
}

const IMPORTED_LMS_KEY = 'english_smart_imported_lms_v1';

export const ScormLmsStudio: React.FC<ScormLmsStudioProps> = ({
  initialTab = 'export',
  initialVersion = '1.2',
}) => {
  const { level, progress } = useCambridge();
  const levelMeta = LEVEL_META[level];
  const unitsForLevel = useMemo(() => getThematicUnitsByLevel(level), [level]);

  const [tab, setTab] = useState<ScormStudioTab>(initialTab);
  const [selectedUnitId, setSelectedUnitId] = useState<string>(unitsForLevel[0]?.id || '');
  const [scormVersion, setScormVersion] = useState<ScormVersion>(initialVersion);
  const [passingScore, setPassingScore] = useState<number>(70);
  const [orgName, setOrgName] = useState<string>('ENGLISH SMART – Cambridge English');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [exporting, setExporting] = useState<boolean>(false);

  // Validator state
  const [validationReport, setValidationReport] = useState<ScormValidationReport | null>(null);
  const [validationError, setValidationError] = useState<string>('');

  // Preview telemetry
  const [previewLogs, setPreviewLogs] = useState<string[]>([]);

  // Learning Analytics & LMS Records
  const [localRecords, setLocalRecords] = useState<LmsLearnerRecord[]>([]);
  const [importedRecords, setImportedRecords] = useState<LmsLearnerRecord[]>(() => {
    try {
      const raw = localStorage.getItem(IMPORTED_LMS_KEY);
      return raw ? (JSON.parse(raw) as LmsLearnerRecord[]) : [];
    } catch {
      return [];
    }
  });
  const [analyticsSummary, setAnalyticsSummary] = useState({
    studentCount: 0,
    assessmentCount: 0,
    recordingCount: 0,
    avgScore: 0,
  });

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setScormVersion(initialVersion);
  }, [initialVersion]);

  useEffect(() => {
    if (!unitsForLevel.some((u) => u.id === selectedUnitId) && unitsForLevel[0]) {
      setSelectedUnitId(unitsForLevel[0].id);
    }
  }, [unitsForLevel, selectedUnitId]);

  const selectedUnit = useMemo(
    () => unitsForLevel.find((u) => u.id === selectedUnitId) || unitsForLevel[0],
    [unitsForLevel, selectedUnitId],
  );

  // Listen to preview iframe SCORM events
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      if (ev.data?.type === 'ENGLISH_SMART_SCORM_EVENT' && typeof ev.data.message === 'string') {
        setPreviewLogs((prev) => [...prev.slice(-15), ev.data.message]);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Load real IndexedDB data for Learning Analytics & LMS reporting
  useEffect(() => {
    let active = true;
    const loadAnalytics = async () => {
      const [classes, students, assessments, recordings] = await Promise.all([
        db.classes.toArray(),
        db.students.toArray(),
        db.assessments.toArray(),
        db.recordings.toArray(),
      ]);
      if (!active) return;

      const classMap = new Map(classes.map((c) => [c.id, c]));
      const ratingScore: Record<string, number> = {
        'Needs Practice': 50,
        Developing: 65,
        Good: 80,
        'Very Good': 90,
        Excellent: 98,
      };

      const rows: LmsLearnerRecord[] = assessments.map((a) => {
        const vals = Object.values(a.criteria).map((r) => ratingScore[r] ?? 75);
        const avg = Math.round(vals.reduce((s, v) => s + v, 0) / Math.max(1, vals.length));
        return {
          id: a.id,
          studentName: a.studentName,
          className: classes[0]?.name || 'Lớp Cambridge',
          cambridgeLevel: `${LEVEL_META[a.level].shortName} – ${LEVEL_META[a.level].cefr}`,
          lessonTitle: a.lessonTitle,
          completionStatus: avg >= 70 ? 'passed' : 'completed',
          scorePercent: avg,
          durationMinutes: Math.max(1, Math.round((a.durationSeconds || 180) / 60)),
          updatedAt: new Date(a.createdAt).toISOString().slice(0, 10),
          source: 'local-app',
        };
      });

      // Add student progress summary rows if no rubric assessments yet
      if (rows.length === 0) {
        students.forEach((stu) => {
          const cls = classMap.get(stu.classId);
          rows.push({
            id: `stu-lms-${stu.id}`,
            studentName: stu.name,
            className: cls?.name || 'Lớp Cambridge',
            cambridgeLevel: cls
              ? `${LEVEL_META[cls.level].shortName} – ${LEVEL_META[cls.level].cefr}`
              : `${levelMeta.shortName} – ${levelMeta.cefr}`,
            lessonTitle: `Tiến độ học tập (${stu.lessonsCompleted} bài hoàn thành)`,
            completionStatus: stu.lessonsCompleted > 0 ? 'completed' : 'incomplete',
            scorePercent: Math.min(100, 60 + stu.stars * 2),
            durationMinutes: Math.max(10, stu.practiceMinutes),
            updatedAt: new Date().toISOString().slice(0, 10),
            source: 'local-app',
          });
        });
      }

      const avgScore =
        rows.length > 0
          ? Math.round(rows.reduce((s, r) => s + r.scorePercent, 0) / rows.length)
          : 0;

      setLocalRecords(rows);
      setAnalyticsSummary({
        studentCount: students.length,
        assessmentCount: assessments.length,
        recordingCount: recordings.length,
        avgScore,
      });
    };

    void loadAnalytics();
    return () => {
      active = false;
    };
  }, [levelMeta.cefr, levelMeta.shortName]);

  const allLmsRecords = useMemo(
    () => [...importedRecords, ...localRecords],
    [importedRecords, localRecords],
  );

  const previewHtml = useMemo(() => {
    if (!selectedUnit) return '';
    return buildScormPreviewHtml(selectedUnit, {
      version: scormVersion,
      passingScore,
      organizationName: orgName,
    });
  }, [selectedUnit, scormVersion, passingScore, orgName]);

  const handleExportScorm = async (ver: ScormVersion) => {
    if (!selectedUnit) return;
    setExporting(true);
    setStatusMsg('');
    try {
      const res = await exportScormPackage(selectedUnit, {
        version: ver,
        passingScore,
        organizationName: orgName,
      });
      setScormVersion(ver);
      setStatusMsg(
        `Đã xuất thành công gói SCORM ${ver}: ${res.fileName} (${res.sizeKb} KB) kèm imsmanifest.xml và bài học tương tác.`,
      );
    } catch {
      setStatusMsg('Không thể tạo tệp SCORM ZIP. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  const handleValidateZip = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setValidationError('');
    try {
      const report = await validateScormZip(file);
      setValidationReport(report);
    } catch {
      setValidationReport(null);
      setValidationError('Tệp tải lên không phải định dạng ZIP hợp lệ hoặc bị hỏng.');
    }
    e.target.value = '';
  };

  const handleImportLms = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseLmsReportFile(file);
      if (parsed.length === 0) {
        setStatusMsg('Không tìm thấy dữ liệu học sinh hợp lệ trong tệp báo cáo LMS.');
      } else {
        const next = [...parsed, ...importedRecords];
        setImportedRecords(next);
        try {
          localStorage.setItem(IMPORTED_LMS_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota
        }
        setStatusMsg(`Đã nhập thành công ${parsed.length} dòng báo cáo LMS từ "${file.name}".`);
        setTab('analytics');
      }
    } catch {
      setStatusMsg('Lỗi đọc tệp báo cáo LMS. Hãy dùng tệp CSV hoặc JSON chuẩn.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Studio Sub-tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              ['export', 'Xuất SCORM 1.2 & 2004', Package],
              ['validate', 'Kiểm tra gói SCORM', FileCheck2],
              ['preview', 'Xem trước học liệu', Eye],
              ['analytics', 'Theo dõi kết quả & Báo cáo LMS', BarChart3],
            ] as Array<[ScormStudioTab, string, React.ComponentType<{ className?: string }>]>
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[10px] text-[15px] font-bold whitespace-nowrap shrink-0 transition ${
                tab === id
                  ? 'bg-[#162C53] text-white dark:bg-indigo-600'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <span className="text-[15px] font-semibold text-slate-500 dark:text-slate-400">
          Cấp độ hiện tại: {levelMeta.shortName} – {levelMeta.cefr}
        </span>
      </div>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-[15px] font-semibold text-emerald-900 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}

      {/* TAB 1: EXPORT SCORM 1.2 & 2004 */}
      {tab === 'export' && selectedUnit && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-[#162C53] dark:text-white">
                Đóng gói học liệu Cambridge chuẩn SCORM 1.2 &amp; SCORM 2004
              </h2>
              <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-300">
                Xuất tệp ZIP hoàn chỉnh gồm <code>imsmanifest.xml</code>, bài giảng từ vựng có âm thanh, bài đọc hiểu và bài tập trắc nghiệm ghi nhận điểm lên Moodle, Canvas, LMS trường học.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[15px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  Chọn bài học Cambridge ({levelMeta.shortName} – {levelMeta.cefr})
                </label>
                <select
                  value={selectedUnit.id}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                  className="w-full min-h-[44px] rounded-[10px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-[15px] text-slate-900 dark:text-white"
                >
                  {unitsForLevel.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.code} – {u.title} ({u.titleVi})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[15px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Mức điểm đạt (Mastery Score %)
                  </label>
                  <input
                    type="number"
                    min={40}
                    max={100}
                    step={5}
                    value={passingScore}
                    onChange={(e) => setPassingScore(Math.min(100, Math.max(40, Number(e.target.value) || 70)))}
                    className="w-full min-h-[44px] rounded-[10px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-[15px] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[15px] font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                    Tên đơn vị / Tổ chức (Manifest)
                  </label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="w-full min-h-[44px] rounded-[10px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-[15px]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExportScorm('1.2')}
                className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] bg-[#162C53] px-5 text-[15px] font-bold text-white hover:bg-slate-800 disabled:opacity-60 whitespace-nowrap"
              >
                <Download className="h-[18px] w-[18px] shrink-0" />
                <span>Xuất gói SCORM 1.2 (.zip)</span>
              </button>
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExportScorm('2004')}
                className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] bg-indigo-600 px-5 text-[15px] font-bold text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
              >
                <FileArchive className="h-[18px] w-[18px] shrink-0" />
                <span>Xuất gói SCORM 2004 (.zip)</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('preview')}
                className="inline-flex items-center gap-2 min-h-[44px] rounded-[10px] border border-slate-300 dark:border-slate-700 px-4 text-[15px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Eye className="h-[18px] w-[18px] shrink-0" />
                <span>Xem trước trực tiếp</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-[#162C53] dark:text-white">
              Cấu trúc bên trong gói SCORM
            </h3>
            <ul className="space-y-2.5 text-[15px] text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>imsmanifest.xml</strong>: Khai báo chuẩn ADL SCORM 1.2 hoặc SCORM 2004 4th Edition kèm Mastery Score.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>index.html</strong>: Học liệu Cambridge chạy độc lập không cần Internet, tự dò <code>window.API</code> (1.2) hoặc <code>API_1484_11</code> (2004).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>metadata.json</strong>: Lưu thông tin cấp độ CEFR, mã bài học và thời điểm xuất gói.
                </span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* TAB 2: VALIDATE SCORM ZIP */}
      {tab === 'validate' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-[#162C53] dark:text-white">
              Kiểm tra hợp lệ gói SCORM (.zip) trước khi tải lên LMS
            </h2>
            <p className="mt-1 text-[15px] text-slate-600 dark:text-slate-300">
              Chọn bất kỳ tệp SCORM ZIP nào để kiểm tra tự động <code>imsmanifest.xml</code>, phiên bản 1.2/2004, cấu trúc tổ chức và tệp khởi chạy <code>href</code>.
            </p>
          </div>

          <label className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/20 p-8 cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition">
            <FileUp className="h-8 w-8 text-indigo-600" />
            <span className="text-[15px] font-bold text-[#162C53] dark:text-white">
              Chọn tệp SCORM (.zip) từ máy tính để kiểm tra
            </span>
            <input type="file" accept=".zip" onChange={(e) => void handleValidateZip(e)} className="hidden" />
          </label>

          {validationError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[15px] font-semibold text-red-800">
              {validationError}
            </div>
          )}

          {validationReport && (
            <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {validationReport.fileName} ({validationReport.fileSizeKb} KB · {validationReport.fileCount} tệp)
                  </h3>
                  <p className="text-[15px] text-slate-600 dark:text-slate-300">
                    Chuẩn phát hiện: <strong>{validationReport.detectedVersion}</strong>
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-[15px] font-bold ${
                    validationReport.valid
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {validationReport.valid ? (
                    <CheckCircle2 className="h-[18px] w-[18px]" />
                  ) : (
                    <ShieldAlert className="h-[18px] w-[18px]" />
                  )}
                  {validationReport.valid ? 'Gói SCORM hợp lệ' : 'Cần chỉnh sửa gói'}
                </span>
              </div>

              <div className="space-y-2.5">
                {validationReport.checks.map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-3"
                  >
                    <div>
                      <p className="text-[15px] font-bold text-slate-900 dark:text-white">{c.label}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{c.detail}</p>
                    </div>
                    <span
                      className={`shrink-0 text-[15px] font-bold ${
                        c.passed ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {c.passed ? 'Đạt' : 'Chưa đạt'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LIVE SCORM PREVIEW */}
      {tab === 'preview' && selectedUnit && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedUnit.id}
                onChange={(e) => setSelectedUnitId(e.target.value)}
                className="min-h-[42px] rounded-[10px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-[15px]"
              >
                {unitsForLevel.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.code} – {u.title}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1.5">
                {(['1.2', '2004'] as ScormVersion[]).map((ver) => (
                  <button
                    key={ver}
                    type="button"
                    onClick={() => setScormVersion(ver)}
                    className={`min-h-[40px] px-3.5 rounded-[10px] text-[15px] font-bold ${
                      scormVersion === ver
                        ? 'bg-[#162C53] text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    SCORM {ver}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleExportScorm(scormVersion)}
              className="inline-flex items-center gap-2 min-h-[42px] rounded-[10px] bg-indigo-600 px-4 text-[15px] font-bold text-white hover:bg-indigo-700"
            >
              <Download className="h-[18px] w-[18px]" /> Tải gói này (.zip)
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white">
            <iframe
              title={`Xem trước SCORM ${selectedUnit.code}`}
              srcDoc={previewHtml}
              sandbox="allow-scripts"
              className="w-full h-[580px] border-0"
            />
          </div>

          {previewLogs.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-200 space-y-1">
              <p className="font-bold text-amber-300">Sự kiện SCORM nhận từ cửa sổ xem trước:</p>
              {previewLogs.map((l, i) => (
                <div key={i}>{l}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: LEARNING ANALYTICS & LMS REPORTS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-[15px] font-semibold text-slate-500 dark:text-slate-400">Học sinh theo dõi</p>
              <p className="mt-1 text-3xl font-extrabold text-[#162C53] dark:text-white tabular-nums">
                {analyticsSummary.studentCount}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-[15px] font-semibold text-slate-500 dark:text-slate-400">Bài hoàn thành / Mock</p>
              <p className="mt-1 text-3xl font-extrabold text-indigo-700 dark:text-indigo-400 tabular-nums">
                {progress.completedLessonIds.length + progress.completedMockTestIds.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-[15px] font-semibold text-slate-500 dark:text-slate-400">Bản ghi âm &amp; Chấm Rubric</p>
              <p className="mt-1 text-3xl font-extrabold text-teal-700 dark:text-teal-400 tabular-nums">
                {analyticsSummary.recordingCount + analyticsSummary.assessmentCount}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-[15px] font-semibold text-slate-500 dark:text-slate-400">Điểm luyện tập TB</p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {analyticsSummary.avgScore}%
              </p>
            </div>
          </div>

          {/* LMS Export / Import Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div>
              <h2 className="text-lg font-extrabold text-[#162C53] dark:text-white">
                Báo cáo LMS &amp; Theo dõi kết quả học tập ({allLmsRecords.length} bản ghi)
              </h2>
              <p className="text-[15px] text-slate-600 dark:text-slate-300">
                Xuất bảng điểm chuẩn CSV/JSON cho Moodle, Canvas, Excel hoặc nhập báo cáo từ LMS ngoài về đối chiếu.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => exportLmsReportCsv(allLmsRecords)}
                className="inline-flex items-center gap-2 min-h-[42px] rounded-[10px] bg-emerald-700 px-4 text-[15px] font-bold text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                <FileSpreadsheet className="h-[18px] w-[18px]" /> Xuất báo cáo LMS (.CSV)
              </button>
              <button
                type="button"
                onClick={() => exportLmsReportJson(allLmsRecords)}
                className="inline-flex items-center gap-2 min-h-[42px] rounded-[10px] bg-[#162C53] px-4 text-[15px] font-bold text-white hover:bg-slate-800 whitespace-nowrap"
              >
                <Download className="h-[18px] w-[18px]" /> Xuất báo cáo (.JSON)
              </button>
              <label className="inline-flex items-center gap-2 min-h-[42px] rounded-[10px] border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 px-4 text-[15px] font-bold text-indigo-800 dark:text-indigo-200 hover:bg-indigo-100 cursor-pointer whitespace-nowrap">
                <Upload className="h-[18px] w-[18px]" /> Nhập báo cáo LMS
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={(e) => void handleImportLms(e)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Analytics Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <table className="w-full text-left text-[15px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300">
                  <th className="px-4 py-3 font-bold">Học sinh</th>
                  <th className="px-4 py-3 font-bold">Lớp</th>
                  <th className="px-4 py-3 font-bold">Cấp độ</th>
                  <th className="px-4 py-3 font-bold">Bài học / Nội dung</th>
                  <th className="px-4 py-3 font-bold">Trạng thái</th>
                  <th className="px-4 py-3 font-bold text-right">Điểm (%)</th>
                  <th className="px-4 py-3 font-bold">Nguồn</th>
                </tr>
              </thead>
              <tbody>
                {allLmsRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    className="border-b border-slate-100 dark:border-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{rec.studentName}</td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{rec.className}</td>
                    <td className="px-4 py-3 font-semibold text-indigo-700 dark:text-indigo-400">
                      {rec.cambridgeLevel}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{rec.lessonTitle}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-emerald-400">
                      {rec.completionStatus === 'passed'
                        ? 'Đạt'
                        : rec.completionStatus === 'completed'
                          ? 'Hoàn thành'
                          : rec.completionStatus === 'failed'
                            ? 'Cần ôn lại'
                            : 'Đang học'}
                    </td>
                    <td className="px-4 py-3 text-right font-bold tabular-nums">{rec.scorePercent}%</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                      {rec.source === 'imported-lms' ? 'Nhập LMS' : 'Ứng dụng'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
