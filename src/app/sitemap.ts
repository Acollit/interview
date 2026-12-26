import type { MetadataRoute } from "next";

import { listTopics } from "@/lib/queries";
import { getSiteUrl } from "@/lib/site";

export const revalidate = 300;

interface SitemapQuestion {
  slug: string;
  updatedAt?: Date | null;
}

async function loadQuestionEntries(): Promise<{ topics: { slug: string }[]; questions: SitemapQuestion[] }> {
  try {
    const topics = await listTopics();
    // Sitemap не должен падать из-за недоступной БД: без неё останутся статические разделы.
    const { getDb } = await import("@/db");
    const { questions } = await import("@/db/schema");
    const { eq } = await import("drizzle-orm");
    const rows = await getDb()
      .select({ slug: questions.slug, updatedAt: questions.updatedAt })
      .from(questions)
      .where(eq(questions.status, "published"));
    return { topics: topics.map((topic) => ({ slug: topic.slug })), questions: rows };
  } catch (error) {
    console.error("sitemap: failed to load dynamic entries", error);
    return { topics: [], questions: [] };
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();
  const { topics, questions } = await loadQuestionEntries();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/questions`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/topics`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
  ];

  const topicEntries: MetadataRoute.Sitemap = topics.map((topic) => ({
    url: `${base}/topics/${topic.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const questionEntries: MetadataRoute.Sitemap = questions.map((question) => ({
    url: `${base}/questions/${question.slug}`,
    lastModified: question.updatedAt ?? now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticEntries, ...topicEntries, ...questionEntries];
}
