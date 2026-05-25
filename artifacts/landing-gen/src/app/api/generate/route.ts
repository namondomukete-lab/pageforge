import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, projects } from "@/lib/db";
import { generateLandingPage } from "@/lib/gemini";
import { generateId } from "@/lib/utils";
import { headers } from "next/headers";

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

  try {
    const generated = await generateLandingPage(prompt);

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

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("Generation error:", err);
    return NextResponse.json(
      { error: "Failed to generate page. Please try again." },
      { status: 500 }
    );
  }
}
