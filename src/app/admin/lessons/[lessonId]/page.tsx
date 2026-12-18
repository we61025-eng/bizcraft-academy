import { notFound } from 'next/navigation';
import { getLessonById, getQuestionsByLessonId } from '@/lib/repository';
import { LessonStudioEditor } from '@/components/admin/LessonStudioEditor';

export const dynamic = 'force-dynamic';

export default async function AdminLessonStudioPage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ courseId?: string }>;
}) {
  const { lessonId } = await params;
  const sp = await searchParams;
  const [lesson, questions] = await Promise.all([
    getLessonById(lessonId),
    getQuestionsByLessonId(lessonId),
  ]);

  if (!lesson) notFound();

  return (
    <LessonStudioEditor
      lesson={lesson}
      courseId={sp.courseId ?? ''}
      initialQuestions={questions}
    />
  );
}
