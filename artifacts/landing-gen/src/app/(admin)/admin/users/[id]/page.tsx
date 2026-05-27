import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user, projects, userCredits, pageViews, activityLog } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import UserDetailClient from "./user-detail-client";

function isAdmin(email: string) {
  return (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  if (!isAdmin(session.user.email)) redirect("/dashboard");

  // Fetch user
  const [targetUser] = await db
    .select()
    .from(user)
    .where(eq(user.id, id));

  if (!targetUser) notFound();

  // Fetch credits
  const [credits] = await db
    .select()
    .from(userCredits)
    .where(eq(userCredits.userId, id));

  // Fetch all projects with their total view counts
  const userProjects = await db
    .select({
      id: projects.id,
      title: projects.title,
      prompt: projects.prompt,
      status: projects.status,
      publishedSlug: projects.publishedSlug,
      createdAt: projects.createdAt,
      updatedAt: projects.updatedAt,
      totalViews: sql<number>`coalesce(sum(${pageViews.count}), 0)::int`,
    })
    .from(projects)
    .leftJoin(pageViews, eq(pageViews.projectId, projects.id))
    .where(eq(projects.userId, id))
    .groupBy(
      projects.id,
      projects.title,
      projects.prompt,
      projects.status,
      projects.publishedSlug,
      projects.createdAt,
      projects.updatedAt
    )
    .orderBy(desc(projects.createdAt));

  // Fetch activity
  const activity = await db
    .select()
    .from(activityLog)
    .where(eq(activityLog.userId, id))
    .orderBy(desc(activityLog.createdAt))
    .limit(100);

  const totalViews = userProjects.reduce((s, p) => s + (p.totalViews ?? 0), 0);
  const publishedCount = userProjects.filter((p) => p.status === "published").length;

  return (
    <UserDetailClient
      targetUser={targetUser}
      credits={credits?.credits ?? 0}
      stripeCustomerId={credits?.stripeCustomerId ?? null}
      projects={userProjects}
      activity={activity}
      stats={{
        totalProjects: userProjects.length,
        publishedCount,
        totalViews,
        credits: credits?.credits ?? 0,
      }}
    />
  );
}
