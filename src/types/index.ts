export type CambridgeLevel = 'starters' | 'movers' | 'flyers';
export type CambridgePart = 1 | 2 | 3 | 4;
export type UserRole = 'teacher' | 'student' | 'parent';

export type MainRoute =
  | 'home'
  | 'starters'
  | 'movers'
  | 'flyers'
  | 'games'
  | 'mock-test'
  | 'editor'
  | 'classroom'
  | 'guide'
  | 'remote';

export type LessonStage =
  | 'home'
  | 'warmup'
  | 'pre-vocab'
  | 'picture-walk'
  | 'speaking'
  | 'recap'
  | 'exit-ticket'
  | 'assessment';

export type TopicId =
  | 'Family'
  | 'Friends'
  | 'School'
  | 'Animals'
  | 'Food and drinks'
  | 'Sports'
  | 'Clothes'
  | 'Toys'
  | 'Home'
  | 'Transport'
  | 'Weather'
  | 'Holidays'
  | 'Shopping'
  | 'Daily routines'
  | 'Health'
  | 'Nature'
  | 'Jobs'
  | 'Hobbies'
  | 'Places'
  | 'Festivals';

export interface VocabItem {
  id: string;
  word: string;
  phonetic: string;
  meaningVi: string;
  example: string;
  objectKey: string;
}

export interface SpeakingQuestion {
  id: string;
  prompt: string;
  hint: string;
  modelAnswer: string;
  sentencePattern: string;
  whPrompts?: string[];
}

export interface SceneHotspot {
  id: string;
  label: string;
  meaningVi: string;
  x: number; // 0..100 percentage
  y: number; // 0..100 percentage
  objectKey: string;
}

export interface DragObjectTask {
  id: string;
  objectKey: string;
  label: string;
  instruction: string;
  targetZoneLabel: string;
  targetX: number; // 0..100
  targetY: number; // 0..100
  preposition: string;
}

export interface DifferenceItem {
  id: string;
  label: string;
  x: number; // 0..100
  y: number; // 0..100
  pictureADesc: string;
  pictureBDesc: string;
  modelSentence: string;
  visualMutation: {
    slot: 'sky' | 'outfit' | 'object1' | 'object2' | 'animal' | 'weather' | 'count' | 'prop';
    valueA: string;
    valueB: string;
  };
}

export interface StoryFrame {
  frameNumber: number;
  caption: string;
  setting: string;
  action: string;
  emotion: 'happy' | 'curious' | 'surprised' | 'worried' | 'excited' | 'proud';
  propKey: string;
  sampleNarration: string;
  guidingQuestions: string[];
  hotspots: SceneHotspot[];
}

export interface OddOneOutGroup {
  id: string;
  items: Array<{
    id: string;
    label: string;
    objectKey: string;
    category: string;
  }>;
  suggestedOddId: string;
  acceptableReasons: string[];
  modelAnswer: string;
}

export interface InfoExchangeData {
  subjectTitle: string;
  contextPrompt: string;
  rows: Array<{
    field: string;
    questionPrompt: string;
    teacherValue: string;
    studentKnows: boolean;
    studentQuestionHint: string;
  }>;
}

export interface LessonIllustrationSpec {
  sceneTheme:
    | 'park'
    | 'classroom'
    | 'beach'
    | 'kitchen'
    | 'zoo'
    | 'farm'
    | 'museum'
    | 'camping'
    | 'market'
    | 'livingroom'
    | 'playground'
    | 'street'
    | 'festival'
    | 'hospital'
    | 'library'
    | 'garden'
    | 'bedroom'
    | 'airport'
    | 'mountain'
    | 'cafe';
  customImageUrl?: string;
  heroImageUrl?: string;
  characterName: string;
  characterGender: 'boy' | 'girl';
  hairColor: string;
  shirtColor: string;
  secondaryColor: string;
  companionKey?: string;
  props: string[];
  weather?: 'sunny' | 'cloudy' | 'rainy' | 'sunset';
}

export interface Lesson {
  id: string;
  code: string; // e.g. ST-P1-01
  title: string;
  titleVi: string;
  level: CambridgeLevel;
  part: CambridgePart;
  partLabel: string;
  topic: TopicId;
  durationMinutes: number;
  objectives: string[];
  isOfficialExamFormat: boolean;
  isCustom?: boolean;
  updatedAt?: number;
  illustration: LessonIllustrationSpec;
  vocabulary: VocabItem[];
  sentencePatterns: string[];
  warmupPrompt: string;
  warmupQuestions: string[];
  pictureWalkQuestions: string[];
  questions: SpeakingQuestion[];
  teacherGuide: string[];
  assessmentCriteria: string[];
  recapTasks: string[];
  // Part-specific interactive payloads
  hotspots?: SceneHotspot[];
  dragTasks?: DragObjectTask[];
  differences?: DifferenceItem[];
  storyTitle?: string;
  storyCharacterIntro?: string;
  storyFrames?: StoryFrame[];
  oddOneOutGroups?: OddOneOutGroup[];
  infoExchange?: InfoExchangeData;
  objectCards?: Array<{ id: string; label: string; objectKey: string; followUpQuestions: string[] }>;
  audioDataUrl?: string;
  timerSeconds?: number;
}

