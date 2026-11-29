import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileDown,
  FileSpreadsheet,
  Mic,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import type {
  AssignmentItem,
  CambridgeLevel,
  ClassroomGroup,
  Lesson,
  RubricRating,
  SavedRecording,
  SpeakingAssessment,
  Student,
  UserRole,
} from '../types';
import { CAMBRIDGE_LEVELS_ORDER, LEVEL_META, RUBRIC_LEVELS, RUBRIC_VI_MAP } from '../data/assets';
import { db } from '../engines/StorageEngine';
import {
  exportClassReportExcel,
  exportClassReportPdf,
  exportLessonAsJson,
  parseStudentsFromSpreadsheet,
} from '../engines/ImportExportEngine';
import { SmartCameraStudio } from '../engines/SmartCameraStudio';

const COMMENT_TEMPLATES = [
  'Em phát âm rõ ràng, tự tin giao tiếp và hoàn thành tốt các câu hỏi.',
  'Em nhớ từ vựng rất tốt, cần tập trả lời thành câu dài có đầy đủ chủ ngữ - vị ngữ.',
  'Kể chuyện theo tranh mạch lạc, biết dùng từ nối First, Then, Next, Finally.',
  'Cần luyện thêm âm cuối (/s/, /t/, /d/) và phản xạ hỏi ngược ở Part 2 Flyers.',
];

export type ClassroomTab = 'roster' | 'assignments' | 'assessment' | 'recordings' | 'smart-camera';

interface ClassroomManagerProps {
  role: UserRole;
  allLessons: Lesson[];
  externalTab?: ClassroomTab;
  onTabChange?: (tab: ClassroomTab) => void;
  onOpenLesson: (lesson: Lesson) => void;
}

