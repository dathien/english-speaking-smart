import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  AssignmentItem,
  ClassroomGroup,
  ExitTicketSessionRecord,
  Lesson,
  SavedRecording,
  SpeakingAssessment,
  Student,
  StudentWorkPhoto,
  VirtualWorldProgressRecord,
} from '../types';
import { validateBackupPayload } from '../schemas/lessonSchema';

export interface LabOfflinePackRecord {
  envId: string;
  primaryLevel: string;
  cachedAt: number;
  assetCount: number;
  sizeKb: number;
}

export interface LabHotspotOverrideRecord {
  envId: string;
  positions: Record<string, { x: number; y: number }>;
  updatedAt: number;
}

export class EnglishSpeakingSmartDB extends Dexie {
  customLessons!: Table<Lesson, string>;
  classes!: Table<ClassroomGroup, string>;
  students!: Table<Student, string>;
  assignments!: Table<AssignmentItem, string>;
  assessments!: Table<SpeakingAssessment, string>;
  recordings!: Table<SavedRecording, string>;
  studentWorks!: Table<StudentWorkPhoto, string>;
  exitTicketSessions!: Table<ExitTicketSessionRecord, string>;
  appSettings!: Table<AppSettings, string>;
  labProgress!: Table<VirtualWorldProgressRecord, string>;
  labOfflinePacks!: Table<LabOfflinePackRecord, string>;
  labHotspotOverrides!: Table<LabHotspotOverrideRecord, string>;

  constructor() {
    super('EnglishSpeakingSmartDB');
    this.version(1).stores({
      customLessons: 'id, level, part, topic, updatedAt',
      classes: 'id, level, createdAt',
      students: 'id, classId, name, stars',
      assignments: 'id, classId, lessonId, createdAt',
      assessments: 'id, studentId, lessonId, level, createdAt',
      recordings: 'id, lessonId, studentId, createdAt',
      studentWorks: 'id, lessonId, createdAt',
      exitTicketSessions: 'id, classId, lessonId, createdAt',
      appSettings: 'id',
    });
    this.version(2).stores({
      customLessons: 'id, level, part, topic, updatedAt',
      classes: 'id, level, createdAt',
      students: 'id, classId, name, stars',
      assignments: 'id, classId, lessonId, createdAt',
      assessments: 'id, studentId, lessonId, level, createdAt',
      recordings: 'id, lessonId, studentId, createdAt',
      studentWorks: 'id, lessonId, createdAt',
      exitTicketSessions: 'id, classId, lessonId, createdAt',
      appSettings: 'id',
      labProgress: 'envId, status, updatedAt',
      labOfflinePacks: 'envId, primaryLevel, cachedAt',
      labHotspotOverrides: 'envId, updatedAt',
    });
  }
}

export const db = new EnglishSpeakingSmartDB();

export const DEFAULT_SETTINGS: AppSettings = {
  id: 'default',
  role: 'teacher',
  teacherName: 'Thầy Hồ Nguyễn Đa Thiện',
  activeStudentId: 'stu-1',
  ttsRate: 1,
  ttsAccent: 'en-GB',
  customSignalingUrl: '',
  hideStudentNamesOnProjector: false,
};

let seededPromise: Promise<void> | null = null;

