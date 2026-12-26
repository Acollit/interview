import { config } from "dotenv";
import { hash } from "bcryptjs";
import { eq, sql } from "drizzle-orm";

import { seedTopics } from "../src/content";
import { closeDb, getDb } from "../src/db";
import { questionTags, questions, tags, topics, users } from "../src/db/schema";
import { applyDemoState } from "../src/lib/demo-state";
import { validateSeedTopics } from "../src/lib/seed-validation";
import { normalizeTags } from "../src/lib/tags";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const BCRYPT_ROUNDS = 10;

async function main() {
  const validation = validateSeedTopics(seedTopics);
  if (!validation.ok) {
    console.error("Seed validation failed:");
    for (const issue of validation.issues) console.error(` - ${issue}`);
    process.exit(1);
  }
  console.log(
    `Seed content: ${validation.topicCount} topics, ${validation.questionCount} questions ` +
      `(${validation.levelCounts.junior} junior / ${validation.levelCounts.middle} middle / ${validation.levelCounts.senior} senior)`,
  );

  const demoEmail = (process.env.SEED_DEMO_EMAIL ?? "demo@interview.local").trim().toLowerCase();
  const demoPassword = process.env.SEED_DEMO_PASSWORD ?? "demo12345";
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@interview.local").trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";

  if (demoEmail === adminEmail) {
    throw new Error("SEED_DEMO_EMAIL and SEED_ADMIN_EMAIL must be different");
  }
  if (process.env.NODE_ENV === "production" && adminPassword === "admin12345") {
    throw new Error("Set a non-default SEED_ADMIN_PASSWORD before seeding production");
  }
  if (demoPassword.length < 8 || adminPassword.length < 8) {
    throw new Error("Seed passwords must be at least 8 characters long");
  }

  const db = getDb();
  const now = new Date();

  // 1. Администратор-редактор: обновляем пароль и роль при каждом сиде.
  const adminHash = await hash(adminPassword, BCRYPT_ROUNDS);
  const [admin] = await db
    .insert(users)
    .values({ name: "Редактор", email: adminEmail, passwordHash: adminHash, role: "admin" })
    .onConflictDoUpdate({
      target: users.email,
      set: { passwordHash: adminHash, role: "admin", isDemo: false },
    })
    .returning({ id: users.id });
  if (!admin) throw new Error("Failed to upsert admin user");
  console.log(`Admin ready: ${adminEmail}`);

  // 2. Темы, вопросы и теги.
  const tagIdBySlug = new Map<string, number>();
  const allTagSlugs = new Set<string>();
  for (const topic of seedTopics) {
    for (const question of topic.questions) {
      for (const tag of normalizeTags(question.tags)) allTagSlugs.add(tag);
    }
  }
  for (const slug of [...allTagSlugs].sort()) {
    const [tag] = await db
      .insert(tags)
      .values({ slug, name: slug })
      .onConflictDoUpdate({ target: tags.slug, set: { name: slug } })
      .returning({ id: tags.id });
    if (tag) tagIdBySlug.set(slug, tag.id);
  }

  for (const topic of seedTopics) {
    const [topicRow] = await db
      .insert(topics)
      .values({
        slug: topic.slug,
        title: topic.title,
        description: topic.description,
        icon: topic.icon,
        sortOrder: topic.sortOrder,
      })
      .onConflictDoUpdate({
        target: topics.slug,
        set: {
          title: topic.title,
          description: topic.description,
          icon: topic.icon,
          sortOrder: topic.sortOrder,
        },
      })
      .returning({ id: topics.id });
    if (!topicRow) throw new Error(`Failed to upsert topic ${topic.slug}`);

    for (const question of topic.questions) {
      const [questionRow] = await db
        .insert(questions)
        .values({
          slug: question.slug,
          title: question.title,
          shortAnswer: question.shortAnswer,
          answerMarkdown: question.answerMarkdown,
          level: question.level,
          status: "published",
          topicId: topicRow.id,
          authorId: admin.id,
          publishedAt: now,
        })
        .onConflictDoUpdate({
          target: questions.slug,
          set: {
            title: question.title,
            shortAnswer: question.shortAnswer,
            answerMarkdown: question.answerMarkdown,
            level: question.level,
            topicId: topicRow.id,
            updatedAt: now,
            // Не перетираем дату первой публикации и не меняем статус, если редактор снял вопрос с публикации.
            publishedAt: sql`coalesce(${questions.publishedAt}, now())`,
          },
        })
        .returning({ id: questions.id });
      if (!questionRow) throw new Error(`Failed to upsert question ${question.slug}`);

      await db.delete(questionTags).where(eq(questionTags.questionId, questionRow.id));
      const tagRows = normalizeTags(question.tags)
        .map((slug) => ({ questionId: questionRow.id, tagId: tagIdBySlug.get(slug) }))
        .filter((row): row is { questionId: string; tagId: number } => typeof row.tagId === "number");
      if (tagRows.length) await db.insert(questionTags).values(tagRows);
    }
  }
  console.log(`Content ready: ${seedTopics.length} topics`);

  // 3. Демо-пользователь: пересоздаём, чтобы сбросить его прогресс к эталонному сценарию.
  await db.delete(users).where(eq(users.email, demoEmail));
  const demoHash = await hash(demoPassword, BCRYPT_ROUNDS);
  const [demo] = await db
    .insert(users)
    .values({
      name: "Демо-пользователь",
      email: demoEmail,
      passwordHash: demoHash,
      role: "user",
      isDemo: true,
    })
    .returning({ id: users.id });
  if (!demo) throw new Error("Failed to create demo user");
  await applyDemoState(demo.id, now);
  console.log(`Demo ready: ${demoEmail} / ${demoPassword}`);

  await closeDb();
}

main().catch(async (error) => {
  console.error(error);
  await closeDb().catch(() => undefined);
  process.exit(1);
});
