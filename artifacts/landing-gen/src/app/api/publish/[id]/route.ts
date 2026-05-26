import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, projects } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import { generateSlug } from "@/lib/utils";
import { headers } from "next/headers";
import { logActivity } from "@/lib/activity";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)));

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const slug = project.publishedSlug ?? generateSlug(project.title);

  const [updated] = await db
    .update(projects)
    .set({
      status: "published",
      publishedSlug: slug,
      updatedAt: new Date(),
    })
    .where(eq(projects.id, id))
    .returning();

  // Log activity (non-blocking)
  logActivity({
    type: "publish",
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.name,
    metadata: { projectId: project.id, slug: updated.publishedSlug, title: project.title },
  });

  return NextResponse.json({ slug: updated.publishedSlug, project: updated });
}
