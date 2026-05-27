import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user, projects, userCredits, pageViews } from "@workspace/db";
import { eq, count, sum, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AdminClient from "./admin-client";

function isAdmin(email: string) {
  const adminEmails = (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(email.toLowerCase());
}

export default async function AdminPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  if (!isAdmin(session.user.email)) redirect("/dashboard");

  // All users with credit balance
  const users = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      createdAt: user.createdAt,
      credits: userCredits.credits,
      stripeCustomerId: userCredits.stripeCustomerId,
    })
    .from(user)
    .leftJoin(userCredits, eq(userCredits.userId, user.id))
    .orderBy(sql`${user.createdAt} DESC`);

  // Project counts per user
  const projectStats = await db
    .select({
      userId: projects.userId,
      total: count(projects.id),
      published: sql<number>`count(case when ${projects.status} = 'published' then 1 end)::int`,
    })
    .from(projects)
    .groupBy(projects.userId);

  // Total page views per user (via projects join)
  const viewStats = await db
    .select({
      userId: projects.userId,
      totalViews: sql<number>`coalesce(sum(${pageViews.count}),0)::int`,
    })
    .from(projects)
    .leftJoin(pageViews, eq(pageViews.projectId, projects.id))
    .groupBy(projects.userId);

  // Summary totals
  const totalUsers = users.length;
  const totalPages = projectStats.reduce((s, r) => s + (r.total ?? 0), 0);
  const totalPublished = projectStats.reduce((s, r) => s + (r.published ?? 0), 0);
  const totalViews = viewStats.reduce((s, r) => s + (r.totalViews ?? 0), 0);
  const totalCreditsRemaining = users.reduce((s, u) => s + (u.credits ?? 0), 0);

  // Merge into a single list
  const enriched = users.map((u) => {
    const ps = projectStats.find((p) => p.userId === u.id);
    const vs = viewStats.find((v) => v.userId === u.id);
    return {
      ...u,
      credits: u.credits ?? 0,
      projectCount: ps?.total ?? 0,
      publishedCount: ps?.published ?? 0,
      totalViews: vs?.totalViews ?? 0,
    };
  });

  return (
    <AdminClient
      adminEmail={session.user.email}
      users={enriched}
      summary={{ totalUsers, totalPages, totalPublished, totalViews, totalCreditsRemaining }}
    />
  );
}
