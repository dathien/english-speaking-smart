export type CambridgeLevel = 'starters' | 'movers' | 'flyers';
export type CambridgePart = 1 | 2 | 3 | 4;
export type UserRole = 'teacher' | 'student' | 'parent';

export type EducationStage = 'primary' | 'lower-secondary' | 'upper-secondary' | 'cambridge';

export type K12GradeId =
  | 'grade-1'
  | 'grade-2'
  | 'grade-3'
  | 'grade-4'
  | 'grade-5'
  | 'grade-6'
  | 'grade-7'
  | 'grade-8'
  | 'grade-9'
  | 'grade-10'
  | 'grade-11'
  | 'grade-12';

export type GradeId = K12GradeId | CambridgeLevel;

export type SkillType =
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'writing'
  | 'vocabulary'
  | 'pronunciation'
  | 'grammar'
  | 'integrated';

export type CognitiveLevel = 'nhan-biet' | 'thong-hieu' | 'van-dung' | 'van-dung-cao';

export type MainRoute =
  | 'home'
  | 'learning'
  | 'virtual-world'
  | 'games'
  | 'assessment'
  | 'teacher-tools'
  | 'guide'
  | 'remote'
  // Legacy / deep-link compatible routes
  | 'starters'
  | 'movers'
  | 'flyers'
  | 'mock-test'
  | 'editor'
  | 'classroom';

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

export type VisualStyleTier = 'primary-cartoon' | 'thcs-stylized' | 'thpt-semirealistic';

export type CharacterRole =
  | 'student-boy'
  | 'student-girl'
  | 'teacher'
  | 'father'
  | 'mother'
  | 'grandfather'
  | 'grandmother'
  | 'friend'
  | 'shop-assistant'
  | 'waiter'
  | 'doctor'
  | 'tour-guide'
  | 'airport-staff'
  | 'office-worker'
  | 'engineer';

export type CharacterPose =
  | 'standing'
  | 'waving'
  | 'walking'
  | 'pointing'
  | 'holding'
  | 'presenting'
  | 'sitting';

export type CharacterEmotion =
  | 'happy'
  | 'curious'
  | 'surprised'
  | 'worried'
  | 'excited'
  | 'proud'
  | 'neutral';

export interface CharacterSpec {
  id: string;
  name: string;
  role: CharacterRole;
  styleTier: VisualStyleTier;
  hairColor: string;
  skinTone: string;
  outfitPrimary: string;
  outfitSecondary: string;
  pose?: CharacterPose;
  emotion?: CharacterEmotion;
  glasses?: boolean;
  accessory?: 'backpack' | 'book' | 'tablet' | 'tray' | 'stethoscope' | 'badge' | 'none';
}

export interface AssetRecord {
  id: string;
  name: string;
  nameVi: string;
  type: 'illustration-image' | 'svg-scene' | '3d-environment' | 'character-pack' | 'audio';
  topic: string;
  level: EducationStage;
  grade: GradeId | 'all';
  lessonIds: string[];
  path: string;
  source: 'generated-local' | 'procedural-svg' | 'procedural-threejs' | 'teacher-upload';
  license: string;
  styleTier: VisualStyleTier;
}

