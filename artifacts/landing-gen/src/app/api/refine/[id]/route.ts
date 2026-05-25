import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, projects } from "@/lib/db";
import { eq, and } from "drizzle-orm";
import { refineLandingPage } from "@/lib/gemini";
import { headers } from "next/headers";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json() as { instruction?: string; currentHtml?: string };
  const { instruction, currentHtml } = body;

  if (!instruction?.trim()) {
    return NextResponse.json({ error: "Instruction is required" }, { status: 400 });
  }

  if (!currentHtml?.trim()) {
    return NextResponse.json({ error: "Current HTML is required" }, { status: 400 });
  }

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)));

  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  try {
    const updatedHtml = await refineLandingPage(currentHtml, instruction);

    const [updated] = await db
      .update(projects)
      .set({ htmlContent: updatedHtml, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();

    return NextResponse.json({ html: updatedHtml, project: updated });
  } catch (err) {
    console.error("Refine error:", err);
    return NextResponse.json(
      { error: "AI failed to refine the page. Please try a different instruction." },
      { status: 500 }
    );
  }
}
