import { auth } from "@/lib/auth";
import { db, projects, pageViews, userCredits } from "@/lib/db";
import { eq, desc, gte, and, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const [userProjects, creditsRow] = await Promise.all([
    db.select().from(projects).where(eq(projects.userId, session.user.id)).orderBy(desc(projects.createdAt)),
    db.select().from(userCredits).where(eq(userCredits.userId, session.user.id)),
  ]);

  const credits = creditsRow[0]?.credits ?? 5;

  // Fetch last 7 days of views for all user projects
  const projectIds = userProjects.map((p) => p.id);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const cutoff = sevenDaysAgo.toISOString().split("T")[0];

  let viewsByProject: Record<string, number[]> = {};
  let totalViewsByProject: Record<string, number> = {};

  if (projectIds.length > 0) {
    const rawViews = await db
      .select()
      .from(pageViews)
      .where(and(inArray(pageViews.projectId, projectIds), gte(pageViews.viewedOn, cutoff)));

    const dates: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split("T")[0]);
    }

    for (const projectId of projectIds) {
      const projectViews = rawViews.filter((v) => v.projectId === projectId);
      viewsByProject[projectId] = dates.map((date) => {
        const found = projectViews.find((v) => v.viewedOn === date);
        return found ? found.count : 0;
      });
      totalViewsByProject[projectId] = projectViews.reduce((sum, v) => sum + v.count, 0);
    }
  }

  return (
    <DashboardClient
      user={session.user}
      initialProjects={userProjects}
      initialCredits={credits}
      viewsByProject={viewsByProject}
      totalViewsByProject={totalViewsByProject}
    />
  );
}