export const ClassroomManager: React.FC<ClassroomManagerProps> = ({
  role,
  allLessons,
  externalTab,
  onTabChange,
  onOpenLesson,
}) => {
  const [tab, setTabState] = useState<ClassroomTab>(externalTab || 'roster');

  useEffect(() => {
    if (externalTab) setTabState(externalTab);
  }, [externalTab]);

  const setTab = (next: ClassroomTab) => {
    setTabState(next);
    onTabChange?.(next);
  };
  const [classes, setClasses] = useState<ClassroomGroup[]>([]);
  const [activeClassId, setActiveClassId] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [assessments, setAssessments] = useState<SpeakingAssessment[]>([]);
  const [recordings, setRecordings] = useState<SavedRecording[]>([]);
  const [recordingUrls, setRecordingUrls] = useState<Record<string, string>>({});

  // Selected student for Student / Parent role views
  const [viewedStudentId, setViewedStudentId] = useState('');

  // Forms
  const [newClassName, setNewClassName] = useState('');
  const [newClassLevel, setNewClassLevel] = useState<CambridgeLevel>('starters');
  const [bulkStudentsText, setBulkStudentsText] = useState('');
  const [asgLessonId, setAsgLessonId] = useState(allLessons[0]?.id || '');
  const [asgDueDate, setAsgDueDate] = useState('2026-12-15');
  const [asgNote, setAsgNote] = useState('Luyện nói trọn câu và ghi âm lại bài thực hành.');

  // Assessment rubric state
  const [evalStudentId, setEvalStudentId] = useState('');
  const [evalLessonId, setEvalLessonId] = useState(allLessons[0]?.id || '');
  const [criteria, setCriteria] = useState<SpeakingAssessment['criteria']>({
    vocabulary: 'Good',
    grammar: 'Good',
    pronunciation: 'Good',
    fluency: 'Good',
    interaction: 'Good',
    taskCompletion: 'Good',
  });
  const [teacherComment, setTeacherComment] = useState('');
  const [followUpTask, setFollowUpTask] = useState('');
  const [notice, setNotice] = useState('');

  const loadAll = async () => {
    const [clsList, stuList, asgList, asmList, recList] = await Promise.all([
      db.classes.orderBy('createdAt').toArray(),
      db.students.orderBy('createdAt').toArray(),
      db.assignments.orderBy('createdAt').reverse().toArray(),
      db.assessments.orderBy('createdAt').reverse().toArray(),
      db.recordings.orderBy('createdAt').reverse().toArray(),
    ]);
    setClasses(clsList);
    setStudents(stuList);
    setAssignments(asgList);
    setAssessments(asmList);
    setRecordings(recList);

    if (!activeClassId && clsList[0]) setActiveClassId(clsList[0].id);
    if (!viewedStudentId && stuList[0]) setViewedStudentId(stuList[0].id);
    if (!evalStudentId && stuList[0]) setEvalStudentId(stuList[0].id);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  // Safely build & revoke object URLs for saved audio blobs
  useEffect(() => {
    const nextUrls: Record<string, string> = {};
    recordings.forEach((r) => {
      if (r.audioBlob instanceof Blob) {
        nextUrls[r.id] = URL.createObjectURL(r.audioBlob);
      }
    });
    setRecordingUrls(nextUrls);
    return () => {
      Object.values(nextUrls).forEach((u) => URL.revokeObjectURL(u));
    };
  }, [recordings]);

  const activeClass = useMemo(() => classes.find((c) => c.id === activeClassId) || classes[0], [classes, activeClassId]);
  const classStudents = useMemo(
    () => (activeClass ? students.filter((s) => s.classId === activeClass.id) : students),
    [students, activeClass]
  );
  const classAssignments = useMemo(
    () => (activeClass ? assignments.filter((a) => a.classId === activeClass.id) : assignments),
    [assignments, activeClass]
  );
  const viewedStudent = useMemo(
    () => students.find((s) => s.id === viewedStudentId) || students[0],
    [students, viewedStudentId]
  );

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;
    const item: ClassroomGroup = {
      id: `cls-${Date.now()}`,
      name: newClassName.trim(),
      level: newClassLevel,
      teacherName: 'Thầy Hồ Nguyễn Đa Thiện',
      schoolYear: '2026–2027',
      createdAt: Date.now(),
    };
    await db.classes.put(item);
    setNewClassName('');
    setActiveClassId(item.id);
    await loadAll();
    setNotice(`Đã tạo lớp "${item.name}" thành công.`);
  };

  const handleAddBulkStudents = async () => {
    if (!activeClass) return;
    const names = bulkStudentsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!names.length) return;
    const now = Date.now();
    const newItems: Student[] = names.map((name, idx) => ({
      id: `stu-${now}-${idx}`,
      classId: activeClass.id,
      name,
      groupName: idx % 2 === 0 ? 'Nhóm 1' : 'Nhóm 2',
      stars: 0,
      lessonsCompleted: 0,
      practiceMinutes: 0,
      vocabLearned: 0,
      createdAt: now + idx,
    }));
    await db.students.bulkPut(newItems);
    setBulkStudentsText('');
    await loadAll();
    setNotice(`Đã thêm ${newItems.length} học sinh vào ${activeClass.name}.`);
  };

  const handleImportRosterFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeClass) return;
    const names = await parseStudentsFromSpreadsheet(file);
    if (!names.length) {
      setNotice('Không tìm thấy cột tên học sinh trong tệp CSV/Excel.');
      return;
    }
    const now = Date.now();
    await db.students.bulkPut(
      names.map((name, idx) => ({
        id: `stu-imp-${now}-${idx}`,
        classId: activeClass.id,
        name,
        groupName: idx % 2 === 0 ? 'Nhóm 1' : 'Nhóm 2',
        stars: 0,
        lessonsCompleted: 0,
        practiceMinutes: 0,
        vocabLearned: 0,
        createdAt: now + idx,
      }))
    );
    await loadAll();
    setNotice(`Đã nhập ${names.length} học sinh từ tệp ${file.name}.`);
    e.target.value = '';
  };

  const handleAwardStar = async (stu: Student, delta: number) => {
    await db.students.update(stu.id, { stars: Math.max(0, stu.stars + delta) });
    await loadAll();
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClass) return;
    const targetLesson = allLessons.find((l) => l.id === asgLessonId) || allLessons[0];
    if (!targetLesson) return;
    const item: AssignmentItem = {
      id: `asg-${Date.now()}`,
      classId: activeClass.id,
      lessonId: targetLesson.id,
      lessonTitle: targetLesson.title,
      level: targetLesson.level,
      dueDate: asgDueDate,
      instructions: asgNote.trim(),
      status: 'local-only',
      completedStudentIds: [],
      createdAt: Date.now(),
    };
    await db.assignments.put(item);
    await loadAll();
    setNotice('Đã tạo bài giao lưu cục bộ trên thiết bị. Có thể xuất gói JSON để gửi cho phụ huynh/học sinh.');
  };

  const handleSaveAssessment = async () => {
    const stu = students.find((s) => s.id === evalStudentId) || classStudents[0];
    const les = allLessons.find((l) => l.id === evalLessonId) || allLessons[0];
    if (!stu || !les) return;
    const record: SpeakingAssessment = {
      id: `asm-${Date.now()}`,
      studentId: stu.id,
      studentName: stu.name,
      lessonId: les.id,
      lessonTitle: les.title,
      level: les.level,
      mode: 'practice',
      createdAt: Date.now(),
      criteria,
      teacherComment: teacherComment.trim() || COMMENT_TEMPLATES[0],
      followUpTask: followUpTask.trim() || 'Ôn lại mẫu câu chính và luyện phát âm thêm 10 phút tại nhà.',
      durationSeconds: 180,
    };
    await db.assessments.put(record);
    await db.students.update(stu.id, {
      lessonsCompleted: stu.lessonsCompleted + 1,
      practiceMinutes: stu.practiceMinutes + 10,
      parentNote: record.teacherComment,
    });
    setTeacherComment('');
    setFollowUpTask('');
    await loadAll();
    setNotice(`Đã lưu phiếu đánh giá Speaking cho em ${stu.name}.`);
  };

  // Parent & Student Dedicated Tracking View
  if (role === 'student' || role === 'parent') {
    const stuAssessments = assessments.filter((a) => !viewedStudent || a.studentId === viewedStudent.id);
    const stuAssignments = assignments.filter((a) => !viewedStudent || a.classId === viewedStudent.classId);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#162C53]">
              {role === 'parent' ? 'Góc Phụ Huynh — Theo Dõi Tiến Bộ Con Em' : 'Hồ Sơ Luyện Nói Của Học Sinh'}
            </h1>
            <p className="mt-1 text-base text-slate-600">
              Dữ liệu được lưu cục bộ trên thiết bị này (IndexedDB). Phụ huynh có thể xem tiến độ, nhận xét của giáo viên và cùng con luyện tập tại nhà.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-bold text-slate-700">Hồ sơ học sinh:</label>
            <select
              value={viewedStudent?.id || ''}
              onChange={(e) => setViewedStudentId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-base font-semibold text-[#162C53]"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {viewedStudent && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-500">Tổng sao thưởng</p>
              <p className="mt-1 text-3xl font-extrabold text-amber-600 tabular-nums">{viewedStudent.stars} ★</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-500">Số bài đã hoàn thành</p>
              <p className="mt-1 text-3xl font-extrabold text-[#162C53] tabular-nums">{viewedStudent.lessonsCompleted}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-500">Thời gian luyện nói</p>
              <p className="mt-1 text-3xl font-extrabold text-teal-700 tabular-nums">{viewedStudent.practiceMinutes} phút</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-semibold text-slate-500">Từ vựng đã học</p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-700 tabular-nums">{viewedStudent.vocabLearned} từ</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Assigned Lessons */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-xl font-bold text-[#162C53]">Bài tập luyện nói được giao ({stuAssignments.length})</h2>
            {stuAssignments.length === 0 ? (
              <p className="text-base text-slate-500">Chưa có bài tập nào được giao trên thiết bị này.</p>
            ) : (
              <div className="space-y-3">
                {stuAssignments.map((asg) => {
                  const targetLesson = allLessons.find((l) => l.id === asg.lessonId);
                  return (
                    <div key={asg.id} className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-base font-bold text-[#162C53]">{asg.lessonTitle}</p>
                        <span className="text-xs font-semibold text-slate-500">Hạn: {asg.dueDate}</span>
                      </div>
                      <p className="text-sm text-slate-700">{asg.instructions}</p>
                      {targetLesson && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(targetLesson)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-1.5 text-sm font-bold text-white hover:bg-orange-700"
                        >
                          <BookOpen className="h-4 w-4" /> Mở bài để luyện ngay
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Teacher Comments & Rubric History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-xl font-bold text-[#162C53]">Nhận xét & Kết quả đánh giá Speaking</h2>
            {stuAssessments.length === 0 ? (
              <p className="text-base text-slate-500">Chưa có phiếu đánh giá nào.</p>
            ) : (
              <div className="space-y-3">
                {stuAssessments.map((asm) => (
                  <div key={asm.id} className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-base font-bold text-[#162C53]">{asm.lessonTitle}</p>
                      <span className="text-xs font-semibold text-teal-800">{LEVEL_META[asm.level].name}</span>
                    </div>
                    <p className="text-sm text-slate-700">
                      <strong>Nhận xét:</strong> {asm.teacherComment}
                    </p>
                    <p className="text-sm text-teal-900">
                      <strong>Gợi ý tại nhà:</strong> {asm.followUpTask}
                    </p>
                    <p className="text-xs text-slate-500">
                      Vocab: {RUBRIC_VI_MAP[asm.criteria.vocabulary]} · Pronunciation: {RUBRIC_VI_MAP[asm.criteria.pronunciation]} · Fluency: {RUBRIC_VI_MAP[asm.criteria.fluency]}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // TEACHER FULL CLASSROOM MANAGEMENT VIEW
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#162C53]">Quản Lý Lớp Học, Đánh Giá & Báo Cáo</h1>
          <p className="mt-1 text-base text-slate-600">
            Lưu trữ cục bộ an toàn trong IndexedDB (không cần đăng nhập). Quản lý lớp, danh sách học sinh, giao bài, chấm Rubric và xuất Excel/PDF.
          </p>
        </div>

        {activeClass && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportClassReportExcel(activeClass, classStudents, assessments)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-base font-bold text-white hover:bg-emerald-800"
            >
              <FileSpreadsheet className="h-5 w-5" /> Xuất báo cáo Excel
            </button>
            <button
              type="button"
              onClick={() => exportClassReportPdf(activeClass, classStudents, assessments)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#162C53] px-4 py-2.5 text-base font-bold text-white hover:bg-slate-800"
            >
              <FileDown className="h-5 w-5" /> Xuất báo cáo PDF
            </button>
          </div>
        )}
      </div>

      {notice && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-base font-medium text-teal-900">
          {notice}
        </div>
      )}

      {/* Class Selector & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-slate-600">Lớp đang chọn:</span>
          {classes.map((cls) => (
            <button
              key={cls.id}
              type="button"
              onClick={() => setActiveClassId(cls.id)}
              className={`rounded-xl px-4 py-2 text-base font-bold ${
                activeClass?.id === cls.id ? 'bg-[#162C53] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cls.name} ({LEVEL_META[cls.level].name})
            </button>
          ))}
        </div>

        <form onSubmit={(e) => void handleAddClass(e)} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newClassName}
            onChange={(e) => setNewClassName(e.target.value)}
            placeholder="Tên lớp mới..."
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-base w-40"
          />
          <select
            value={newClassLevel}
            onChange={(e) => setNewClassLevel(e.target.value as CambridgeLevel)}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-base"
          >
            {CAMBRIDGE_LEVELS_ORDER.map((lv) => (
              <option key={lv} value={lv}>
                {LEVEL_META[lv].shortName} ({LEVEL_META[lv].cefr})
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-base font-bold text-white hover:bg-teal-700"
          >
            <Plus className="h-4 w-4" /> Tạo lớp
          </button>
        </form>
      </div>

      {/* Sub-module Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ['roster', `Danh sách học sinh (${classStudents.length})`, Users],
            ['assignments', `Giao bài học (${classAssignments.length})`, ClipboardCheck],
            ['assessment', `Chấm Speaking Rubric (${assessments.length})`, Award],
            ['recordings', `Bản ghi âm luyện nói (${recordings.length})`, Mic],
            ['smart-camera', 'Smart Camera chữa bài', Camera],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-base font-bold ${
              tab === id ? 'bg-orange-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Icon className="h-5 w-5" /> {label}
          </button>
        ))}
      </div>

      {/* TAB 1: ROSTER */}
      {tab === 'roster' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-8">
            <h2 className="text-xl font-bold text-[#162C53]">
              Bảng học sinh — {activeClass?.name} ({classStudents.length} em)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-base">
                <thead>
                  <tr className="border-b border-slate-200 text-sm text-slate-500">
                    <th className="py-2 pr-3">#</th>
                    <th className="py-2 pr-3">Họ và tên</th>
                    <th className="py-2 pr-3">Nhóm</th>
                    <th className="py-2 pr-3 text-center">Sao thưởng</th>
                    <th className="py-2 pr-3 text-center">Bài xong</th>
                    <th className="py-2 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {classStudents.map((stu, idx) => (
                    <tr key={stu.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-2.5 pr-3 tabular-nums text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 pr-3 font-bold text-[#162C53]">{stu.name}</td>
                      <td className="py-2.5 pr-3 text-sm text-slate-600">{stu.groupName || 'Nhóm 1'}</td>
                      <td className="py-2.5 pr-3 text-center font-bold text-amber-600 tabular-nums">{stu.stars} ★</td>
                      <td className="py-2.5 pr-3 text-center tabular-nums">{stu.lessonsCompleted}</td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void handleAwardStar(stu, 1)}
                            className="rounded-lg bg-amber-100 px-2.5 py-1 text-sm font-bold text-amber-900 hover:bg-amber-200"
                          >
                            +1★
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleAwardStar(stu, 2)}
                            className="rounded-lg bg-orange-100 px-2.5 py-1 text-sm font-bold text-orange-900 hover:bg-orange-200"
                          >
                            +2★
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await db.students.delete(stu.id);
                              await loadAll();
                            }}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            title="Xóa học sinh"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 h-fit">
            <h3 className="text-lg font-bold text-[#162C53]">Thêm học sinh nhanh</h3>
            <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-teal-300 bg-teal-50 py-2.5 text-base font-bold text-teal-900 hover:bg-teal-100">
              <Upload className="h-5 w-5" /> Nhập từ file Excel / CSV
              <input type="file" accept=".xlsx,.xls,.csv,.txt" onChange={(e) => void handleImportRosterFile(e)} className="hidden" />
            </label>
            <div>
              <label className="block text-sm font-semibold text-slate-700">Hoặc dán danh sách (mỗi dòng 1 học sinh):</label>
              <textarea
                rows={5}
                value={bulkStudentsText}
                onChange={(e) => setBulkStudentsText(e.target.value)}
                placeholder={'Nguyễn Văn An\nTrần Thị Bình\nLê Minh Khang'}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-base"
              />
            </div>
            <button
              type="button"
              onClick={() => void handleAddBulkStudents()}
              className="w-full rounded-xl bg-[#162C53] py-2.5 text-base font-bold text-white hover:bg-slate-800"
            >
              Thêm vào lớp {activeClass?.name}
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: ASSIGNMENTS */}
      {tab === 'assignments' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={(e) => void handleCreateAssignment(e)} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 h-fit">
            <h2 className="text-xl font-bold text-[#162C53]">Giao bài luyện nói mới</h2>
            <p className="text-sm text-slate-600">
              Bài giao được lưu cục bộ trên máy này (Local-only). Giáo viên có thể xuất gói JSON bài học để gửi qua Zalo/Email cho phụ huynh mở ngoại tuyến.
            </p>
            <div>
              <label className="block text-sm font-semibold text-slate-700">Chọn bài học (144 bài + bài tự soạn)</label>
              <select
                value={asgLessonId}
                onChange={(e) => setAsgLessonId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-base"
              >
                {allLessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    [{l.code}] {l.title} ({LEVEL_META[l.level].name})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700">Hạn hoàn thành</label>
              <input
                type="date"
                value={asgDueDate}
                onChange={(e) => setAsgDueDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-base"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700">Hướng dẫn cho học sinh & phụ huynh</label>
              <textarea
                rows={3}
                value={asgNote}
                onChange={(e) => setAsgNote(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-base"
              />
            </div>
            <button type="submit" className="w-full rounded-xl bg-orange-600 py-2.5 text-base font-bold text-white hover:bg-orange-700">
              Lưu bài giao cho {activeClass?.name}
            </button>
          </form>

          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7">
            <h2 className="text-xl font-bold text-[#162C53]">Danh sách bài đã giao ({classAssignments.length})</h2>
            {classAssignments.map((asg) => {
              const target = allLessons.find((l) => l.id === asg.lessonId);
              return (
                <div key={asg.id} className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#162C53]">{asg.lessonTitle}</h3>
                    <span className="text-xs font-bold text-slate-600">
                      Lưu cục bộ · Hạn {asg.dueDate}
                    </span>
                  </div>
                  <p className="text-base text-slate-700">{asg.instructions}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {target && (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenLesson(target)}
                          className="rounded-lg bg-[#162C53] px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                          Mở bài học
                        </button>
                        <button
                          type="button"
                          onClick={() => exportLessonAsJson(target)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Download className="h-4 w-4" /> Xuất gói JSON gửi HS
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await db.assignments.delete(asg.id);
                        await loadAll();
                      }}
                      className="ml-auto rounded-lg px-2.5 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: SPEAKING RUBRIC ASSESSMENT */}
      {tab === 'assessment' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#162C53]">Đánh giá Speaking theo Rubric 6 tiêu chí</h2>
              <span className="text-sm font-medium text-amber-800 flex items-center gap-1">
                <ShieldAlert className="h-4 w-4" /> Rubric luyện tập — không phải khiên chính thức Cambridge
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-slate-700">Học sinh</label>
                <select
                  value={evalStudentId}
                  onChange={(e) => setEvalStudentId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-base"
                >
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700">Bài học</label>
                <select
                  value={evalLessonId}
                  onChange={(e) => setEvalLessonId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-base"
                >
                  {allLessons.map((l) => (
                    <option key={l.id} value={l.id}>
                      [{l.code}] {l.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  ['vocabulary', 'Từ vựng (Vocabulary)'],
                  ['grammar', 'Ngữ pháp & Mẫu câu'],
                  ['pronunciation', 'Phát âm (Pronunciation)'],
                  ['fluency', 'Độ trôi chảy (Fluency)'],
                  ['interaction', 'Tương tác (Interaction)'],
                  ['taskCompletion', 'Hoàn thành nhiệm vụ'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-3">
                  <p className="text-sm font-bold text-[#162C53]">{label}</p>
                  <select
                    value={criteria[key]}
                    onChange={(e) => setCriteria({ ...criteria, [key]: e.target.value as RubricRating })}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-base"
                  >
                    {RUBRIC_LEVELS.map((r) => (
                      <option key={r} value={r}>
                        {r} — {RUBRIC_VI_MAP[r]}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-700">Mẫu nhận xét nhanh:</p>
              <div className="flex flex-wrap gap-2">
                {COMMENT_TEMPLATES.map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTeacherComment(tpl)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-sm text-slate-700 hover:bg-teal-50 hover:border-teal-300"
                  >
                    + {tpl.slice(0, 58)}...
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <textarea
                rows={3}
                value={teacherComment}
                onChange={(e) => setTeacherComment(e.target.value)}
                placeholder="Nhận xét chi tiết của giáo viên..."
                className="w-full rounded-xl border border-slate-300 p-3 text-base"
              />
              <textarea
                rows={3}
                value={followUpTask}
                onChange={(e) => setFollowUpTask(e.target.value)}
                placeholder="Gợi ý bài tập rèn luyện tiếp theo..."
                className="w-full rounded-xl border border-slate-300 p-3 text-base"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleSaveAssessment()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#162C53] px-5 py-2.5 text-base font-bold text-white hover:bg-slate-800"
            >
              <CheckCircle2 className="h-5 w-5" /> Lưu phiếu đánh giá
            </button>
          </div>

          {/* History */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-lg font-bold text-[#162C53]">Lịch sử đánh giá đã lưu ({assessments.length})</h3>
            {assessments.map((a) => (
              <div key={a.id} className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-base font-bold text-[#162C53]">
                    {a.studentName} · {a.lessonTitle}
                  </p>
                  <span className="text-xs font-semibold text-slate-500">
                    {new Date(a.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{a.teacherComment}</p>
                <p className="text-xs text-teal-800">
                  Vocab: {a.criteria.vocabulary} · Grammar: {a.criteria.grammar} · Pron: {a.criteria.pronunciation} · Fluency: {a.criteria.fluency}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: RECORDINGS */}
      {tab === 'recordings' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-xl font-bold text-[#162C53]">Kho bản ghi âm bài nói học sinh ({recordings.length})</h2>
          {recordings.length === 0 ? (
            <p className="text-base text-slate-500">
              Chưa có bản ghi âm nào được lưu. Học sinh hoặc giáo viên có thể bấm "Ghi âm bài nói" trong bất kỳ bài học hoặc phòng Thi thử nào.
            </p>
          ) : (
            <div className="space-y-3">
              {recordings.map((rec) => (
                <div key={rec.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#FAF9F6] p-4">
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[#162C53]">
                      {rec.studentName || 'Học sinh'} · {rec.lessonTitle}
                    </p>
                    <p className="text-sm text-slate-600">{rec.promptText}</p>
                    <p className="text-xs text-slate-500">
                      Thời lượng: {rec.durationSeconds}s · {new Date(rec.createdAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  {recordingUrls[rec.id] && <audio controls src={recordingUrls[rec.id]} className="h-10" />}
                  <button
                    type="button"
                    onClick={async () => {
                      await db.recordings.delete(rec.id);
                      await loadAll();
                    }}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    title="Xóa bản ghi"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: SMART CAMERA */}
      {tab === 'smart-camera' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <SmartCameraStudio />
        </div>
      )}
    </div>
  );
};
