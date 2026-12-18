'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  DEMO_COOKIE_NAME,
  getCurrentUser,
  isDemoMode,
  requireAdmin,
  requireUser,
} from '@/lib/auth';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  deleteChapter,
  deleteCourse,
  deleteDomain,
  deleteLesson,
  deleteQuestion,
  getQuestionsByLessonId,
  saveQuizAttempt,
  toggleBookmark,
  toggleLessonComplete,
  updateMistakeStatus,
  upsertChapter,
  upsertCourse,
  upsertDomain,
  upsertLesson,
  upsertQuestion,
} from '@/lib/repository';
import { gradeQuestion, gradeQuiz, type UserAnswerValue } from '@/lib/quiz-grader';
import type {
  CourseLevel,
  QuestionOption,
  QuestionType,
  SimulatorType,
} from '@/lib/types';

// ============================================================================
// AUTH ACTIONS
// ============================================================================

export async function demoSignInAction(formData: FormData) {
  if (!isDemoMode()) {
    redirect('/auth/login');
  }
  const role = String(formData.get('role') || 'student');
  const customEmail = String(formData.get('email') || '').trim();
  const redirectTo = String(formData.get('next') || '/dashboard');

  const cookieStore = await cookies();
  const cookieValue =
    role === 'custom' && customEmail
      ? `custom:${customEmail}`
      : role === 'admin'
      ? 'admin'
      : 'student';

  cookieStore.set(DEMO_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  revalidatePath('/');
  redirect(redirectTo.startsWith('/') ? redirectTo : '/dashboard');
}

export async function signOutAction() {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    cookieStore.delete(DEMO_COOKIE_NAME);
  } else {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut();
  }
  revalidatePath('/');
  redirect('/');
}

// ============================================================================
// LEARNER ACTIONS
// ============================================================================

export async function toggleLessonCompleteAction(
  lessonId: string,
  completed: boolean,
  pathToRevalidate?: string
) {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false as const, error: 'AUTH_REQUIRED' };
  }
  await toggleLessonComplete(user.id, lessonId, completed);
  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  revalidatePath('/dashboard');
  return { ok: true as const, completed };
}

export async function toggleBookmarkAction(
  target: { courseId?: string | null; lessonId?: string | null },
  pathToRevalidate?: string
) {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false as const, error: 'AUTH_REQUIRED' };
  }
  const result = await toggleBookmark(user.id, target);
  if (pathToRevalidate) revalidatePath(pathToRevalidate);
  revalidatePath('/dashboard');
  return { ok: true as const, bookmarked: result.bookmarked };
}

export async function submitQuizAttemptAction(
  lessonId: string,
  answersMap: Record<string, UserAnswerValue>,
  pathToRevalidate?: string
) {
  const questions = await getQuestionsByLessonId(lessonId);
  const summary = gradeQuiz(questions, answersMap);
  const user = await getCurrentUser();

  if (user) {
    const saved = await saveQuizAttempt({
      userId: user.id,
      lessonId,
      score: summary.score,
      correctCount: summary.correctCount,
      totalCount: summary.totalCount,
      answers: summary.results.map((r) => ({
        questionId: r.questionId,
        userAnswer: r.userAnswer,
        isCorrect: r.isCorrect,
      })),
    });

    if (summary.score >= 60) {
      await toggleLessonComplete(user.id, lessonId, true);
    }

    if (pathToRevalidate) revalidatePath(pathToRevalidate);
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/mistakes');

    return {
      ok: true as const,
      saved: true,
      attempt: saved,
      summary,
    };
  }

  return {
    ok: true as const,
    saved: false,
    attempt: null,
    summary,
  };
}

export async function practiceMistakeAction(
  lessonId: string,
  questionId: string,
  userAnswer: UserAnswerValue
) {
  const user = await requireUser();
  const questions = await getQuestionsByLessonId(lessonId);
  const question = questions.find((q) => q.id === questionId);
  if (!question) {
    return { ok: false as const, error: 'NOT_FOUND' };
  }
  const graded = gradeQuestion(question, userAnswer);
  await updateMistakeStatus(user.id, questionId, graded.isCorrect);
  revalidatePath('/dashboard/mistakes');
  revalidatePath('/dashboard');
  return { ok: true as const, graded };
}

// ============================================================================
// ADMIN CMS ACTIONS
// ============================================================================

function revalidateAllContent() {
  revalidatePath('/');
  revalidatePath('/explore');
  revalidatePath('/admin');
  revalidatePath('/courses', 'layout');
  revalidatePath('/learn', 'layout');
}

export async function saveDomainAction(input: {
  id?: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  accentColor: string;
  sortOrder: number;
  isPublished: boolean;
}) {
  await requireAdmin();
  const saved = await upsertDomain(input);
  revalidateAllContent();
  return { ok: true as const, data: saved };
}

export async function deleteDomainAction(id: string) {
  await requireAdmin();
  await deleteDomain(id);
  revalidateAllContent();
  return { ok: true as const };
}

export async function saveCourseAction(input: {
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
}) {
  await requireAdmin();
  const saved = await upsertCourse(input);
  revalidateAllContent();
  return { ok: true as const, data: saved };
}

export async function deleteCourseAction(id: string) {
  await requireAdmin();
  await deleteCourse(id);
  revalidateAllContent();
  return { ok: true as const };
}

export async function saveChapterAction(input: {
  id?: string;
  courseId: string;
  title: string;
  description: string;
  sortOrder: number;
}) {
  await requireAdmin();
  const saved = await upsertChapter(input);
  revalidateAllContent();
  revalidatePath(`/admin/courses/${input.courseId}`);
  return { ok: true as const, data: saved };
}

export async function deleteChapterAction(id: string, courseId: string) {
  await requireAdmin();
  await deleteChapter(id);
  revalidateAllContent();
  revalidatePath(`/admin/courses/${courseId}`);
  return { ok: true as const };
}

export async function saveLessonAction(input: {
  id?: string;
  courseId: string;
  chapterId: string;
  slug: string;
  title: string;
  contentMd: string;
  simulatorType: SimulatorType;
  simulatorConfig: Record<string, unknown> | null;
  estimatedMinutes: number;
  sortOrder: number;
  isPublished: boolean;
}) {
  await requireAdmin();
  const { courseId, ...payload } = input;
  const saved = await upsertLesson(payload);
  revalidateAllContent();
  revalidatePath(`/admin/courses/${courseId}`);
  revalidatePath(`/admin/lessons/${saved.id}`);
  return { ok: true as const, data: saved };
}

export async function deleteLessonAction(id: string, courseId: string) {
  await requireAdmin();
  await deleteLesson(id);
  revalidateAllContent();
  revalidatePath(`/admin/courses/${courseId}`);
  return { ok: true as const };
}

export async function saveQuestionAction(input: {
  id?: string;
  lessonId: string;
  type: QuestionType;
  promptMd: string;
  options: QuestionOption[] | null;
  correctAnswer: string | string[] | boolean | number;
  numericTolerance: number | null;
  numericUnit: string | null;
  explanationMd: string;
  sortOrder: number;
}) {
  await requireAdmin();
  const saved = await upsertQuestion(input);
  revalidateAllContent();
  revalidatePath(`/admin/lessons/${input.lessonId}`);
  return { ok: true as const, data: saved };
}

export async function deleteQuestionAction(id: string, lessonId: string) {
  await requireAdmin();
  await deleteQuestion(id);
  revalidateAllContent();
  revalidatePath(`/admin/lessons/${lessonId}`);
  return { ok: true as const };
}
