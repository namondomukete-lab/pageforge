import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { user, userCredits, projects } from "@workspace/db";
import { eq, ilike, or, desc, count, sql } from "drizzle-orm";
import { headers } from "next/headers";

function isAdmin(email: string) {
  return (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin(session.user.email))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";

  const baseQuery = db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      credits: userCredits.credits,
      stripeCustomerId: userCredits.stripeCustomerId,
      projectCount: sql<number>`cast(count(distinct ${projects.id}) as int)`,
      publishedCount: sql<number>`cast(count(distinct case when ${projects.status} = 'published' then ${projects.id} end) as int)`,
    })
    .from(user)
    .leftJoin(userCredits, eq(userCredits.userId, user.id))
    .leftJoin(projects, eq(projects.userId, user.id))
    .groupBy(user.id, user.name, user.email, user.image, user.emailVerified, user.createdAt, userCredits.credits, userCredits.stripeCustomerId);

  const rows = q.length >= 1
    ? await baseQuery.where(or(ilike(user.email, `%${q}%`), ilike(user.name, `%${q}%`))).limit(25)
    : await baseQuery.orderBy(desc(user.createdAt)).limit(12);

  return NextResponse.json({ users: rows, isRecent: q.length < 1 });
}
