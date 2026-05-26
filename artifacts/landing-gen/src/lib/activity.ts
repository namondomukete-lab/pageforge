import { db } from "@/lib/db";
import { activityLog } from "@workspace/db";
import { randomUUID } from "crypto";

export async function logActivity(params: {
  type: "signup" | "generate" | "publish";
  userId: string;
  userEmail: string;
  userName?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    await db.insert(activityLog).values({
      id: randomUUID(),
      type: params.type,
      userId: params.userId,
      userEmail: params.userEmail,
      userName: params.userName ?? null,
      metadata: params.metadata ? JSON.stringify(params.metadata) : null,
    });
  } catch {
    // Activity logging is non-critical — never throw
  }
}