export interface Student {
  id: string;
  classId: string;
  name: string;
  groupName?: string;
  stars: number;
  lessonsCompleted: number;
  practiceMinutes: number;
  vocabLearned: number;
  participatedInRound?: boolean;
  parentNote?: string;
  createdAt: number;
}

export interface ClassroomGroup {
  id: string;
  name: string;
  level: CambridgeLevel;
  teacherName: string;
  schoolYear: string;
  createdAt: number;
}

export type RubricRating = 'Needs Practice' | 'Developing' | 'Good' | 'Very Good' | 'Excellent';

export interface SpeakingAssessment {
  id: string;
  studentId: string;
  studentName: string;
  lessonId: string;
  lessonTitle: string;
  level: CambridgeLevel;
  mode: 'practice' | 'mock-test';
  createdAt: number;
  criteria: {
    vocabulary: RubricRating;
    grammar: RubricRating;
    pronunciation: RubricRating;
    fluency: RubricRating;
    interaction: RubricRating;
    taskCompletion: RubricRating;
  };
  teacherComment: string;
  followUpTask: string;
  recordingId?: string;
  durationSeconds: number;
}

export interface SavedRecording {
  id: string;
  lessonId: string;
  lessonTitle: string;
  studentId?: string;
  studentName?: string;
  promptText: string;
  mimeType: string;
  audioBlob: Blob;
  durationSeconds: number;
  createdAt: number;
}

export interface AssignmentItem {
  id: string;
  classId: string;
  lessonId: string;
  lessonTitle: string;
  level: CambridgeLevel;
  dueDate: string;
  instructions: string;
  status: 'local-only' | 'exported-package' | 'completed';
  completedStudentIds: string[];
  createdAt: number;
}

export interface StudentWorkPhoto {
  id: string;
  studentName: string;
  hideName: boolean;
  lessonId?: string;
  originalDataUrl: string;
  annotatedDataUrl?: string;
  edits: ImageEditSettings;
  annotations: AnnotationStroke[];
  createdAt: number;
}

export interface ImageEditSettings {
  rotation: number;
  brightness: number; // 50..150
  contrast: number; // 50..150
  grayscale: boolean;
  sharpen: number; // 0..100
  perspectiveTiltX: number; // -25..25
  perspectiveTiltY: number; // -25..25
  crop: { x: number; y: number; w: number; h: number }; // 0..1 normalized
}

export type AnnotationTool =
  | 'pen'
  | 'circle'
  | 'rect'
  | 'arrow'
  | 'underline'
  | 'highlighter'
  | 'laser'
  | 'text'
  | 'check'
  | 'cross'
  | 'eraser';

export interface NormalizedPoint {
  x: number; // 0..1
  y: number; // 0..1
}

export interface AnnotationStroke {
  id: string;
  tool: AnnotationTool;
  color: string;
  width: number; // relative 1..16
  points: NormalizedPoint[];
  text?: string;
  createdAt: number;
}

export interface ExitTicketCard {
  id: string;
  number: number;
  type: 'question' | 'reward' | 'challenge';
  title: string;
  prompt: string;
  starsValue: number;
  colorClass: string;
  flipped: boolean;
  completedBy?: string;
}

export interface ExitTicketSessionRecord {
  id: string;
  classId: string;
  lessonId: string;
  lessonTitle: string;
  cardCount: number;
  totalStarsAwarded: number;
  participantCount: number;
  createdAt: number;
}

export interface PresentationSyncState {
  lessonId: string;
  stage: LessonStage;
  slideIndex: number;
  zoom: number; // 0.5..4.0
  panX: number; // -1..1 normalized
  panY: number; // -1..1 normalized
  showAnswers: boolean;
  showHints: boolean;
  timerRunning: boolean;
  timerSeconds: number;
  selectedStudentName: string | null;
  lastAwardedStars: number;
  activeOverlayMode: 'lesson' | 'student-photo' | 'live-camera';
  activePhotoDataUrl?: string;
  annotations: AnnotationStroke[];
}

export interface AppSettings {
  id: string;
  role: UserRole;
  teacherName: string;
  activeStudentId: string;
  ttsRate: number;
  ttsAccent: 'en-GB' | 'en-US';
  customSignalingUrl: string;
  hideStudentNamesOnProjector: boolean;
}