export interface VocabItem {
  id: string;
  word: string;
  phonetic: string;
  meaningVi: string;
  example: string;
  objectKey: string;
  partOfSpeech?: string;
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

export type SceneThemeId =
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
  | 'cafe'
  | 'smart-city'
  | 'ai-lab'
  | 'office-interview'
  | 'heritage-museum'
  | 'eco-tourism';

export interface LessonIllustrationSpec {
  sceneTheme: SceneThemeId;
  customImageUrl?: string;
  heroImageUrl?: string;
  styleTier?: VisualStyleTier;
  characterName: string;
  characterGender: 'boy' | 'girl';
  characterRole?: CharacterRole;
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

export interface GrammarPoint {
  title: string;
  formula: string;
  explanationVi: string;
  examples: string[];
  commonMistake?: string;
}

export interface PracticeQuestion {
  id: string;
  type: 'mcq' | 'fill-blank' | 'rewrite' | 'listening-mcq' | 'reading-mcq';
  skill: SkillType;
  cognitiveLevel: CognitiveLevel;
  prompt: string;
  options?: string[];
  answer: string;
  acceptableAnswers?: string[];
  explanationVi: string;
}

export interface CurriculumUnit {
  id: string;
  code: string; // e.g. G10-U1
  stage: Exclude<EducationStage, 'cambridge'>;
  grade: K12GradeId;
  gradeNumber: number;
  unitNumber: number;
  title: string;
  titleVi: string;
  topic: string;
  textbookAlignment: string; // e.g. "GDPT 2018 – Global Success (Học liệu bổ trợ)"
  isSupplementary: boolean;
  durationMinutes: number;
  cefrTarget: string;
  sceneTheme: SceneThemeId;
  heroImage: string;
  styleTier: VisualStyleTier;
  objectives: string[];
  vocabulary: VocabItem[];
  pronunciation: {
    focus: string;
    ruleVi: string;
    practiceWords: Array<{ word: string; phonetic: string; highlight: string }>;
  };
  grammar: GrammarPoint[];
  listening: {
    title: string;
    script: string;
    questions: PracticeQuestion[];
  };
  speaking: {
    scenario: string;
    roleplayRoles: [string, string];
    prompts: SpeakingQuestion[];
  };
  reading: {
    title: string;
    passage: string;
    questions: PracticeQuestion[];
  };
  writing: {
    taskPrompt: string;
    outlineHints: string[];
    modelParagraph: string;
    sentenceTransformations: Array<{
      id: string;
      original: string;
      cue: string;
      answer: string;
      explanationVi: string;
    }>;
  };
  virtualWorldEnvId?: string;
  examPrepTag?: 'grade-9-entrance' | 'grade-12-national';
}

export interface VirtualWorldTask {
  id: string;
  type: 'place-object' | 'navigate' | 'speak-record' | 'arrange-layout' | 'dialogue-choice';
  instructionEn: string;
  instructionVi: string;
  targetItemId?: string;
  targetZoneId?: string;
  targetPosition?: { x: number; y: number; z: number };
  tolerance?: number;
  expectedKeywords?: string[];
  choices?: Array<{ id: string; text: string; isCorrect: boolean; feedbackVi: string }>;
  hintEn: string;
  modelAnswerEn: string;
}

export interface VirtualWorldEnv {
  id: string;
  index: number; // 1..30
  nameEn: string;
  nameVi: string;
  stage: Exclude<EducationStage, 'cambridge'>;
  grades: K12GradeId[];
  unitReference: string;
  styleTier: VisualStyleTier;
  scenePreset:
    | 'family-room'
    | 'house-interior'
    | 'classroom'
    | 'zoo-park'
    | 'kitchen-cafe'
    | 'toy-shop'
    | 'fashion-boutique'
    | 'bedroom-routine'
    | 'weather-park'
    | 'transport-street'
    | 'neighbourhood'
    | 'shopping-mall'
    | 'restaurant'
    | 'fitness-clinic'
    | 'traffic-junction'
    | 'festival-square'
    | 'eco-park'
    | 'weather-station'
    | 'future-transit'
    | 'world-plaza'
    | 'modern-family-home'
    | 'airport-terminal'
    | 'heritage-museum'
    | 'climate-lab'
    | 'future-city'
    | 'ai-innovation-lab'
    | 'career-expo'
    | 'job-interview-office'
    | 'asean-summit'
    | 'ecotourism-bay';
  heroImage: string;
  supports3D: boolean;
  objectiveVi: string;
  narrationEn: string;
  subtitleVi: string;
  vocabulary: Array<{ word: string; phonetic: string; meaningVi: string }>;
  tasks: VirtualWorldTask[];
  skyColor: string;
  groundColor: string;
  accentColor: string;
  isIndoor: boolean;
}

export interface QuestionBankItem {
  id: string;
  stage: EducationStage;
  grade: GradeId;
  unitCode: string;
  skill: SkillType;
  cognitiveLevel: CognitiveLevel;
  questionType: 'mcq' | 'fill-blank' | 'rewrite' | 'speaking' | 'writing';
  stem: string;
  options?: string[];
  answer: string;
  explanationVi: string;
  points: number;
  examTag?: 'grade-9-entrance' | 'grade-12-national' | 'cambridge';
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
  grade?: GradeId;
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
