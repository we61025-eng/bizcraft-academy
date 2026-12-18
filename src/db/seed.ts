import { getDb, isDatabaseConfigured } from './index';
import { domains, courses, chapters, lessons, questions } from './schema';
import { createSeedBundle } from './seed-data';

async function main() {
  if (!isDatabaseConfigured()) {
    console.error('❌ 請先在 .env.local 設定 DATABASE_URL 再執行 db:seed');
    process.exit(1);
  }

  const db = getDb();
  const seed = createSeedBundle();

  console.log('🌱 開始寫入 8 大領域與示範課程資料...');

  for (const d of seed.domains) {
    await db
      .insert(domains)
      .values({
        id: d.id,
        slug: d.slug,
        title: d.title,
        description: d.description,
        icon: d.icon,
        accentColor: d.accentColor,
        sortOrder: d.sortOrder,
        isPublished: d.isPublished,
      })
      .onConflictDoNothing();
  }

  for (const c of seed.courses) {
    await db
      .insert(courses)
      .values({
        id: c.id,
        domainId: c.domainId,
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        level: c.level,
        coverImageUrl: c.coverImageUrl,
        estimatedMinutes: c.estimatedMinutes,
        sortOrder: c.sortOrder,
        isPublished: c.isPublished,
      })
      .onConflictDoNothing();
  }

  for (const ch of seed.chapters) {
    await db
      .insert(chapters)
      .values({
        id: ch.id,
        courseId: ch.courseId,
        title: ch.title,
        description: ch.description,
        sortOrder: ch.sortOrder,
      })
      .onConflictDoNothing();
  }

  for (const l of seed.lessons) {
    await db
      .insert(lessons)
      .values({
        id: l.id,
        chapterId: l.chapterId,
        slug: l.slug,
        title: l.title,
        contentMd: l.contentMd,
        simulatorType: l.simulatorType,
        simulatorConfig: l.simulatorConfig,
        estimatedMinutes: l.estimatedMinutes,
        sortOrder: l.sortOrder,
        isPublished: l.isPublished,
      })
      .onConflictDoNothing();
  }

  for (const q of seed.questions) {
    await db
      .insert(questions)
      .values({
        id: q.id,
        lessonId: q.lessonId,
        type: q.type,
        promptMd: q.promptMd,
        options: q.options,
        correctAnswer: q.correctAnswer,
        numericTolerance: q.numericTolerance,
        numericUnit: q.numericUnit,
        explanationMd: q.explanationMd,
        sortOrder: q.sortOrder,
      })
      .onConflictDoNothing();
  }

  console.log('✅ Seed 完成！共寫入 8 大領域、4 門課程、8 個單元與 21 題測驗。');
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Seed 失敗:', err);
  process.exit(1);
});
