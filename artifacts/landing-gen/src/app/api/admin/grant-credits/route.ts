import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { userCredits } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { headers } from "next/headers";

function isAdmin(email: string) {
  return (process.env.ADMIN_EMAIL ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isAdmin(session.user.email))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let body: { userId?: string; amount?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { userId, amount } = body;
  if (!userId || typeof amount !== "number" || !Number.isInteger(amount) || amount < 1 || amount > 1000) {
    return NextResponse.json({ error: "userId required and amount must be an integer between 1 and 1000" }, { status: 400 });
  }

  // Upsert: create row if missing, otherwise increment
  const [updated] = await db
    .insert(userCredits)
    .values({ userId, credits: amount })
    .onConflictDoUpdate({
      target: userCredits.userId,
      set: { credits: sql`${userCredits.credits} + ${amount}` },
    })
    .returning({ credits: userCredits.credits });

  return NextResponse.json({ credits: updated.credits });
}
