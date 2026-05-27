import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, projects, userCredits } from "@/lib/db";
import { generateLandingPage } from "@/lib/gemini";
import { generateId } from "@/lib/utils";
import { headers } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { logActivity } from "@/lib/activity";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json() as { prompt?: string };
  const prompt = body.prompt?.trim();

  if (!prompt || prompt.length < 10) {
    return NextResponse.json(
      { error: "Please provide a more detailed description (at least 10 characters)" },
      { status: 400 }
    );
  }

  if (prompt.length > 2000) {
    return NextResponse.json(
      { error: "Description is too long (max 2000 characters)" },
      { status: 400 }
    );
  }

  // Check credits
  const [credits] = await db
    .select()
    .from(userCredits)
    .where(eq(userCredits.userId, session.user.id));

  // If no credits row exists yet, create one with 5 credits (legacy users)
  if (!credits) {
    await db.insert(userCredits).values({ userId: session.user.id, credits: 5 }).onConflictDoNothing();
  }

  const currentCredits = credits?.credits ?? 5;

  if (currentCredits <= 0) {
    return NextResponse.json(
      { error: "No credits remaining. Purchase more credits to continue.", code: "NO_CREDITS" },
      { status: 402 }
    );
  }

  try {
    const generated = await generateLandingPage(prompt);

    // Deduct 1 credit atomically
    await db
      .update(userCredits)
      .set({ credits: sql`${userCredits.credits} - 1` })
      .where(eq(userCredits.userId, session.user.id));

    const [project] = await db
      .insert(projects)
      .values({
        id: generateId(),
        userId: session.user.id,
        title: generated.title,
        prompt,
        htmlContent: generated.html,
        status: "draft",
      })
      .returning();

    // Log activity (non-blocking)
    logActivity({
      type: "generate",
      userId: session.user.id,
      userEmail: session.user.email,
      userName: session.user.name,
      metadata: { projectId: project.id, title: generated.title },
    });

    return NextResponse.json({ project, creditsRemaining: currentCredits - 1 }, { status: 201 });
  } catch (err) {
    console.error("Generation error:", err);
    return NextResponse.json(
      { error: "Failed to generate page. Please try again." },
      { status: 500 }
    );
  }
}
