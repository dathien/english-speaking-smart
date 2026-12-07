export type YLELevel = 'starters' | 'movers' | 'flyers';
export type CambridgeLevel = 'starters' | 'movers' | 'flyers' | 'ket' | 'pet' | 'fce' | 'cae';
export type CEFRLevel = 'Pre A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type CambridgePart = 1 | 2 | 3 | 4;
export type UserRole = 'teacher' | 'student' | 'parent';

export type MaterialCategory = 'official-format' | 'original-practice' | 'supplementary';

export type SkillType =
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'writing'
  | 'vocabulary'
  | 'grammar'
  | 'use-of-english'
  | 'pronunciation'
  | 'practice'
  | 'mock-test';

export type CambridgeSkillTab = 'overview' | SkillType;

export type MainRoute =
  | 'home'
  | 'learning'
  | 'virtual-world'
  | 'games'
  | 'exam-prep'
  | 'teacher-tools'
  | 'classroom'
  | 'settings'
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
  | 'walking'
  | 'sitting'
  | 'pointing'
  | 'presenting'
  | 'waving'
  | 'studying'
  | 'holding';

export interface CharacterSpec {
  id: string;
  name: string;
  role: CharacterRole;
  styleTier: VisualStyleTier;
  hairColor: string;
  skinTone: string;
  outfitPrimary: string;
  outfitSecondary: string;
  glasses?: boolean;
  accessory?: string;
}

export type CharacterEmotion =
  | 'happy'
  | 'curious'
  | 'surprised'
  | 'worried'
  | 'excited'
  | 'proud'
  | 'focused';

export type Character3DAnimation =
  | 'idle'
  | 'walking'
  | 'running'
  | 'sitting'
  | 'talking'
  | 'listening'
  | 'waving'
  | 'pointing'
  | 'reading'
  | 'picking-up'
  | 'holding'
  | 'greeting';

export interface AssetRecord {
  id: string;
  name: string;
  nameVi: string;
  type: 'illustration-image' | '3d-scene-thumb' | 'character-sheet';
  topic: string;
  cambridgeLevels: CambridgeLevel[];
  cefrLevels: CEFRLevel[];
  lessonIds: string[];
  path: string;
  source: 'generated-local' | 'svg-procedural' | 'teacher-upload';
  license: string;
  styleTier: VisualStyleTier;
}

export interface VocabItem {
  id: string;
  word: string;
  partOfSpeech?: string;
  phonetic: string;
  meaningVi: string;
  example: string;
  objectKey: string;
  collocations?: string[];
  wordFamily?: string[];
  phrasalVerbOrIdiom?: string;
}

export interface SpeakingQuestion {
  id: string;
  prompt: string;
  hint?: string;
  vietnameseHint?: string;
  modelAnswer: string;
  sentencePattern?: string;
  pattern?: string;
  targetKeywords?: string[];
  examinerScript?: string;
  whPrompts?: string[];
}

export interface GrammarPoint {
  id: string;
  title: string;
  formula: string;
  explanationVi: string;
  examples: string[];
  commonMistake?: string;
}

export interface PracticeQuestion {
  id: string;
  type: 'mcq' | 'fill-blank' | 'rewrite' | 'true-false' | 'matching' | 'word-formation' | 'open-cloze';
  prompt: string;
  options?: string[];
  answer: string;
  explanationVi: string;
  difficulty?: 'basic' | 'standard' | 'advanced';
  examPart?: string;
  materialCategory?: MaterialCategory;
}

export interface SceneHotspot {
  id: string;
  label: string;
  meaningVi: string;
  x: number;
  y: number;
  objectKey: string;
  sampleSentence?: string;
}

export interface PrepositionTask {
  id: string;
  objectKey: string;
  label?: string;
  objectLabel?: string;
  instruction: string;
  preposition: string;
  targetZoneLabel?: string;
  targetX?: number;
  targetY?: number;
  targetZone?: {
    x: number;
    y: number;
    radius: number;
    zoneLabel: string;
  };
  modelSentence?: string;
}

