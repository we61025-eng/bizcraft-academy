import { notFound } from 'next/navigation';
import { getCourseById, getDomains } from '@/lib/repository';
import { CourseCurriculumEditor } from '@/components/admin/CourseCurriculumEditor';

export const dynamic = 'force-dynamic';

export default async function AdminCourseDetailPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const { courseId } = await params;
  const [course, domains] = await Promise.all([
    getCourseById(courseId),
    getDomains(true),
  ]);

  if (!course) notFound();

  return <CourseCurriculumEditor course={course} domains={domains} />;
}
