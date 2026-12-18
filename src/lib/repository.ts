import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { getDb, isDatabaseConfigured } from '@/db';
import {
  domains as domainsTable,
  courses as coursesTable,
  chapters as chaptersTable,
  lessons as lessonsTable,
  questions as questionsTable,
  lessonProgress as lessonProgressTable,
  bookmarks as bookmarksTable,
  quizAttempts as quizAttemptsTable,
  quizAttemptAnswers as quizAttemptAnswersTable,
  mistakeBank as mistakeBankTable,
} from '@/db/schema';
import { readDemoStore, persistDemoStore } from './demo-store';
import type {
  Domain,
  Course,
  Chapter,
  Lesson,
  Question,
  EnrichedCourse,
  CourseWithCurriculum,
  LessonProgress,
  Bookmark,
  QuizAttempt,
  EnrichedQuizAttempt,
  EnrichedMistake,
  CourseLevel,
  SimulatorType,
  QuestionType,
  QuestionOption,
} from './types';

function useDb(): boolean {
  return isDatabaseConfigured();
}

// ============================================================================
// READ: Domains, Courses, Chapters, Lessons, Questions
// ============================================================================

export async function getDomains(includeUnpublished = false): Promise<Domain[]> {
  if (!useDb()) {
    const store = readDemoStore();
    return store.domains
      .filter((d) => includeUnpublished || d.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  const db = getDb();
  const rows = includeUnpublished
    ? await db.select().from(domainsTable).orderBy(asc(domainsTable.sortOrder))
    : await db
        .select()
        .from(domainsTable)
        .where(eq(domainsTable.isPublished, true))
        .orderBy(asc(domainsTable.sortOrder));

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description,
    icon: r.icon,
    accentColor: r.accentColor,
    sortOrder: r.sortOrder,
    isPublished: r.isPublished,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function getCourses(options?: {
  domainSlug?: string;
  level?: CourseLevel;
  query?: string;
  includeUnpublished?: boolean;
}): Promise<EnrichedCourse[]> {
  const includeUnpublished = options?.includeUnpublished ?? false;

  let allDomains: Domain[];
  let allCourses: Course[];
  let allChapters: Chapter[];
  let allLessons: Lesson[];
  let allQuestions: Question[];

  if (!useDb()) {
    const store = readDemoStore();
    allDomains = store.domains;
    allCourses = store.courses;
    allChapters = store.chapters;
    allLessons = store.lessons;
    allQuestions = store.questions;
  } else {
    const db = getDb();
    const [dRows, cRows, chRows, lRows, qRows] = await Promise.all([
      db.select().from(domainsTable).orderBy(asc(domainsTable.sortOrder)),
      db.select().from(coursesTable).orderBy(asc(coursesTable.sortOrder)),
      db.select().from(chaptersTable).orderBy(asc(chaptersTable.sortOrder)),
      db.select().from(lessonsTable).orderBy(asc(lessonsTable.sortOrder)),
      db.select().from(questionsTable).orderBy(asc(questionsTable.sortOrder)),
    ]);

    allDomains = dRows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
    allCourses = cRows.map((r) => ({
      ...r,
      level: (r.level === 'intermediate' ? 'intermediate' : 'beginner') as CourseLevel,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
    allChapters = chRows;
    allLessons = lRows.map((r) => ({
      ...r,
      simulatorType: r.simulatorType as SimulatorType,
      simulatorConfig: (r.simulatorConfig as Record<string, unknown> | null) ?? null,
      updatedAt: r.updatedAt.toISOString(),
    }));
    allQuestions = qRows.map((r) => ({
      ...r,
      type: r.type as QuestionType,
      options: (r.options as QuestionOption[] | null) ?? null,
      correctAnswer: r.correctAnswer as Question['correctAnswer'],
    }));
  }

  const domainMap = new Map(allDomains.map((d) => [d.id, d]));

  let filtered = allCourses.filter((c) => includeUnpublished || c.isPublished);

  if (options?.domainSlug) {
    const targetDomain = allDomains.find((d) => d.slug === options.domainSlug);
    if (targetDomain) {
      filtered = filtered.filter((c) => c.domainId === targetDomain.id);
    } else {
      filtered = [];
    }
  }

  if (options?.level) {
    filtered = filtered.filter((c) => c.level === options.level);
  }

  if (options?.query && options.query.trim()) {
    const q = options.query.trim().toLowerCase();
    filtered = filtered.filter((c) => {
      const domain = domainMap.get(c.domainId);
      return (
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        (domain?.title.toLowerCase().includes(q) ?? false)
      );
    });
  }

  return filtered
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((course) => {
      const courseChapters = allChapters.filter((ch) => ch.courseId === course.id);
      const chIds = new Set(courseChapters.map((ch) => ch.id));
      const courseLessons = allLessons.filter(
        (l) => chIds.has(l.chapterId) && (includeUnpublished || l.isPublished)
      );
      const lIds = new Set(courseLessons.map((l) => l.id));
      const courseQuestions = allQuestions.filter((q) => lIds.has(q.lessonId));

      return {
        ...course,
        domain: domainMap.get(course.domainId),
        chapterCount: courseChapters.length,
        lessonCount: courseLessons.length,
        questionCount: courseQuestions.length,
      };
    });
}

export async function getCourseBySlug(
  slug: string,
  includeUnpublished = false
): Promise<CourseWithCurriculum | null> {
  let course: Course | undefined;
  let domain: Domain | undefined;
  let courseChapters: Chapter[];
  let courseLessons: Lesson[];
  let courseQuestions: Question[];

  if (!useDb()) {
    const store = readDemoStore();
    course = store.courses.find(
      (c) => c.slug === slug && (includeUnpublished || c.isPublished)
    );
    if (!course) return null;
    domain = store.domains.find((d) => d.id === course!.domainId);
    courseChapters = store.chapters
      .filter((ch) => ch.courseId === course!.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const chIds = new Set(courseChapters.map((ch) => ch.id));
    courseLessons = store.lessons
      .filter((l) => chIds.has(l.chapterId) && (includeUnpublished || l.isPublished))
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const lIds = new Set(courseLessons.map((l) => l.id));
    courseQuestions = store.questions.filter((q) => lIds.has(q.lessonId));
  } else {
    const db = getDb();
    const [cRow] = await db
      .select()
      .from(coursesTable)
      .where(eq(coursesTable.slug, slug))
      .limit(1);

    if (!cRow || (!includeUnpublished && !cRow.isPublished)) return null;

    course = {
      ...cRow,
      level: (cRow.level === 'intermediate' ? 'intermediate' : 'beginner') as CourseLevel,
      createdAt: cRow.createdAt.toISOString(),
      updatedAt: cRow.updatedAt.toISOString(),
    };

    const [dRow] = await db
      .select()
      .from(domainsTable)
      .where(eq(domainsTable.id, cRow.domainId))
      .limit(1);
    if (dRow) {
      domain = { ...dRow, createdAt: dRow.createdAt.toISOString() };
    }

    courseChapters = await db
      .select()
      .from(chaptersTable)
      .where(eq(chaptersTable.courseId, cRow.id))
      .orderBy(asc(chaptersTable.sortOrder));

    const chIds = courseChapters.map((ch) => ch.id);
    if (chIds.length > 0) {
      const lRows = await db
        .select()
        .from(lessonsTable)
        .where(inArray(lessonsTable.chapterId, chIds))
        .orderBy(asc(lessonsTable.sortOrder));
      courseLessons = lRows
        .filter((l) => includeUnpublished || l.isPublished)
        .map((r) => ({
          ...r,
          simulatorType: r.simulatorType as SimulatorType,
          simulatorConfig: (r.simulatorConfig as Record<string, unknown> | null) ?? null,
          updatedAt: r.updatedAt.toISOString(),
        }));
    } else {
      courseLessons = [];
    }

    const lIds = courseLessons.map((l) => l.id);
    if (lIds.length > 0) {
      const qRows = await db
        .select()
        .from(questionsTable)
        .where(inArray(questionsTable.lessonId, lIds))
        .orderBy(asc(questionsTable.sortOrder));
      courseQuestions = qRows.map((r) => ({
        ...r,
        type: r.type as QuestionType,
        options: (r.options as QuestionOption[] | null) ?? null,
        correctAnswer: r.correctAnswer as Question['correctAnswer'],
      }));
    } else {
      courseQuestions = [];
    }
  }

  return {
    ...course,
    domain,
    chapters: courseChapters.map((ch) => ({
      ...ch,
      lessons: courseLessons
        .filter((l) => l.chapterId === ch.id)
        .map((l) => ({
          ...l,
          questionCount: courseQuestions.filter((q) => q.lessonId === l.id).length,
        })),
    })),
  };
}

export async function getCourseById(id: string): Promise<CourseWithCurriculum | null> {
  if (!useDb()) {
    const store = readDemoStore();
    const course = store.courses.find((c) => c.id === id);
    if (!course) return null;
    return getCourseBySlug(course.slug, true);
  }
  const db = getDb();
  const [row] = await db.select().from(coursesTable).where(eq(coursesTable.id, id)).limit(1);
  if (!row) return null;
  return getCourseBySlug(row.slug, true);
}

export async function getQuestionsByLessonId(lessonId: string): Promise<Question[]> {
  if (!useDb()) {
    const store = readDemoStore();
    return store.questions
      .filter((q) => q.lessonId === lessonId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(questionsTable)
    .where(eq(questionsTable.lessonId, lessonId))
    .orderBy(asc(questionsTable.sortOrder));

  return rows.map((r) => ({
    ...r,
    type: r.type as QuestionType,
    options: (r.options as QuestionOption[] | null) ?? null,
    correctAnswer: r.correctAnswer as Question['correctAnswer'],
  }));
}

export async function getLessonById(lessonId: string): Promise<Lesson | null> {
  if (!useDb()) {
    const store = readDemoStore();
    return store.lessons.find((l) => l.id === lessonId) ?? null;
  }
  const db = getDb();
  const [row] = await db
    .select()
    .from(lessonsTable)
    .where(eq(lessonsTable.id, lessonId))
    .limit(1);
  if (!row) return null;
  return {
    ...row,
    simulatorType: row.simulatorType as SimulatorType,
    simulatorConfig: (row.simulatorConfig as Record<string, unknown> | null) ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getLessonDetail(courseSlug: string, lessonSlug: string) {
  const course = await getCourseBySlug(courseSlug, false);
  if (!course) return null;

  const flatLessons: Array<{ chapter: Chapter; lesson: Lesson }> = [];
  for (const ch of course.chapters) {
    for (const l of ch.lessons) {
      flatLessons.push({ chapter: ch, lesson: l });
    }
  }

  const idx = flatLessons.findIndex((item) => item.lesson.slug === lessonSlug);
  if (idx === -1) return null;

  const current = flatLessons[idx];
  const questions = await getQuestionsByLessonId(current.lesson.id);

  return {
    course,
    chapter: current.chapter,
    lesson: current.lesson,
    questions,
    prevLesson: idx > 0 ? flatLessons[idx - 1].lesson : null,
    nextLesson: idx < flatLessons.length - 1 ? flatLessons[idx + 1].lesson : null,
  };
}

// ============================================================================
// LEARNER STATE: Progress, Bookmarks, Quiz History, Mistake Bank
// ============================================================================

export async function getUserAllProgress(userId: string): Promise<LessonProgress[]> {
  if (!useDb()) {
    const store = readDemoStore();
    return store.lessonProgress.filter((p) => p.userId === userId);
  }
  const db = getDb();
  const rows = await db
    .select()
    .from(lessonProgressTable)
    .where(eq(lessonProgressTable.userId, userId));

  return rows.map((r) => ({
    userId: r.userId,
    lessonId: r.lessonId,
    completed: r.completed,
    completedAt: r.completedAt ? r.completedAt.toISOString() : null,
    lastVisitedAt: r.lastVisitedAt.toISOString(),
  }));
}

export async function toggleLessonComplete(
  userId: string,
  lessonId: string,
  completed: boolean
): Promise<LessonProgress> {
  const now = new Date();
  if (!useDb()) {
    const store = readDemoStore();
    const existing = store.lessonProgress.find(
      (p) => p.userId === userId && p.lessonId === lessonId
    );
    if (existing) {
      existing.completed = completed;
      existing.completedAt = completed ? now.toISOString() : null;
      existing.lastVisitedAt = now.toISOString();
      persistDemoStore(store);
      return existing;
    }
    const created: LessonProgress = {
      userId,
      lessonId,
      completed,
      completedAt: completed ? now.toISOString() : null,
      lastVisitedAt: now.toISOString(),
    };
    store.lessonProgress.push(created);
    persistDemoStore(store);
    return created;
  }

  const db = getDb();
  await db
    .insert(lessonProgressTable)
    .values({
      userId,
      lessonId,
      completed,
      completedAt: completed ? now : null,
      lastVisitedAt: now,
    })
    .onConflictDoUpdate({
      target: [lessonProgressTable.userId, lessonProgressTable.lessonId],
      set: {
        completed,
        completedAt: completed ? now : null,
        lastVisitedAt: now,
      },
    });

  return {
    userId,
    lessonId,
    completed,
    completedAt: completed ? now.toISOString() : null,
    lastVisitedAt: now.toISOString(),
  };
}

export async function getUserBookmarks(userId: string): Promise<Bookmark[]> {
  if (!useDb()) {
    const store = readDemoStore();
    return store.bookmarks
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const db = getDb();
  const rows = await db
    .select()
    .from(bookmarksTable)
    .where(eq(bookmarksTable.userId, userId))
    .orderBy(desc(bookmarksTable.createdAt));

  return rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    courseId: r.courseId,
    lessonId: r.lessonId,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function toggleBookmark(
  userId: string,
  target: { courseId?: string | null; lessonId?: string | null }
): Promise<{ bookmarked: boolean }> {
  const courseId = target.courseId ?? null;
  const lessonId = target.lessonId ?? null;

  if (!useDb()) {
    const store = readDemoStore();
    const idx = store.bookmarks.findIndex(
      (b) =>
        b.userId === userId &&
        b.courseId === courseId &&
        b.lessonId === lessonId
    );
    if (idx >= 0) {
      store.bookmarks.splice(idx, 1);
      persistDemoStore(store);
      return { bookmarked: false };
    }
    store.bookmarks.push({
      id: crypto.randomUUID(),
      userId,
      courseId,
      lessonId,
      createdAt: new Date().toISOString(),
    });
    persistDemoStore(store);
    return { bookmarked: true };
  }

  const db = getDb();
  const existing = await db
    .select()
    .from(bookmarksTable)
    .where(eq(bookmarksTable.userId, userId));

  const match = existing.find(
    (b) => b.courseId === courseId && b.lessonId === lessonId
  );
  if (match) {
    await db.delete(bookmarksTable).where(eq(bookmarksTable.id, match.id));
    return { bookmarked: false };
  }

  await db.insert(bookmarksTable).values({
    userId,
    courseId,
    lessonId,
  });
  return { bookmarked: true };
}

export async function saveQuizAttempt(params: {
  userId: string;
  lessonId: string;
  score: number;
  correctCount: number;
  totalCount: number;
  answers: Array<{
    questionId: string;
    userAnswer: string | string[] | boolean | number | null;
    isCorrect: boolean;
  }>;
}): Promise<QuizAttempt> {
  const now = new Date();
  const attemptId = crypto.randomUUID();

  if (!useDb()) {
    const store = readDemoStore();
    const attempt: QuizAttempt = {
      id: attemptId,
      userId: params.userId,
      lessonId: params.lessonId,
      score: params.score,
      correctCount: params.correctCount,
      totalCount: params.totalCount,
      createdAt: now.toISOString(),
    };
    store.quizAttempts.push(attempt);

    const savedAnswers = params.answers.map((a) => ({
      id: crypto.randomUUID(),
      attemptId,
      questionId: a.questionId,
      userAnswer: a.userAnswer,
      isCorrect: a.isCorrect,
    }));
    store.quizAttemptAnswers.push(...savedAnswers);

    // Update Mistake Bank for every incorrect answer
    for (const a of params.answers) {
      if (!a.isCorrect) {
        const existingMistake = store.mistakeBank.find(
          (m) => m.userId === params.userId && m.questionId === a.questionId
        );
        if (existingMistake) {
          existingMistake.wrongCount += 1;
          existingMistake.lastWrongAt = now.toISOString();
          existingMistake.isMastered = false;
          existingMistake.masteredAt = null;
        } else {
          store.mistakeBank.push({
            id: crypto.randomUUID(),
            userId: params.userId,
            questionId: a.questionId,
            lessonId: params.lessonId,
            wrongCount: 1,
            lastWrongAt: now.toISOString(),
            isMastered: false,
            masteredAt: null,
          });
        }
      }
    }

    persistDemoStore(store);
    return { ...attempt, answers: savedAnswers };
  }

  const db = getDb();
  const [inserted] = await db
    .insert(quizAttemptsTable)
    .values({
      userId: params.userId,
      lessonId: params.lessonId,
      score: params.score,
      correctCount: params.correctCount,
      totalCount: params.totalCount,
    })
    .returning();

  const savedAnswers =
    params.answers.length > 0
      ? await db
          .insert(quizAttemptAnswersTable)
          .values(
            params.answers.map((a) => ({
              attemptId: inserted.id,
              questionId: a.questionId,
              userAnswer: a.userAnswer,
              isCorrect: a.isCorrect,
            }))
          )
          .returning()
      : [];

  for (const a of params.answers) {
    if (!a.isCorrect) {
      const [existing] = await db
        .select()
        .from(mistakeBankTable)
        .where(
          and(
            eq(mistakeBankTable.userId, params.userId),
            eq(mistakeBankTable.questionId, a.questionId)
          )
        )
        .limit(1);

      if (existing) {
        await db
          .update(mistakeBankTable)
          .set({
            wrongCount: existing.wrongCount + 1,
            lastWrongAt: now,
            isMastered: false,
            masteredAt: null,
          })
          .where(eq(mistakeBankTable.id, existing.id));
      } else {
        await db.insert(mistakeBankTable).values({
          userId: params.userId,
          questionId: a.questionId,
          lessonId: params.lessonId,
          wrongCount: 1,
          lastWrongAt: now,
          isMastered: false,
        });
      }
    }
  }

  return {
    id: inserted.id,
    userId: inserted.userId,
    lessonId: inserted.lessonId,
    score: inserted.score,
    correctCount: inserted.correctCount,
    totalCount: inserted.totalCount,
    createdAt: inserted.createdAt.toISOString(),
    answers: savedAnswers.map((r) => ({
      id: r.id,
      attemptId: r.attemptId,
      questionId: r.questionId,
      userAnswer: r.userAnswer as string | string[] | boolean | number | null,
      isCorrect: r.isCorrect,
    })),
  };
}

export async function getQuizAttemptsForLesson(
  userId: string,
  lessonId: string
): Promise<QuizAttempt[]> {
  if (!useDb()) {
    const store = readDemoStore();
    return store.quizAttempts
      .filter((a) => a.userId === userId && a.lessonId === lessonId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((a) => ({
        ...a,
        answers: store.quizAttemptAnswers.filter((ans) => ans.attemptId === a.id),
      }));
  }

  const db = getDb();
  const attempts = await db
    .select()
    .from(quizAttemptsTable)
    .where(
      and(
        eq(quizAttemptsTable.userId, userId),
        eq(quizAttemptsTable.lessonId, lessonId)
      )
    )
    .orderBy(desc(quizAttemptsTable.createdAt));

  if (attempts.length === 0) return [];
  const attemptIds = attempts.map((a) => a.id);
  const allAns = await db
    .select()
    .from(quizAttemptAnswersTable)
    .where(inArray(quizAttemptAnswersTable.attemptId, attemptIds));

  return attempts.map((a) => ({
    id: a.id,
    userId: a.userId,
    lessonId: a.lessonId,
    score: a.score,
    correctCount: a.correctCount,
    totalCount: a.totalCount,
    createdAt: a.createdAt.toISOString(),
    answers: allAns
      .filter((ans) => ans.attemptId === a.id)
      .map((ans) => ({
        id: ans.id,
        attemptId: ans.attemptId,
        questionId: ans.questionId,
        userAnswer: ans.userAnswer as string | string[] | boolean | number | null,
        isCorrect: ans.isCorrect,
      })),
  }));
}

export async function getUserQuizHistory(userId: string): Promise<EnrichedQuizAttempt[]> {
  const allCourses = await getCourses({ includeUnpublished: true });
  const courseMap = new Map(allCourses.map((c) => [c.id, c]));

  let attempts: QuizAttempt[];
  let allLessons: Lesson[];
  let allChapters: Chapter[];

  if (!useDb()) {
    const store = readDemoStore();
    attempts = store.quizAttempts
      .filter((a) => a.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    allLessons = store.lessons;
    allChapters = store.chapters;
  } else {
    const db = getDb();
    const [aRows, lRows, chRows] = await Promise.all([
      db
        .select()
        .from(quizAttemptsTable)
        .where(eq(quizAttemptsTable.userId, userId))
        .orderBy(desc(quizAttemptsTable.createdAt)),
      db.select().from(lessonsTable),
      db.select().from(chaptersTable),
    ]);
    attempts = aRows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
    allLessons = lRows.map((r) => ({
      ...r,
      simulatorType: r.simulatorType as SimulatorType,
      simulatorConfig: (r.simulatorConfig as Record<string, unknown> | null) ?? null,
      updatedAt: r.updatedAt.toISOString(),
    }));
    allChapters = chRows;
  }

  const lessonMap = new Map(allLessons.map((l) => [l.id, l]));
  const chapterMap = new Map(allChapters.map((ch) => [ch.id, ch]));

  return attempts
    .map((a) => {
      const lesson = lessonMap.get(a.lessonId);
      const chapter = lesson ? chapterMap.get(lesson.chapterId) : undefined;
      const course = chapter ? courseMap.get(chapter.courseId) : undefined;
      if (!lesson || !course) return null;
      return {
        ...a,
        lessonTitle: lesson.title,
        lessonSlug: lesson.slug,
        courseTitle: course.title,
        courseSlug: course.slug,
        domainTitle: course.domain?.title ?? '商管金融',
      };
    })
    .filter((item): item is EnrichedQuizAttempt => item !== null);
}

export async function getUserMistakes(userId: string): Promise<EnrichedMistake[]> {
  const allCourses = await getCourses({ includeUnpublished: true });
  const courseMap = new Map(allCourses.map((c) => [c.id, c]));

  let mistakes: Array<{
    id: string;
    userId: string;
    questionId: string;
    lessonId: string;
    wrongCount: number;
    lastWrongAt: string;
    isMastered: boolean;
    masteredAt: string | null;
  }>;
  let allQuestions: Question[];
  let allLessons: Lesson[];
  let allChapters: Chapter[];

  if (!useDb()) {
    const store = readDemoStore();
    mistakes = store.mistakeBank
      .filter((m) => m.userId === userId)
      .sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt));
    allQuestions = store.questions;
    allLessons = store.lessons;
    allChapters = store.chapters;
  } else {
    const db = getDb();
    const [mRows, qRows, lRows, chRows] = await Promise.all([
      db
        .select()
        .from(mistakeBankTable)
        .where(eq(mistakeBankTable.userId, userId))
        .orderBy(desc(mistakeBankTable.lastWrongAt)),
      db.select().from(questionsTable),
      db.select().from(lessonsTable),
      db.select().from(chaptersTable),
    ]);
    mistakes = mRows.map((r) => ({
      ...r,
      lastWrongAt: r.lastWrongAt.toISOString(),
      masteredAt: r.masteredAt ? r.masteredAt.toISOString() : null,
    }));
    allQuestions = qRows.map((r) => ({
      ...r,
      type: r.type as QuestionType,
      options: (r.options as QuestionOption[] | null) ?? null,
      correctAnswer: r.correctAnswer as Question['correctAnswer'],
    }));
    allLessons = lRows.map((r) => ({
      ...r,
      simulatorType: r.simulatorType as SimulatorType,
      simulatorConfig: (r.simulatorConfig as Record<string, unknown> | null) ?? null,
      updatedAt: r.updatedAt.toISOString(),
    }));
    allChapters = chRows;
  }

  const questionMap = new Map(allQuestions.map((q) => [q.id, q]));
  const lessonMap = new Map(allLessons.map((l) => [l.id, l]));
  const chapterMap = new Map(allChapters.map((ch) => [ch.id, ch]));

  return mistakes
    .map((m) => {
      const question = questionMap.get(m.questionId);
      const lesson = lessonMap.get(m.lessonId);
      const chapter = lesson ? chapterMap.get(lesson.chapterId) : undefined;
      const course = chapter ? courseMap.get(chapter.courseId) : undefined;
      if (!question || !lesson || !course) return null;
      return {
        ...m,
        question,
        lessonTitle: lesson.title,
        lessonSlug: lesson.slug,
        courseId: course.id,
        courseTitle: course.title,
        courseSlug: course.slug,
        domainId: course.domainId,
        domainTitle: course.domain?.title ?? '商管金融',
      };
    })
    .filter((item): item is EnrichedMistake => item !== null);
}

export async function updateMistakeStatus(
  userId: string,
  questionId: string,
  isCorrect: boolean
): Promise<void> {
  const now = new Date();
  if (!useDb()) {
    const store = readDemoStore();
    const target = store.mistakeBank.find(
      (m) => m.userId === userId && m.questionId === questionId
    );
    if (!target) return;
    if (isCorrect) {
      target.isMastered = true;
      target.masteredAt = now.toISOString();
    } else {
      target.wrongCount += 1;
      target.lastWrongAt = now.toISOString();
      target.isMastered = false;
      target.masteredAt = null;
    }
    persistDemoStore(store);
    return;
  }

  const db = getDb();
  const [existing] = await db
    .select()
    .from(mistakeBankTable)
    .where(
      and(
        eq(mistakeBankTable.userId, userId),
        eq(mistakeBankTable.questionId, questionId)
      )
    )
    .limit(1);
  if (!existing) return;

  if (isCorrect) {
    await db
      .update(mistakeBankTable)
      .set({ isMastered: true, masteredAt: now })
      .where(eq(mistakeBankTable.id, existing.id));
  } else {
    await db
      .update(mistakeBankTable)
      .set({
        wrongCount: existing.wrongCount + 1,
        lastWrongAt: now,
        isMastered: false,
        masteredAt: null,
      })
      .where(eq(mistakeBankTable.id, existing.id));
  }
}

// ============================================================================
// ADMIN CRUD: Domains, Courses, Chapters, Lessons, Questions
// ============================================================================

export async function upsertDomain(input: {
  id?: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  accentColor: string;
  sortOrder: number;
  isPublished: boolean;
}): Promise<Domain> {
  if (!useDb()) {
    const store = readDemoStore();
    if (input.id) {
      const existing = store.domains.find((d) => d.id === input.id);
      if (existing) {
        Object.assign(existing, input);
        persistDemoStore(store);
        return existing;
      }
    }
    const created: Domain = {
      id: input.id || crypto.randomUUID(),
      slug: input.slug,
      title: input.title,
      description: input.description,
      icon: input.icon,
      accentColor: input.accentColor,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
      createdAt: new Date().toISOString(),
    };
    store.domains.push(created);
    persistDemoStore(store);
    return created;
  }

  const db = getDb();
  if (input.id) {
    const [updated] = await db
      .update(domainsTable)
      .set({
        slug: input.slug,
        title: input.title,
        description: input.description,
        icon: input.icon,
        accentColor: input.accentColor,
        sortOrder: input.sortOrder,
        isPublished: input.isPublished,
      })
      .where(eq(domainsTable.id, input.id))
      .returning();
    return { ...updated, createdAt: updated.createdAt.toISOString() };
  }

  const [created] = await db
    .insert(domainsTable)
    .values({
      slug: input.slug,
      title: input.title,
      description: input.description,
      icon: input.icon,
      accentColor: input.accentColor,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    })
    .returning();
  return { ...created, createdAt: created.createdAt.toISOString() };
}

export async function deleteDomain(id: string): Promise<void> {
  if (!useDb()) {
    const store = readDemoStore();
    const courseIds = new Set(
      store.courses.filter((c) => c.domainId === id).map((c) => c.id)
    );
    const chapterIds = new Set(
      store.chapters.filter((ch) => courseIds.has(ch.courseId)).map((ch) => ch.id)
    );
    const lessonIds = new Set(
      store.lessons.filter((l) => chapterIds.has(l.chapterId)).map((l) => l.id)
    );
    store.domains = store.domains.filter((d) => d.id !== id);
    store.courses = store.courses.filter((c) => !courseIds.has(c.id));
    store.chapters = store.chapters.filter((ch) => !chapterIds.has(ch.id));
    store.lessons = store.lessons.filter((l) => !lessonIds.has(l.id));
    store.questions = store.questions.filter((q) => !lessonIds.has(q.lessonId));
    persistDemoStore(store);
    return;
  }
  const db = getDb();
  await db.delete(domainsTable).where(eq(domainsTable.id, id));
}

export async function upsertCourse(input: {
  id?: string;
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
}): Promise<Course> {
  const now = new Date();
  if (!useDb()) {
    const store = readDemoStore();
    if (input.id) {
      const existing = store.courses.find((c) => c.id === input.id);
      if (existing) {
        Object.assign(existing, input, { updatedAt: now.toISOString() });
        persistDemoStore(store);
        return existing;
      }
    }
    const created: Course = {
      id: input.id || crypto.randomUUID(),
      domainId: input.domainId,
      slug: input.slug,
      title: input.title,
      subtitle: input.subtitle,
      description: input.description,
      level: input.level,
      coverImageUrl: input.coverImageUrl,
      estimatedMinutes: input.estimatedMinutes,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    store.courses.push(created);
    persistDemoStore(store);
    return created;
  }

  const db = getDb();
  if (input.id) {
    const [updated] = await db
      .update(coursesTable)
      .set({
        domainId: input.domainId,
        slug: input.slug,
        title: input.title,
        subtitle: input.subtitle,
        description: input.description,
        level: input.level,
        coverImageUrl: input.coverImageUrl,
        estimatedMinutes: input.estimatedMinutes,
        sortOrder: input.sortOrder,
        isPublished: input.isPublished,
        updatedAt: now,
      })
      .where(eq(coursesTable.id, input.id))
      .returning();
    return {
      ...updated,
      level: updated.level as CourseLevel,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  const [created] = await db
    .insert(coursesTable)
    .values({
      domainId: input.domainId,
      slug: input.slug,
      title: input.title,
      subtitle: input.subtitle,
      description: input.description,
      level: input.level,
      coverImageUrl: input.coverImageUrl,
      estimatedMinutes: input.estimatedMinutes,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    })
    .returning();
  return {
    ...created,
    level: created.level as CourseLevel,
    createdAt: created.createdAt.toISOString(),
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function deleteCourse(id: string): Promise<void> {
  if (!useDb()) {
    const store = readDemoStore();
    const chapterIds = new Set(
      store.chapters.filter((ch) => ch.courseId === id).map((ch) => ch.id)
    );
    const lessonIds = new Set(
      store.lessons.filter((l) => chapterIds.has(l.chapterId)).map((l) => l.id)
    );
    store.courses = store.courses.filter((c) => c.id !== id);
    store.chapters = store.chapters.filter((ch) => !chapterIds.has(ch.id));
    store.lessons = store.lessons.filter((l) => !lessonIds.has(l.id));
    store.questions = store.questions.filter((q) => !lessonIds.has(q.lessonId));
    persistDemoStore(store);
    return;
  }
  const db = getDb();
  await db.delete(coursesTable).where(eq(coursesTable.id, id));
}

export async function upsertChapter(input: {
  id?: string;
  courseId: string;
  title: string;
  description: string;
  sortOrder: number;
}): Promise<Chapter> {
  if (!useDb()) {
    const store = readDemoStore();
    if (input.id) {
      const existing = store.chapters.find((ch) => ch.id === input.id);
      if (existing) {
        Object.assign(existing, input);
        persistDemoStore(store);
        return existing;
      }
    }
    const created: Chapter = {
      id: input.id || crypto.randomUUID(),
      courseId: input.courseId,
      title: input.title,
      description: input.description,
      sortOrder: input.sortOrder,
    };
    store.chapters.push(created);
    persistDemoStore(store);
    return created;
  }

  const db = getDb();
  if (input.id) {
    const [updated] = await db
      .update(chaptersTable)
      .set({
        title: input.title,
        description: input.description,
        sortOrder: input.sortOrder,
      })
      .where(eq(chaptersTable.id, input.id))
      .returning();
    return updated;
  }

  const [created] = await db
    .insert(chaptersTable)
    .values({
      courseId: input.courseId,
      title: input.title,
      description: input.description,
      sortOrder: input.sortOrder,
    })
    .returning();
  return created;
}

export async function deleteChapter(id: string): Promise<void> {
  if (!useDb()) {
    const store = readDemoStore();
    const lessonIds = new Set(
      store.lessons.filter((l) => l.chapterId === id).map((l) => l.id)
    );
    store.chapters = store.chapters.filter((ch) => ch.id !== id);
    store.lessons = store.lessons.filter((l) => !lessonIds.has(l.id));
    store.questions = store.questions.filter((q) => !lessonIds.has(q.lessonId));
    persistDemoStore(store);
    return;
  }
  const db = getDb();
  await db.delete(chaptersTable).where(eq(chaptersTable.id, id));
}

export async function upsertLesson(input: {
  id?: string;
  chapterId: string;
  slug: string;
  title: string;
  contentMd: string;
  simulatorType: SimulatorType;
  simulatorConfig: Record<string, unknown> | null;
  estimatedMinutes: number;
  sortOrder: number;
  isPublished: boolean;
}): Promise<Lesson> {
  const now = new Date();
  if (!useDb()) {
    const store = readDemoStore();
    if (input.id) {
      const existing = store.lessons.find((l) => l.id === input.id);
      if (existing) {
        Object.assign(existing, input, { updatedAt: now.toISOString() });
        persistDemoStore(store);
        return existing;
      }
    }
    const created: Lesson = {
      id: input.id || crypto.randomUUID(),
      chapterId: input.chapterId,
      slug: input.slug,
      title: input.title,
      contentMd: input.contentMd,
      simulatorType: input.simulatorType,
      simulatorConfig: input.simulatorConfig,
      estimatedMinutes: input.estimatedMinutes,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
      updatedAt: now.toISOString(),
    };
    store.lessons.push(created);
    persistDemoStore(store);
    return created;
  }

  const db = getDb();
  if (input.id) {
    const [updated] = await db
      .update(lessonsTable)
      .set({
        chapterId: input.chapterId,
        slug: input.slug,
        title: input.title,
        contentMd: input.contentMd,
        simulatorType: input.simulatorType,
        simulatorConfig: input.simulatorConfig,
        estimatedMinutes: input.estimatedMinutes,
        sortOrder: input.sortOrder,
        isPublished: input.isPublished,
        updatedAt: now,
      })
      .where(eq(lessonsTable.id, input.id))
      .returning();
    return {
      ...updated,
      simulatorType: updated.simulatorType as SimulatorType,
      simulatorConfig: (updated.simulatorConfig as Record<string, unknown> | null) ?? null,
      updatedAt: updated.updatedAt.toISOString(),
    };
  }

  const [created] = await db
    .insert(lessonsTable)
    .values({
      chapterId: input.chapterId,
      slug: input.slug,
      title: input.title,
      contentMd: input.contentMd,
      simulatorType: input.simulatorType,
      simulatorConfig: input.simulatorConfig,
      estimatedMinutes: input.estimatedMinutes,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    })
    .returning();
  return {
    ...created,
    simulatorType: created.simulatorType as SimulatorType,
    simulatorConfig: (created.simulatorConfig as Record<string, unknown> | null) ?? null,
    updatedAt: created.updatedAt.toISOString(),
  };
}

export async function deleteLesson(id: string): Promise<void> {
  if (!useDb()) {
    const store = readDemoStore();
    store.lessons = store.lessons.filter((l) => l.id !== id);
    store.questions = store.questions.filter((q) => q.lessonId !== id);
    persistDemoStore(store);
    return;
  }
  const db = getDb();
  await db.delete(lessonsTable).where(eq(lessonsTable.id, id));
}

export async function upsertQuestion(input: {
  id?: string;
  lessonId: string;
  type: QuestionType;
  promptMd: string;
  options: QuestionOption[] | null;
  correctAnswer: Question['correctAnswer'];
  numericTolerance: number | null;
  numericUnit: string | null;
  explanationMd: string;
  sortOrder: number;
}): Promise<Question> {
  if (!useDb()) {
    const store = readDemoStore();
    if (input.id) {
      const existing = store.questions.find((q) => q.id === input.id);
      if (existing) {
        Object.assign(existing, input);
        persistDemoStore(store);
        return existing;
      }
    }
    const created: Question = {
      id: input.id || crypto.randomUUID(),
      lessonId: input.lessonId,
      type: input.type,
      promptMd: input.promptMd,
      options: input.options,
      correctAnswer: input.correctAnswer,
      numericTolerance: input.numericTolerance,
      numericUnit: input.numericUnit,
      explanationMd: input.explanationMd,
      sortOrder: input.sortOrder,
    };
    store.questions.push(created);
    persistDemoStore(store);
    return created;
  }

  const db = getDb();
  if (input.id) {
    const [updated] = await db
      .update(questionsTable)
      .set({
        type: input.type,
        promptMd: input.promptMd,
        options: input.options,
        correctAnswer: input.correctAnswer,
        numericTolerance: input.numericTolerance,
        numericUnit: input.numericUnit,
        explanationMd: input.explanationMd,
        sortOrder: input.sortOrder,
      })
      .where(eq(questionsTable.id, input.id))
      .returning();
    return {
      ...updated,
      type: updated.type as QuestionType,
      options: (updated.options as QuestionOption[] | null) ?? null,
      correctAnswer: updated.correctAnswer as Question['correctAnswer'],
    };
  }

  const [created] = await db
    .insert(questionsTable)
    .values({
      lessonId: input.lessonId,
      type: input.type,
      promptMd: input.promptMd,
      options: input.options,
      correctAnswer: input.correctAnswer,
      numericTolerance: input.numericTolerance,
      numericUnit: input.numericUnit,
      explanationMd: input.explanationMd,
      sortOrder: input.sortOrder,
    })
    .returning();
  return {
    ...created,
    type: created.type as QuestionType,
    options: (created.options as QuestionOption[] | null) ?? null,
    correctAnswer: created.correctAnswer as Question['correctAnswer'],
  };
}

export async function deleteQuestion(id: string): Promise<void> {
  if (!useDb()) {
    const store = readDemoStore();
    store.questions = store.questions.filter((q) => q.id !== id);
    persistDemoStore(store);
    return;
  }
  const db = getDb();
  await db.delete(questionsTable).where(eq(questionsTable.id, id));
}

export async function getAdminOverview() {
  const [domainsList, coursesList] = await Promise.all([
    getDomains(true),
    getCourses({ includeUnpublished: true }),
  ]);
  const totalLessons = coursesList.reduce((acc, c) => acc + c.lessonCount, 0);
  const totalQuestions = coursesList.reduce((acc, c) => acc + c.questionCount, 0);

  return {
    domains: domainsList,
    courses: coursesList,
    stats: {
      domainCount: domainsList.length,
      courseCount: coursesList.length,
      publishedCourseCount: coursesList.filter((c) => c.isPublished).length,
      lessonCount: totalLessons,
      questionCount: totalQuestions,
    },
  };
}
