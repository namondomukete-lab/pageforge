import { db, projects, pageViews } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { notFound } from "next/navigation";
import { after } from "next/server";
import type { Metadata } from "next";
import { generateId } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [project] = await db
    .select({ title: projects.title })
    .from(projects)
    .where(eq(projects.publishedSlug, slug));

  return {
    title: project?.title ?? "Published Page",
    robots: { index: true, follow: true },
  };
}

export default async function PublishedPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.publishedSlug, slug));

  if (!project || project.status !== "published" || !project.htmlContent) {
    notFound();
  }

  // Record view after response — fire-and-forget, never blocks render
  after(async () => {
    try {
      const today = new Date().toISOString().split("T")[0];
      await db
        .insert(pageViews)
        .values({
          id: generateId(),
          projectId: project.id,
          viewedOn: today,
          count: 1,
        })
        .onConflictDoUpdate({
          target: [pageViews.projectId, pageViews.viewedOn],
          set: {
            count: sql`${pageViews.count} + 1`,
            updatedAt: new Date(),
          },
        });
    } catch {
      // Non-critical — view tracking should never crash the page
    }
  });

  return (
    <div
      className="min-h-screen"
      dangerouslySetInnerHTML={{ __html: project.htmlContent }}
    />
  );
}
