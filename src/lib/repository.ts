import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from './supabase/server';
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

function useSupabase(): boolean {
  return isSupabaseConfigured();
}

async function getSb() {
  const sb = await createSupabaseServerClient();
  if (!sb) throw new Error('Supabase client is not configured');
  return sb;
}

// ============================================================================
// ROW MAPPERS (snake_case DB rows -> camelCase app models)
// ============================================================================

function mapDomain(r: Record<string, unknown>): Domain {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    description: String(r.description ?? ''),
    icon: String(r.icon ?? 'Briefcase'),
    accentColor: String(r.accent_color ?? 'indigo'),
    sortOrder: Number(r.sort_order ?? 0),
    isPublished: Boolean(r.is_published),
    createdAt: String(r.created_at),
  };
}

function mapCourse(r: Record<string, unknown>): Course {
  return {
    id: String(r.id),
    domainId: String(r.domain_id),
    slug: String(r.slug),
    title: String(r.title),
    subtitle: String(r.subtitle ?? ''),
    description: String(r.description ?? ''),
    level: (r.level === 'intermediate' ? 'intermediate' : 'beginner') as CourseLevel,
    coverImageUrl: (r.cover_image_url as string | null) ?? null,
    estimatedMinutes: Number(r.estimated_minutes ?? 30),
    sortOrder: Number(r.sort_order ?? 0),
    isPublished: Boolean(r.is_published),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapChapter(r: Record<string, unknown>): Chapter {
  return {
    id: String(r.id),
    courseId: String(r.course_id),
    title: String(r.title),
    description: String(r.description ?? ''),
    sortOrder: Number(r.sort_order ?? 0),
  };
}

function mapLesson(r: Record<string, unknown>): Lesson {
  return {
    id: String(r.id),
    chapterId: String(r.chapter_id),
    slug: String(r.slug),
    title: String(r.title),
    contentMd: String(r.content_md ?? ''),
    simulatorType: (r.simulator_type as SimulatorType) ?? 'none',
    simulatorConfig: (r.simulator_config as Record<string, unknown> | null) ?? null,
    estimatedMinutes: Number(r.estimated_minutes ?? 10),
    sortOrder: Number(r.sort_order ?? 0),
    isPublished: Boolean(r.is_published),
    updatedAt: String(r.updated_at),
  };
}

function mapQuestion(r: Record<string, unknown>): Question {
  return {
    id: String(r.id),
    lessonId: String(r.lesson_id),
    type: r.type as QuestionType,
    promptMd: String(r.prompt_md ?? ''),
    options: (r.options as QuestionOption[] | null) ?? null,
    correctAnswer: r.correct_answer as Question['correctAnswer'],
    numericTolerance:
      r.numeric_tolerance !== null && r.numeric_tolerance !== undefined
        ? Number(r.numeric_tolerance)
        : null,
    numericUnit: (r.numeric_unit as string | null) ?? null,
    explanationMd: String(r.explanation_md ?? ''),
    sortOrder: Number(r.sort_order ?? 0),
  };
}

// ============================================================================
// READ: Domains, Courses, Chapters, Lessons, Questions
// ============================================================================

export async function getDomains(includeUnpublished = false): Promise<Domain[]> {
  if (!useSupabase()) {
    const store = readDemoStore();
    return store.domains
      .filter((d) => includeUnpublished || d.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  const sb = await getSb();
  let q = sb.from('domains').select('*').order('sort_order', { ascending: true });
  if (!includeUnpublished) {
    q = q.eq('is_published', true);
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => mapDomain(r as Record<string, unknown>));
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

  if (!useSupabase()) {
    const store = readDemoStore();
    allDomains = store.domains;
    allCourses = store.courses;
    allChapters = store.chapters;
    allLessons = store.lessons;
    allQuestions = store.questions;
  } else {
    const sb = await getSb();
    const [dRes, cRes, chRes, lRes, qRes] = await Promise.all([
      sb.from('domains').select('*').order('sort_order', { ascending: true }),
      sb.from('courses').select('*').order('sort_order', { ascending: true }),
      sb.from('chapters').select('*').order('sort_order', { ascending: true }),
      sb.from('lessons').select('*').order('sort_order', { ascending: true }),
      sb.from('questions').select('*').order('sort_order', { ascending: true }),
    ]);

    allDomains = (dRes.data ?? []).map((r) => mapDomain(r as Record<string, unknown>));
    allCourses = (cRes.data ?? []).map((r) => mapCourse(r as Record<string, unknown>));
    allChapters = (chRes.data ?? []).map((r) => mapChapter(r as Record<string, unknown>));
    allLessons = (lRes.data ?? []).map((r) => mapLesson(r as Record<string, unknown>));
    allQuestions = (qRes.data ?? []).map((r) => mapQuestion(r as Record<string, unknown>));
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

  if (!useSupabase()) {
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
    const sb = await getSb();
    const { data: cRow } = await sb
      .from('courses')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (!cRow) return null;
    course = mapCourse(cRow as Record<string, unknown>);
    if (!includeUnpublished && !course.isPublished) return null;

    const [{ data: dRow }, { data: chRows }] = await Promise.all([
      sb.from('domains').select('*').eq('id', course.domainId).maybeSingle(),
      sb
        .from('chapters')
        .select('*')
        .eq('course_id', course.id)
        .order('sort_order', { ascending: true }),
    ]);

    if (dRow) domain = mapDomain(dRow as Record<string, unknown>);
    courseChapters = (chRows ?? []).map((r) => mapChapter(r as Record<string, unknown>));

    const chIds = courseChapters.map((ch) => ch.id);
    if (chIds.length > 0) {
      const { data: lRows } = await sb
        .from('lessons')
        .select('*')
        .in('chapter_id', chIds)
        .order('sort_order', { ascending: true });
      courseLessons = (lRows ?? [])
        .map((r) => mapLesson(r as Record<string, unknown>))
        .filter((l) => includeUnpublished || l.isPublished);
    } else {
      courseLessons = [];
    }

    const lIds = courseLessons.map((l) => l.id);
    if (lIds.length > 0) {
      const { data: qRows } = await sb
        .from('questions')
        .select('*')
        .in('lesson_id', lIds)
        .order('sort_order', { ascending: true });
      courseQuestions = (qRows ?? []).map((r) => mapQuestion(r as Record<string, unknown>));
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
  if (!useSupabase()) {
    const store = readDemoStore();
    const course = store.courses.find((c) => c.id === id);
    if (!course) return null;
    return getCourseBySlug(course.slug, true);
  }
  const sb = await getSb();
  const { data } = await sb
    .from('courses')
    .select('slug')
    .eq('id', id)
    .maybeSingle();
  if (!data?.slug) return null;
  return getCourseBySlug(String(data.slug), true);
}

export async function getQuestionsByLessonId(lessonId: string): Promise<Question[]> {
  if (!useSupabase()) {
    const store = readDemoStore();
    return store.questions
      .filter((q) => q.lessonId === lessonId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  const sb = await getSb();
  const { data } = await sb
    .from('questions')
    .select('*')
    .eq('lesson_id', lessonId)
    .order('sort_order', { ascending: true });

  return (data ?? []).map((r) => mapQuestion(r as Record<string, unknown>));
}

export async function getLessonById(lessonId: string): Promise<Lesson | null> {
  if (!useSupabase()) {
    const store = readDemoStore();
    return store.lessons.find((l) => l.id === lessonId) ?? null;
  }
  const sb = await getSb();
  const { data } = await sb
    .from('lessons')
    .select('*')
    .eq('id', lessonId)
    .maybeSingle();
  return data ? mapLesson(data as Record<string, unknown>) : null;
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
  if (!useSupabase()) {
    const store = readDemoStore();
    return store.lessonProgress.filter((p) => p.userId === userId);
  }
  const sb = await getSb();
  const { data } = await sb
    .from('lesson_progress')
    .select('*')
    .eq('user_id', userId);

  return (data ?? []).map((r) => ({
    userId: String(r.user_id),
    lessonId: String(r.lesson_id),
    completed: Boolean(r.completed),
    completedAt: r.completed_at ? String(r.completed_at) : null,
    lastVisitedAt: String(r.last_visited_at),
  }));
}

export async function toggleLessonComplete(
  userId: string,
  lessonId: string,
  completed: boolean
): Promise<LessonProgress> {
  const nowIso = new Date().toISOString();
  if (!useSupabase()) {
    const store = readDemoStore();
    const existing = store.lessonProgress.find(
      (p) => p.userId === userId && p.lessonId === lessonId
    );
    if (existing) {
      existing.completed = completed;
      existing.completedAt = completed ? nowIso : null;
      existing.lastVisitedAt = nowIso;
      persistDemoStore(store);
      return existing;
    }
    const created: LessonProgress = {
      userId,
      lessonId,
      completed,
      completedAt: completed ? nowIso : null,
      lastVisitedAt: nowIso,
    };
    store.lessonProgress.push(created);
    persistDemoStore(store);
    return created;
  }

  const sb = await getSb();
  await sb.from('lesson_progress').upsert(
    {
      user_id: userId,
      lesson_id: lessonId,
      completed,
      completed_at: completed ? nowIso : null,
      last_visited_at: nowIso,
    },
    { onConflict: 'user_id,lesson_id' }
  );

  return {
    userId,
    lessonId,
    completed,
    completedAt: completed ? nowIso : null,
    lastVisitedAt: nowIso,
  };
}

export async function getUserBookmarks(userId: string): Promise<Bookmark[]> {
  if (!useSupabase()) {
    const store = readDemoStore();
    return store.bookmarks
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const sb = await getSb();
  const { data } = await sb
    .from('bookmarks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  return (data ?? []).map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    courseId: (r.course_id as string | null) ?? null,
    lessonId: (r.lesson_id as string | null) ?? null,
    createdAt: String(r.created_at),
  }));
}

export async function toggleBookmark(
  userId: string,
  target: { courseId?: string | null; lessonId?: string | null }
): Promise<{ bookmarked: boolean }> {
  const courseId = target.courseId ?? null;
  const lessonId = target.lessonId ?? null;

  if (!useSupabase()) {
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

  const sb = await getSb();
  const { data: existing } = await sb
    .from('bookmarks')
    .select('id, course_id, lesson_id')
    .eq('user_id', userId);

  const match = (existing ?? []).find(
    (b) =>
      ((b.course_id as string | null) ?? null) === courseId &&
      ((b.lesson_id as string | null) ?? null) === lessonId
  );

  if (match) {
    await sb.from('bookmarks').delete().eq('id', match.id);
    return { bookmarked: false };
  }

  await sb.from('bookmarks').insert({
    user_id: userId,
    course_id: courseId,
    lesson_id: lessonId,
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
  const nowIso = new Date().toISOString();

  if (!useSupabase()) {
    const attemptId = crypto.randomUUID();
    const store = readDemoStore();
    const attempt: QuizAttempt = {
      id: attemptId,
      userId: params.userId,
      lessonId: params.lessonId,
      score: params.score,
      correctCount: params.correctCount,
      totalCount: params.totalCount,
      createdAt: nowIso,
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

    for (const a of params.answers) {
      if (!a.isCorrect) {
        const existingMistake = store.mistakeBank.find(
          (m) => m.userId === params.userId && m.questionId === a.questionId
        );
        if (existingMistake) {
          existingMistake.wrongCount += 1;
          existingMistake.lastWrongAt = nowIso;
          existingMistake.isMastered = false;
          existingMistake.masteredAt = null;
        } else {
          store.mistakeBank.push({
            id: crypto.randomUUID(),
            userId: params.userId,
            questionId: a.questionId,
            lessonId: params.lessonId,
            wrongCount: 1,
            lastWrongAt: nowIso,
            isMastered: false,
            masteredAt: null,
          });
        }
      }
    }

    persistDemoStore(store);
    return { ...attempt, answers: savedAnswers };
  }

  const sb = await getSb();
  const { data: inserted, error } = await sb
    .from('quiz_attempts')
    .insert({
      user_id: params.userId,
      lesson_id: params.lessonId,
      score: params.score,
      correct_count: params.correctCount,
      total_count: params.totalCount,
    })
    .select('*')
    .single();

  if (error || !inserted) {
    throw new Error(error?.message || 'Failed to save quiz attempt');
  }

  let savedAnswers: QuizAttempt['answers'] = [];
  if (params.answers.length > 0) {
    const { data: ansRows } = await sb
      .from('quiz_attempt_answers')
      .insert(
        params.answers.map((a) => ({
          attempt_id: inserted.id,
          question_id: a.questionId,
          user_answer: a.userAnswer,
          is_correct: a.isCorrect,
        }))
      )
      .select('*');

    savedAnswers = (ansRows ?? []).map((r) => ({
      id: String(r.id),
      attemptId: String(r.attempt_id),
      questionId: String(r.question_id),
      userAnswer: r.user_answer as string | string[] | boolean | number | null,
      isCorrect: Boolean(r.is_correct),
    }));
  }

  for (const a of params.answers) {
    if (!a.isCorrect) {
      const { data: existing } = await sb
        .from('mistake_bank')
        .select('id, wrong_count')
        .eq('user_id', params.userId)
        .eq('question_id', a.questionId)
        .maybeSingle();

      if (existing) {
        await sb
          .from('mistake_bank')
          .update({
            wrong_count: Number(existing.wrong_count) + 1,
            last_wrong_at: nowIso,
            is_mastered: false,
            mastered_at: null,
          })
          .eq('id', existing.id);
      } else {
        await sb.from('mistake_bank').insert({
          user_id: params.userId,
          question_id: a.questionId,
          lesson_id: params.lessonId,
          wrong_count: 1,
          last_wrong_at: nowIso,
          is_mastered: false,
        });
      }
    }
  }

  return {
    id: String(inserted.id),
    userId: String(inserted.user_id),
    lessonId: String(inserted.lesson_id),
    score: Number(inserted.score),
    correctCount: Number(inserted.correct_count),
    totalCount: Number(inserted.total_count),
    createdAt: String(inserted.created_at),
    answers: savedAnswers,
  };
}

export async function getQuizAttemptsForLesson(
  userId: string,
  lessonId: string
): Promise<QuizAttempt[]> {
  if (!useSupabase()) {
    const store = readDemoStore();
    return store.quizAttempts
      .filter((a) => a.userId === userId && a.lessonId === lessonId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((a) => ({
        ...a,
        answers: store.quizAttemptAnswers.filter((ans) => ans.attemptId === a.id),
      }));
  }

  const sb = await getSb();
  const { data: attempts } = await sb
    .from('quiz_attempts')
    .select('*')
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .order('created_at', { ascending: false });

  if (!attempts || attempts.length === 0) return [];
  const attemptIds = attempts.map((a) => String(a.id));
  const { data: allAns } = await sb
    .from('quiz_attempt_answers')
    .select('*')
    .in('attempt_id', attemptIds);

  return attempts.map((a) => ({
    id: String(a.id),
    userId: String(a.user_id),
    lessonId: String(a.lesson_id),
    score: Number(a.score),
    correctCount: Number(a.correct_count),
    totalCount: Number(a.total_count),
    createdAt: String(a.created_at),
    answers: (allAns ?? [])
      .filter((ans) => String(ans.attempt_id) === String(a.id))
      .map((ans) => ({
        id: String(ans.id),
        attemptId: String(ans.attempt_id),
        questionId: String(ans.question_id),
        userAnswer: ans.user_answer as string | string[] | boolean | number | null,
        isCorrect: Boolean(ans.is_correct),
      })),
  }));
}

export async function getUserQuizHistory(userId: string): Promise<EnrichedQuizAttempt[]> {
  const allCourses = await getCourses({ includeUnpublished: true });
  const courseMap = new Map(allCourses.map((c) => [c.id, c]));

  let attempts: QuizAttempt[];
  let allLessons: Lesson[];
  let allChapters: Chapter[];

  if (!useSupabase()) {
    const store = readDemoStore();
    attempts = store.quizAttempts
      .filter((a) => a.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    allLessons = store.lessons;
    allChapters = store.chapters;
  } else {
    const sb = await getSb();
    const [aRes, lRes, chRes] = await Promise.all([
      sb
        .from('quiz_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      sb.from('lessons').select('*'),
      sb.from('chapters').select('*'),
    ]);
    attempts = (aRes.data ?? []).map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      lessonId: String(r.lesson_id),
      score: Number(r.score),
      correctCount: Number(r.correct_count),
      totalCount: Number(r.total_count),
      createdAt: String(r.created_at),
    }));
    allLessons = (lRes.data ?? []).map((r) => mapLesson(r as Record<string, unknown>));
    allChapters = (chRes.data ?? []).map((r) => mapChapter(r as Record<string, unknown>));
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

  if (!useSupabase()) {
    const store = readDemoStore();
    mistakes = store.mistakeBank
      .filter((m) => m.userId === userId)
      .sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt));
    allQuestions = store.questions;
    allLessons = store.lessons;
    allChapters = store.chapters;
  } else {
    const sb = await getSb();
    const [mRes, qRes, lRes, chRes] = await Promise.all([
      sb
        .from('mistake_bank')
        .select('*')
        .eq('user_id', userId)
        .order('last_wrong_at', { ascending: false }),
      sb.from('questions').select('*'),
      sb.from('lessons').select('*'),
      sb.from('chapters').select('*'),
    ]);
    mistakes = (mRes.data ?? []).map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      questionId: String(r.question_id),
      lessonId: String(r.lesson_id),
      wrongCount: Number(r.wrong_count),
      lastWrongAt: String(r.last_wrong_at),
      isMastered: Boolean(r.is_mastered),
      masteredAt: r.mastered_at ? String(r.mastered_at) : null,
    }));
    allQuestions = (qRes.data ?? []).map((r) => mapQuestion(r as Record<string, unknown>));
    allLessons = (lRes.data ?? []).map((r) => mapLesson(r as Record<string, unknown>));
    allChapters = (chRes.data ?? []).map((r) => mapChapter(r as Record<string, unknown>));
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
  const nowIso = new Date().toISOString();
  if (!useSupabase()) {
    const store = readDemoStore();
    const target = store.mistakeBank.find(
      (m) => m.userId === userId && m.questionId === questionId
    );
    if (!target) return;
    if (isCorrect) {
      target.isMastered = true;
      target.masteredAt = nowIso;
    } else {
      target.wrongCount += 1;
      target.lastWrongAt = nowIso;
      target.isMastered = false;
      target.masteredAt = null;
    }
    persistDemoStore(store);
    return;
  }

  const sb = await getSb();
  const { data: existing } = await sb
    .from('mistake_bank')
    .select('id, wrong_count')
    .eq('user_id', userId)
    .eq('question_id', questionId)
    .maybeSingle();

  if (!existing) return;

  if (isCorrect) {
    await sb
      .from('mistake_bank')
      .update({ is_mastered: true, mastered_at: nowIso })
      .eq('id', existing.id);
  } else {
    await sb
      .from('mistake_bank')
      .update({
        wrong_count: Number(existing.wrong_count) + 1,
        last_wrong_at: nowIso,
        is_mastered: false,
        mastered_at: null,
      })
      .eq('id', existing.id);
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
  if (!useSupabase()) {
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

  const sb = await getSb();
  const payload = {
    slug: input.slug,
    title: input.title,
    description: input.description,
    icon: input.icon,
    accent_color: input.accentColor,
    sort_order: input.sortOrder,
    is_published: input.isPublished,
  };

  if (input.id) {
    const { data, error } = await sb
      .from('domains')
      .update(payload)
      .eq('id', input.id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Update domain failed');
    return mapDomain(data as Record<string, unknown>);
  }

  const { data, error } = await sb
    .from('domains')
    .insert(payload)
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Create domain failed');
  return mapDomain(data as Record<string, unknown>);
}

export async function deleteDomain(id: string): Promise<void> {
  if (!useSupabase()) {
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
  const sb = await getSb();
  const { error } = await sb.from('domains').delete().eq('id', id);
  if (error) throw new Error(error.message);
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
  const nowIso = new Date().toISOString();
  if (!useSupabase()) {
    const store = readDemoStore();
    if (input.id) {
      const existing = store.courses.find((c) => c.id === input.id);
      if (existing) {
        Object.assign(existing, input, { updatedAt: nowIso });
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
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    store.courses.push(created);
    persistDemoStore(store);
    return created;
  }

  const sb = await getSb();
  const payload = {
    domain_id: input.domainId,
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle,
    description: input.description,
    level: input.level,
    cover_image_url: input.coverImageUrl,
    estimated_minutes: input.estimatedMinutes,
    sort_order: input.sortOrder,
    is_published: input.isPublished,
    updated_at: nowIso,
  };

  if (input.id) {
    const { data, error } = await sb
      .from('courses')
      .update(payload)
      .eq('id', input.id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Update course failed');
    return mapCourse(data as Record<string, unknown>);
  }

  const { data, error } = await sb
    .from('courses')
    .insert(payload)
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Create course failed');
  return mapCourse(data as Record<string, unknown>);
}

export async function deleteCourse(id: string): Promise<void> {
  if (!useSupabase()) {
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
  const sb = await getSb();
  const { error } = await sb.from('courses').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertChapter(input: {
  id?: string;
  courseId: string;
  title: string;
  description: string;
  sortOrder: number;
}): Promise<Chapter> {
  if (!useSupabase()) {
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

  const sb = await getSb();
  if (input.id) {
    const { data, error } = await sb
      .from('chapters')
      .update({
        title: input.title,
        description: input.description,
        sort_order: input.sortOrder,
      })
      .eq('id', input.id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Update chapter failed');
    return mapChapter(data as Record<string, unknown>);
  }

  const { data, error } = await sb
    .from('chapters')
    .insert({
      course_id: input.courseId,
      title: input.title,
      description: input.description,
      sort_order: input.sortOrder,
    })
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Create chapter failed');
  return mapChapter(data as Record<string, unknown>);
}

export async function deleteChapter(id: string): Promise<void> {
  if (!useSupabase()) {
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
  const sb = await getSb();
  const { error } = await sb.from('chapters').delete().eq('id', id);
  if (error) throw new Error(error.message);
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
  const nowIso = new Date().toISOString();
  if (!useSupabase()) {
    const store = readDemoStore();
    if (input.id) {
      const existing = store.lessons.find((l) => l.id === input.id);
      if (existing) {
        Object.assign(existing, input, { updatedAt: nowIso });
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
      updatedAt: nowIso,
    };
    store.lessons.push(created);
    persistDemoStore(store);
    return created;
  }

  const sb = await getSb();
  const payload = {
    chapter_id: input.chapterId,
    slug: input.slug,
    title: input.title,
    content_md: input.contentMd,
    simulator_type: input.simulatorType,
    simulator_config: input.simulatorConfig,
    estimated_minutes: input.estimatedMinutes,
    sort_order: input.sortOrder,
    is_published: input.isPublished,
    updated_at: nowIso,
  };

  if (input.id) {
    const { data, error } = await sb
      .from('lessons')
      .update(payload)
      .eq('id', input.id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Update lesson failed');
    return mapLesson(data as Record<string, unknown>);
  }

  const { data, error } = await sb
    .from('lessons')
    .insert(payload)
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Create lesson failed');
  return mapLesson(data as Record<string, unknown>);
}

export async function deleteLesson(id: string): Promise<void> {
  if (!useSupabase()) {
    const store = readDemoStore();
    store.lessons = store.lessons.filter((l) => l.id !== id);
    store.questions = store.questions.filter((q) => q.lessonId !== id);
    persistDemoStore(store);
    return;
  }
  const sb = await getSb();
  const { error } = await sb.from('lessons').delete().eq('id', id);
  if (error) throw new Error(error.message);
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
  if (!useSupabase()) {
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

  const sb = await getSb();
  const payload = {
    lesson_id: input.lessonId,
    type: input.type,
    prompt_md: input.promptMd,
    options: input.options,
    correct_answer: input.correctAnswer,
    numeric_tolerance: input.numericTolerance,
    numeric_unit: input.numericUnit,
    explanation_md: input.explanationMd,
    sort_order: input.sortOrder,
  };

  if (input.id) {
    const { data, error } = await sb
      .from('questions')
      .update(payload)
      .eq('id', input.id)
      .select('*')
      .single();
    if (error || !data) throw new Error(error?.message || 'Update question failed');
    return mapQuestion(data as Record<string, unknown>);
  }

  const { data, error } = await sb
    .from('questions')
    .insert(payload)
    .select('*')
    .single();
  if (error || !data) throw new Error(error?.message || 'Create question failed');
  return mapQuestion(data as Record<string, unknown>);
}

export async function deleteQuestion(id: string): Promise<void> {
  if (!useSupabase()) {
    const store = readDemoStore();
    store.questions = store.questions.filter((q) => q.id !== id);
    persistDemoStore(store);
    return;
  }
  const sb = await getSb();
  const { error } = await sb.from('questions').delete().eq('id', id);
  if (error) throw new Error(error.message);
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
