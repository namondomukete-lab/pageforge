import { NextRequest, NextResponse } from "next/server";
import { db, userCredits } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getStripeClient, getWebhookSecret } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event;
  try {
    const stripe = await getStripeClient();
    const webhookSecret = await getWebhookSecret();
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const { userId, credits } = session.metadata ?? {};

    if (userId && credits) {
      const creditsToAdd = parseInt(credits, 10);
      if (!isNaN(creditsToAdd) && creditsToAdd > 0) {
        await db
          .insert(userCredits)
          .values({ userId, credits: creditsToAdd })
          .onConflictDoUpdate({
            target: userCredits.userId,
            set: { credits: sql`${userCredits.credits} + ${creditsToAdd}` },
          });
      }
    }
  }

  return NextResponse.json({ received: true });
}
