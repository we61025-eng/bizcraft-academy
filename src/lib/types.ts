export type CourseLevel = 'beginner' | 'intermediate';

export type SimulatorType =
  | 'none'
  | 'compound_interest'
  | 'break_even'
  | 'financial_ratios';

export type QuestionType =
  | 'single_choice'
  | 'multi_choice'
  | 'true_false'
  | 'fill_blank'
  | 'numeric';

export type UserRole = 'student' | 'admin';

export interface CompoundInterestConfig {
  initialPrincipal: number;
  monthlyContribution: number;
  annualRate: number;
  years: number;
  title?: string;
  description?: string;
}

export interface BreakEvenConfig {
  fixedCost: number;
  variableCostPerUnit: number;
  pricePerUnit: number;
  expectedUnits: number;
  title?: string;
  description?: string;
}

export interface FinancialRatiosConfig {
  revenue: number;
  cogs: number;
  netIncome: number;
  currentAssets: number;
  currentLiabilities: number;
  totalAssets: number;
  equity: number;
  title?: string;
  description?: string;
}

export type SimulatorConfig =
  | CompoundInterestConfig
  | BreakEvenConfig
  | FinancialRatiosConfig
  | Record<string, never>;

export interface Domain {
  id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  accentColor: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  domainId: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  level: CourseLevel;
  coverImageUrl: string | null;
  estimatedMinutes: number;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Chapter {
  id: string;
  courseId: string;
  title: string;
  description: string;
  sortOrder: number;
}

export interface Lesson {
  id: string;
  chapterId: string;
  slug: string;
  title: string;
  contentMd: string;
  simulatorType: SimulatorType;
  simulatorConfig: Record<string, unknown> | null;
  estimatedMinutes: number;
  sortOrder: number;
  isPublished: boolean;
  updatedAt: string;
}

export interface QuestionOption {
  id: string;
  label: string;
}

export interface Question {
  id: string;
  lessonId: string;
  type: QuestionType;
  promptMd: string;
  options: QuestionOption[] | null;
  /**
   * Shape by question type:
   * - single_choice: string (option id)
   * - multi_choice: string[] (sorted option ids)
   * - true_false: boolean
   * - fill_blank: string[] (accepted answers)
   * - numeric: number (target numeric value)
   */
  correctAnswer: string | string[] | boolean | number;
  numericTolerance: number | null;
  numericUnit: string | null;
  explanationMd: string;
  sortOrder: number;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: UserRole;
  createdAt: string;
}

export interface LessonProgress {
  userId: string;
  lessonId: string;
  completed: boolean;
  completedAt: string | null;
  lastVisitedAt: string;
}

export interface Bookmark {
  id: string;
  userId: string;
  courseId: string | null;
  lessonId: string | null;
  createdAt: string;
}

export interface QuizAttemptAnswer {
  id: string;
  attemptId: string;
  questionId: string;
  userAnswer: string | string[] | boolean | number | null;
  isCorrect: boolean;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  lessonId: string;
  score: number;
  correctCount: number;
  totalCount: number;
  createdAt: string;
  answers?: QuizAttemptAnswer[];
}

export interface MistakeItem {
  id: string;
  userId: string;
  questionId: string;
  lessonId: string;
  wrongCount: number;
  lastWrongAt: string;
  isMastered: boolean;
  masteredAt: string | null;
}

export interface EnrichedCourse extends Course {
  domain?: Domain;
  chapterCount: number;
  lessonCount: number;
  questionCount: number;
}

export interface CourseWithCurriculum extends Course {
  domain?: Domain;
  chapters: Array<
    Chapter & {
      lessons: Array<
        Lesson & {
          questionCount: number;
        }
      >;
    }
  >;
}

export interface EnrichedMistake extends MistakeItem {
  question: Question;
  lessonTitle: string;
  lessonSlug: string;
  courseId: string;
  courseTitle: string;
  courseSlug: string;
  domainId: string;
  domainTitle: string;
}

export interface EnrichedQuizAttempt extends QuizAttempt {
  lessonTitle: string;
  lessonSlug: string;
  courseTitle: string;
  courseSlug: string;
  domainTitle: string;
}