export async function ensureInitialLocalData(): Promise<void> {
  if (seededPromise) return seededPromise;
  seededPromise = (async () => {
    const existingSettings = await db.appSettings.get('default');
    if (!existingSettings) {
      await db.appSettings.put(DEFAULT_SETTINGS);
    }

    const classCount = await db.classes.count();
    if (classCount === 0) {
      const now = Date.now();
      await db.classes.bulkPut([
        {
          id: 'cls-starters-a',
          name: 'Lớp Starters 3A',
          level: 'starters',
          teacherName: 'Thầy Hồ Nguyễn Đa Thiện',
          schoolYear: '2026–2027',
          createdAt: now,
        },
        {
          id: 'cls-movers-b',
          name: 'Lớp Movers 4B',
          level: 'movers',
          teacherName: 'Thầy Hồ Nguyễn Đa Thiện',
          schoolYear: '2026–2027',
          createdAt: now + 1,
        },
        {
          id: 'cls-flyers-c',
          name: 'Lớp Flyers 5C',
          level: 'flyers',
          teacherName: 'Thầy Hồ Nguyễn Đa Thiện',
          schoolYear: '2026–2027',
          createdAt: now + 2,
        },
        {
          id: 'cls-pet-d',
          name: 'Lớp B1 Preliminary (PET)',
          level: 'pet',
          teacherName: 'Thầy Hồ Nguyễn Đa Thiện',
          schoolYear: '2026–2027',
          createdAt: now + 3,
        },
      ]);

      const starterNames = [
        'Nguyễn Minh Anh',
        'Trần Gia Bảo',
        'Lê Ngọc Hân',
        'Phạm Quốc Hưng',
        'Hoàng Khánh Linh',
        'Võ Đức Minh',
        'Đặng Thảo Nhi',
        'Bùi Nhật Nam',
      ];
      const moverNames = [
        'Phan Bảo Trâm',
        'Đỗ Quang Vinh',
        'Lý Phương Thảo',
        'Huỳnh Tuấn Kiệt',
        'Ngô Tường Vy',
        'Dương Hoàng Long',
      ];
      const flyerNames = [
        'Trương Gia Hân',
        'Mai Anh Khôi',
        'Vũ Ngọc Diệp',
        'Lâm Minh Triết',
        'Tô Khánh An',
        'Cao Thanh Phong',
      ];

      const students: Student[] = [
        ...starterNames.map((name, i) => ({
          id: `stu-${i + 1}`,
          classId: 'cls-starters-a',
          name,
          groupName: i < 4 ? 'Nhóm 1' : 'Nhóm 2',
          stars: 8 + (i % 5) * 3,
          lessonsCompleted: 4 + (i % 4),
          practiceMinutes: 45 + i * 10,
          vocabLearned: 28 + i * 5,
          participatedInRound: false,
          parentNote: 'Em phát âm rõ, cần tự tin nói trọn câu hơn.',
          createdAt: now + i,
        })),
        ...moverNames.map((name, i) => ({
          id: `stu-m-${i + 1}`,
          classId: 'cls-movers-b',
          name,
          groupName: i < 3 ? 'Nhóm A' : 'Nhóm B',
          stars: 12 + (i % 4) * 4,
          lessonsCompleted: 6 + (i % 3),
          practiceMinutes: 65 + i * 12,
          vocabLearned: 42 + i * 6,
          participatedInRound: false,
          parentNote: 'Kể chuyện 4 tranh mạch lạc, phản xạ tốt.',
          createdAt: now + 20 + i,
        })),
        ...flyerNames.map((name, i) => ({
          id: `stu-f-${i + 1}`,
          classId: 'cls-flyers-c',
          name,
          groupName: i < 3 ? 'Team Alpha' : 'Team Beta',
          stars: 15 + (i % 3) * 5,
          lessonsCompleted: 8 + (i % 4),
          practiceMinutes: 85 + i * 15,
          vocabLearned: 60 + i * 7,
          participatedInRound: false,
          parentNote: 'Đặt câu hỏi Information Exchange tự nhiên và chính xác.',
          createdAt: now + 40 + i,
        })),
      ];

      await db.students.bulkPut(students);

      await db.assignments.bulkPut([
        {
          id: 'asg-1',
          classId: 'cls-starters-a',
          lessonId: 'st-p1-01',
          lessonTitle: 'Sunny Park Scene & Object Cards',
          level: 'starters',
          dueDate: '2026-12-05',
          instructions: 'Luyện đặt 4 đồ vật với giới từ in/on/under/next to và ghi âm 3 câu mô tả tranh.',
          status: 'local-only',
          completedStudentIds: ['stu-1', 'stu-2', 'stu-3'],
          createdAt: now,
        },
        {
          id: 'asg-2',
          classId: 'cls-movers-b',
          lessonId: 'mv-p2-01',
          lessonTitle: 'The Hot-Air Balloon Morning',
          level: 'movers',
          dueDate: '2026-12-07',
          instructions: 'Sắp xếp 4 tranh và ghi âm bài kể chuyện sử dụng First, Then, Next, Finally.',
          status: 'local-only',
          completedStudentIds: ['stu-m-1', 'stu-m-2'],
          createdAt: now + 5,
        },
      ]);

      await db.assessments.bulkPut([
        {
          id: 'asm-1',
          studentId: 'stu-1',
          studentName: 'Nguyễn Minh Anh',
          lessonId: 'st-p1-01',
          lessonTitle: 'Sunny Park Scene & Object Cards',
          level: 'starters',
          mode: 'practice',
          createdAt: now - 86400_000,
          criteria: {
            vocabulary: 'Very Good',
            grammar: 'Good',
            pronunciation: 'Very Good',
            fluency: 'Good',
            interaction: 'Excellent',
            taskCompletion: 'Very Good',
          },
          teacherComment: 'Minh Anh nhận diện đồ vật rất nhanh, dùng đúng giới từ under và next to.',
          followUpTask: 'Luyện thêm Part 2 câu hỏi về số lượng và màu sắc.',
          durationSeconds: 215,
        },
      ]);
    }
  })();

  return seededPromise;
}