export interface DifferenceItem {
  id: string;
  label: string;
  x: number;
  y: number;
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
  | 'mountain'
  | 'cafe'
  | 'library'
  | 'hospital'
  | 'airport'
  | 'bedroom'
  | 'smart-city'
  | 'ai-lab'
  | 'office-interview'
  | 'eco-tourism'
  | 'heritage-museum'
  | 'garden'
  | 'festival';

export interface LessonIllustrationSpec {
  sceneTheme: SceneThemeId;
  characterName: string;
  characterGender: 'boy' | 'girl';
  characterRole?: CharacterRole;
  styleTier?: VisualStyleTier;
  hairColor: string;
  shirtColor: string;
  secondaryColor: string;
  companionKey?: string;
  props: string[];
  weather: 'sunny' | 'cloudy' | 'rainy' | 'sunset';
  customImageUrl?: string;
  heroImageUrl?: string;
}

/** Preserved YLE & Teacher-authored Cambridge Lesson format */
export interface Lesson {
  id: string;
  programId?: 'cambridge-english';
  code: string;
  title: string;
  titleVi: string;
  level: CambridgeLevel;
  cefrLevel?: CEFRLevel;
  part: CambridgePart;
  partLabel: string;
  topic: TopicId | string;
  durationMinutes: number;
  objectives: string[];
  isOfficialExamFormat: boolean;
  materialCategory?: MaterialCategory;
  isCustom?: boolean;
  originType?: 'app-original' | 'teacher-edited' | 'teacher-created';
  updatedAt?: number;
  createdAt?: number;
  version?: number;
  source?: string;
  license?: string;
  illustration: LessonIllustrationSpec;
  vocabulary: VocabItem[];
  sentencePatterns: string[];
  warmupPrompt: string;
  warmupQuestions: string[];
  pictureWalkQuestions: string[];
  sceneHotspots?: SceneHotspot[];
  hotspots?: SceneHotspot[];
  questions: SpeakingQuestion[];
  prepositionTasks?: PrepositionTask[];
  dragTasks?: PrepositionTask[];
  objectCards?: Array<{
    id: string;
    label: string;
    objectKey: string;
    followUpQuestion1?: string;
    followUpQuestion2?: string;
    followUpQuestions: string[];
  }>;
  differences?: DifferenceItem[];
  storyTitle?: string;
  storyCharacterIntro?: string;
  storyFrames?: StoryFrame[];
  oddOneOutGroups?: OddOneOutGroup[];
  infoExchange?: InfoExchangeData;
  teacherGuide: string[];
  assessmentCriteria: string[];
  recapTasks: string[];
  audioDataUrl?: string;
  timerSeconds?: number;
  rubricNotes?: string;
}

/** Standardized Cambridge 30-Topic Thematic Learning Unit (7 Levels: Pre A1 to C1) */
export interface CambridgeThematicUnit {
  id: string;
  programId: 'cambridge-english';
  code: string;
  cambridgeLevel: CambridgeLevel;
  cefrLevel: CEFRLevel;
  topicIndex: number; // 1..30
  topicEn: string;
  topicVi: string;
  title: string;
  titleVi: string;
  durationMinutes: number;
  difficulty: 'foundation' | 'standard' | 'advanced';
  materialCategory: MaterialCategory;
  sceneTheme: SceneThemeId;
  heroImage: string;
  styleTier: VisualStyleTier;
  learningObjectives: string[];
  instructions: string;
  vocabulary: VocabItem[];
  pronunciation: {
    focus: string;
    category: 'vowels' | 'consonants' | 'word-stress' | 'sentence-stress' | 'intonation' | 'linking';
    ruleVi: string;
    practiceWords: Array<{ word: string; phonetic: string; highlight: string }>;
  };
  grammar: GrammarPoint[];
  useOfEnglish?: {
    taskLabel: string;
    taskType: 'multiple-choice-cloze' | 'open-cloze' | 'word-formation' | 'key-word-transformation';
    instructions: string;
    questions: PracticeQuestion[];
  };
  listening: {
    title: string;
    examPart: string;
    taskType: string;
    materialCategory: MaterialCategory;
    script: string;
    questions: PracticeQuestion[];
  };
  speaking: {
    examPart: string;
    scenario: string;
    roleplayRoles: [string, string];
    prompts: SpeakingQuestion[];
  };
  reading: {
    title: string;
    examPart: string;
    taskType: string;
    materialCategory: MaterialCategory;
    passage: string;
    questions: PracticeQuestion[];
  };
  writing: {
    examPart: string;
    writingGenre: 'word-sentence' | 'picture-story' | 'email' | 'story' | 'article' | 'essay' | 'review' | 'report' | 'proposal' | 'letter';
    materialCategory: MaterialCategory;
    wordTarget: { min: number; max: number };
    taskPrompt: string;
    outlineHints: string[];
    usefulPhrases: string[];
    modelParagraph: string;
    rubricCriteria: string[];
    sentenceTransformations: Array<{
      id: string;
      original: string;
      cue: string;
      answer: string;
      explanationVi: string;
    }>;
  };
  virtualWorldEnvId?: string;
  mediaAssets: string[];
  assessmentRubric: string[];
  source: string;
  license: string;
  version: number;
  createdAt: number;
  updatedAt: number;
}

/** Structured Speaking Practice Set for KET / PET / FCE / CAE (12+ sets per official part) */
export interface CambridgeSpeakingSet {
  id: string;
  programId: 'cambridge-english';
  code: string;
  cambridgeLevel: 'ket' | 'pet' | 'fce' | 'cae';
  cefrLevel: CEFRLevel;
  part: CambridgePart;
  partName: string;
  partNameVi: string;
  durationMinutes: number;
  topicEn: string;
  topicVi: string;
  title: string;
  titleVi: string;
  materialCategory: MaterialCategory;
  heroImage: string;
  examinerScript: string;
  candidatePrompt: string;
  discussionPoints?: string[]; // For Part 2 KET / Part 3 PET, FCE, CAE collaborative prompts
  questions: SpeakingQuestion[];
  usefulLanguage: string[];
  assessmentCriteria: string[];
}

export interface VirtualWorldActionSpec {
  id: string;
  labelVi: string;
  labelEn: string;
  activeLabelVi?: string;
  commandEn: string;
  resultEn: string;
  resultVi: string;
  targetObjectId: string;
  engineAction: 'toggle-lamp' | 'toggle-door' | 'pick-book' | 'place-on' | 'place-under' | 'custom';
  focusPoint3D?: { x: number; y: number; z: number };
}

export interface VirtualWorldDialogueLine {
  speaker: string;
  roleVi: string;
  textEn: string;
  textVi: string;
}

export interface VirtualWorldProgressRecord {
  envId: string;
  completedTaskIds: string[];
  scorePercent: number;
  status: 'not-started' | 'in-progress' | 'completed' | 'passed';
  studySeconds: number;
  practiceSeconds: number;
  lastTaskIndex: number;
  lastMode: '2d' | '3d';
  updatedAt: number;
}

export interface VirtualWorldObjectSpec {
  id: string;
  nameEn: string;
  nameVi: string;
  phonetic: string;
  exampleEn: string;
  actionHintVi: string;
  interactiveType:
    | 'inspect'
    | 'toggle-lamp'
    | 'toggle-door'
    | 'pick-book'
    | 'moveable'
    | 'character'
    | 'custom-action';
  actionId?: string;
  position2D: { x: number; y: number }; // percentage 0..100 for 2D mode
  position3D: { x: number; y: number; z: number };
  color: string;
}

export interface VirtualWorldCharacterSpec {
  id: string;
  name: string;
  roleVi: string;
  role: CharacterRole;
  animation: Character3DAnimation;
  shirtColor: string;
  pantsColor: string;
  hairColor: string;
  skinColor: string;
  scale: number;
  position3D: { x: number; y: number; z: number };
  rotationY: number;
  dialogueEn: string;
  dialogueVi: string;
}

export interface VirtualWorldTask {
  id: string;
  cambridgeLevel: CambridgeLevel;
  type: 'place-object' | 'navigate' | 'speak-record' | 'interact-object' | 'dialogue-choice';
  instructionEn: string;
  instructionVi: string;
  targetItemId?: string;
  requiredActionId?: string;
  targetPosition?: { x: number; y: number; z: number };
  tolerance?: number;
  expectedKeywords?: string[];
  choices?: Array<{ id: string; text: string; isCorrect: boolean; feedbackVi: string }>;
  hintEn: string;
  modelAnswerEn: string;
}

export type VirtualWorldScenePreset =
  | 'family-room'
  | 'classroom'
  | 'bedroom'
  | 'toy-shop'
  | 'zoo-park'
  | 'house-interior'
  | 'park-sunny'
  | 'market-stalls'
  | 'food-cafe'
  | 'daily-routine'
  | 'airport-terminal'
  | 'hospital-clinic'
  | 'around-town'
  | 'holiday-adventure'
  | 'restaurant'
  | 'shopping-mall'
  | 'public-transport'
  | 'hotel-lobby'
  | 'travel-agency'
  | 'healthy-living'
  | 'eco-protection'
  | 'school-activities'
  | 'job-interview-office'
  | 'smart-city'
  | 'heritage-museum'
  | 'tech-life-lab'
  | 'business-meeting'
  | 'international-conference'
  | 'sustainable-development'
  | 'global-challenges';

export interface VirtualWorldEnv {
  id: string;
  index: number; // 1..30
  nameEn: string;
  nameVi: string;
  cambridgeLevels: CambridgeLevel[];
  primaryLevel: CambridgeLevel;
  cefrRange: string;
  topicEn: string;
  topicVi: string;
  durationMinutes: number;
  styleTier: VisualStyleTier;
  scenePreset: VirtualWorldScenePreset;
  heroImage: string;
  supports3D: boolean;
  objectiveVi: string;
  narrationEn: string;
  subtitleVi: string;
  sentencePatterns: Array<{ patternEn: string; meaningVi: string }>;
  dialogueScript: VirtualWorldDialogueLine[];
  sceneActions: VirtualWorldActionSpec[];
  vocabulary: Array<{ word: string; phonetic: string; meaningVi: string; exampleEn: string }>;
  interactiveObjects: VirtualWorldObjectSpec[];
  characters: VirtualWorldCharacterSpec[];
  tasks: VirtualWorldTask[];
  skyColor: string;
  groundColor: string;
  accentColor: string;
  isIndoor: boolean;
}

export interface QuestionBankItem {
  id: string;
  programId: 'cambridge-english';
  cambridgeLevel: CambridgeLevel;
  cefrLevel: CEFRLevel;
  unitCode: string;
  topic: string;
  skill: 'listening' | 'speaking' | 'reading' | 'writing' | 'vocabulary' | 'grammar' | 'use-of-english';
  examPart: string;
  taskType: string;
  difficulty: 'foundation' | 'standard' | 'advanced';
  materialCategory: MaterialCategory;
  sharedContextId?: string; // Prevents shuffling questions belonging to the same passage/audio/story!
  sharedContextText?: string;
  questionType: 'mcq' | 'fill-blank' | 'rewrite' | 'speaking' | 'writing' | 'word-formation';
  stem: string;
  options?: string[];
  answer: string;
  explanationVi: string;
  points: number;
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
  durationSeconds: number;
}

export interface AssignmentItem {
  id: string;
  classId: string;
  lessonId: string;
  lessonTitle: string;
  level: CambridgeLevel;
  dueDate: string;
  instructions: string;
  status: 'local-only' | 'shared-link';
  completedStudentIds: string[];
  createdAt: number;
}

export interface SavedRecording {
  id: string;
  lessonId: string;
  lessonTitle: string;
  studentId?: string;
  studentName?: string;
  promptText: string;
  transcript?: string;
  audioDataUrl?: string;
  audioBlob?: Blob;
  mimeType: string;
  durationSeconds: number;
  createdAt: number;
}

export interface ImageEditSettings {
  rotation: number;
  brightness: number;
  contrast: number;
  grayscale: boolean;
  sharpen: number;
  perspectiveTiltX: number;
  perspectiveTiltY: number;
  crop: { x: number; y: number; w: number; h: number };
}

export interface StudentWorkPhoto {
  id: string;
  lessonId?: string;
  studentName: string;
  hideName: boolean;
  hideNameOnProjector?: boolean;
  originalDataUrl: string;
  annotatedDataUrl?: string;
  imageDataUrl?: string;
  edits: ImageEditSettings;
  annotations: AnnotationStroke[];
  annotationsJson?: string;
  createdAt: number;
}

export type AnnotationTool =
  | 'pen'
  | 'highlighter'
  | 'circle'
  | 'rect'
  | 'arrow'
  | 'underline'
  | 'check'
  | 'cross'
  | 'text'
  | 'laser'
  | 'eraser';

export interface NormalizedPoint {
  x: number;
  y: number;
}

export interface AnnotationStroke {
  id: string;
  tool: AnnotationTool;
  color: string;
  width: number;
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
  zoom: number;
  panX: number;
  panY: number;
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
  graphicsQuality?: 'auto' | 'low' | 'standard' | 'high';
}
