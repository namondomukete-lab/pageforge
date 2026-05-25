import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, userCredits } from "@/lib/db";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [row] = await db
    .select()
    .from(userCredits)
    .where(eq(userCredits.userId, session.user.id));

  // Backfill if row doesn't exist (legacy user)
  if (!row) {
    const [created] = await db
      .insert(userCredits)
      .values({ userId: session.user.id, credits: 5 })
      .onConflictDoNothing()
      .returning();
    return NextResponse.json({ credits: created?.credits ?? 5 });
  }

  return NextResponse.json({ credits: row.credits });
}