export async function exportFullBackupJson(): Promise<string> {
  const [customLessons, classes, students, assignments, assessments, exitTicketSessions, settings] =
    await Promise.all([
      db.customLessons.toArray(),
      db.classes.toArray(),
      db.students.toArray(),
      db.assignments.toArray(),
      db.assessments.toArray(),
      db.exitTicketSessions.toArray(),
      db.appSettings.get('default'),
    ]);

  return JSON.stringify(
    {
      app: 'ENGLISH_SPEAKING_SMART',
      version: 1,
      exportedAt: Date.now(),
      customLessons,
      classes,
      students,
      assignments,
      assessments,
      exitTicketSessions,
      settings: settings || DEFAULT_SETTINGS,
    },
    null,
    2
  );
}

export async function importFullBackupJson(rawText: string): Promise<{ ok: boolean; message: string }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, message: 'Tệp sao lưu không phải định dạng JSON hợp lệ.' };
  }

  const check = validateBackupPayload(parsed);
  if (!check.success) {
    return { ok: false, message: 'Cấu trúc tệp sao lưu không khớp với ENGLISH SPEAKING SMART.' };
  }

  const data = check.data;
  await db.transaction(
    'rw',
    [db.customLessons, db.classes, db.students, db.assignments, db.assessments, db.exitTicketSessions, db.appSettings],
    async () => {
      if (data.customLessons.length) await db.customLessons.bulkPut(data.customLessons as Lesson[]);
      if (data.classes.length) await db.classes.bulkPut(data.classes as ClassroomGroup[]);
      if (data.students.length) await db.students.bulkPut(data.students as Student[]);
      if (data.assignments.length) await db.assignments.bulkPut(data.assignments as AssignmentItem[]);
      if (data.assessments.length) await db.assessments.bulkPut(data.assessments as SpeakingAssessment[]);
      if (data.exitTicketSessions.length) {
        await db.exitTicketSessions.bulkPut(data.exitTicketSessions as ExitTicketSessionRecord[]);
      }
      if (data.settings) await db.appSettings.put({ ...DEFAULT_SETTINGS, ...data.settings, id: 'default' });
    }
  );

  return {
    ok: true,
    message: `Đã khôi phục thành công ${data.customLessons.length} bài học tự soạn, ${data.classes.length} lớp và ${data.students.length} học sinh.`,
  };
}

export async function getStorageSummary() {
  const [customLessons, classes, students, recordings, assessments, studentWorks] = await Promise.all([
    db.customLessons.count(),
    db.classes.count(),
    db.students.count(),
    db.recordings.count(),
    db.assessments.count(),
    db.studentWorks.count(),
  ]);
  return { customLessons, classes, students, recordings, assessments, studentWorks };
}
