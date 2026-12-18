import fs from 'fs';
import path from 'path';
import { createSeedBundle } from '@/db/seed-data';
import type {
  Domain,
  Course,
  Chapter,
  Lesson,
  Question,
  UserProfile,
  LessonProgress,
  Bookmark,
  QuizAttempt,
  QuizAttemptAnswer,
  MistakeItem,
} from './types';

export interface DemoStoreState {
  domains: Domain[];
  courses: Course[];
  chapters: Chapter[];
  lessons: Lesson[];
  questions: Question[];
  profiles: UserProfile[];
  lessonProgress: LessonProgress[];
  bookmarks: Bookmark[];
  quizAttempts: QuizAttempt[];
  quizAttemptAnswers: QuizAttemptAnswer[];
  mistakeBank: MistakeItem[];
}

export const DEMO_ADMIN_ID = '99999999-9999-4999-8999-999999999901';
export const DEMO_STUDENT_ID = '99999999-9999-4999-8999-999999999902';

export const DEMO_PROFILES: Record<'admin' | 'student', UserProfile> = {
  admin: {
    id: DEMO_ADMIN_ID,
    email: 'admin@bizcraft.tw',
    fullName: '課程總監（示範管理員）',
    avatarUrl: null,
    role: 'admin',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  student: {
    id: DEMO_STUDENT_ID,
    email: 'learner@bizcraft.tw',
    fullName: '王小明（示範學員）',
    avatarUrl: null,
    role: 'student',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
};

const STORE_DIR = path.join(process.cwd(), '.demo-data');
const STORE_FILE = path.join(STORE_DIR, 'store.json');

const globalForDemo = globalThis as unknown as {
  bizcraftDemoStore?: DemoStoreState;
};

function buildInitialState(): DemoStoreState {
  const seed = createSeedBundle();
  return {
    domains: seed.domains,
    courses: seed.courses,
    chapters: seed.chapters,
    lessons: seed.lessons,
    questions: seed.questions,
    profiles: [DEMO_PROFILES.admin, DEMO_PROFILES.student],
    lessonProgress: [],
    bookmarks: [],
    quizAttempts: [],
    quizAttemptAnswers: [],
    mistakeBank: [],
  };
}

export function readDemoStore(): DemoStoreState {
  if (globalForDemo.bizcraftDemoStore) {
    return globalForDemo.bizcraftDemoStore;
  }

  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as DemoStoreState;
      if (parsed && Array.isArray(parsed.domains) && Array.isArray(parsed.courses)) {
        globalForDemo.bizcraftDemoStore = parsed;
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to fresh seed state
  }

  const initial = buildInitialState();
  globalForDemo.bizcraftDemoStore = initial;
  persistDemoStore(initial);
  return initial;
}

export function persistDemoStore(state: DemoStoreState): void {
  globalForDemo.bizcraftDemoStore = state;
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch {
    // On read-only serverless filesystems (e.g. Vercel without DB), keep in-memory state
  }
}

export function resetDemoStore(): DemoStoreState {
  const fresh = buildInitialState();
  persistDemoStore(fresh);
  return fresh;
}
