import { db, projects } from "@/lib/db";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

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

  return (
    <div
      className="min-h-screen"
      dangerouslySetInnerHTML={{ __html: project.htmlContent }}
    />
  );
}
