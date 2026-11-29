import { z } from 'zod';

export const VocabItemSchema = z.object({
  id: z.string().min(1),
  word: z.string().min(1),
  phonetic: z.string().default(''),
  meaningVi: z.string().min(1),
  example: z.string().min(1),
  objectKey: z.string().default('book'),
});

export const SpeakingQuestionSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().min(1),
  hint: z.string().default(''),
  modelAnswer: z.string().default(''),
  sentencePattern: z.string().default(''),
  whPrompts: z.array(z.string()).optional(),
});

export const LessonSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  title: z.string().min(2),
  titleVi: z.string().min(2),
  level: z.enum(['starters', 'movers', 'flyers']),
  part: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  partLabel: z.string().min(1),
  topic: z.string().min(1),
  durationMinutes: z.number().min(5).max(120).default(35),
  objectives: z.array(z.string()).min(1),
  isOfficialExamFormat: z.boolean().default(true),
  isCustom: z.boolean().optional(),
  updatedAt: z.number().optional(),
  illustration: z.object({
    sceneTheme: z.string().default('park'),
    customImageUrl: z.string().optional(),
    heroImageUrl: z.string().optional(),
    characterName: z.string().default('Tom'),
    characterGender: z.enum(['boy', 'girl']).default('boy'),
    hairColor: z.string().default('#5C3A21'),
    shirtColor: z.string().default('#1D4ED8'),
    secondaryColor: z.string().default('#0D9488'),
    companionKey: z.string().optional(),
    props: z.array(z.string()).default([]),
    weather: z.enum(['sunny', 'cloudy', 'rainy', 'sunset']).optional(),
  }),
  vocabulary: z.array(VocabItemSchema).min(1),
  sentencePatterns: z.array(z.string()).default([]),
  warmupPrompt: z.string().default(''),
  warmupQuestions: z.array(z.string()).default([]),
  pictureWalkQuestions: z.array(z.string()).default([]),
  questions: z.array(SpeakingQuestionSchema).min(1),
  teacherGuide: z.array(z.string()).default([]),
  assessmentCriteria: z.array(z.string()).default([]),
  recapTasks: z.array(z.string()).default([]),
  hotspots: z.array(z.any()).optional(),
  dragTasks: z.array(z.any()).optional(),
  differences: z.array(z.any()).optional(),
  storyTitle: z.string().optional(),
  storyCharacterIntro: z.string().optional(),
  storyFrames: z.array(z.any()).optional(),
  oddOneOutGroups: z.array(z.any()).optional(),
  infoExchange: z.any().optional(),
  objectCards: z.array(z.any()).optional(),
  audioDataUrl: z.string().optional(),
  timerSeconds: z.number().optional(),
});

export const BackupBundleSchema = z.object({
  app: z.literal('ENGLISH_SPEAKING_SMART'),
  version: z.number(),
  exportedAt: z.number(),
  customLessons: z.array(z.any()).default([]),
  classes: z.array(z.any()).default([]),
  students: z.array(z.any()).default([]),
  assignments: z.array(z.any()).default([]),
  assessments: z.array(z.any()).default([]),
  exitTicketSessions: z.array(z.any()).default([]),
  settings: z.any().optional(),
});

export function validateLessonPayload(data: unknown) {
  return LessonSchema.safeParse(data);
}

export function validateBackupPayload(data: unknown) {
  return BackupBundleSchema.safeParse(data);
}
