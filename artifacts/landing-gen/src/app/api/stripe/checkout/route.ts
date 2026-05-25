import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db, userCredits } from "@/lib/db";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { getStripeClient, CREDIT_PACKAGES, type PackageId } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json() as { packageId?: string };
  const packageId = body.packageId as PackageId | undefined;

  const pkg = CREDIT_PACKAGES.find((p) => p.id === packageId);
  if (!pkg) {
    return NextResponse.json({ error: "Invalid package" }, { status: 400 });
  }

  try {
    const stripe = await getStripeClient();

    // Get or create Stripe customer
    let [creditsRow] = await db
      .select()
      .from(userCredits)
      .where(eq(userCredits.userId, session.user.id));

    let customerId = creditsRow?.stripeCustomerId ?? undefined;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: session.user.email,
        name: session.user.name ?? undefined,
        metadata: { userId: session.user.id },
      });
      customerId = customer.id;

      await db
        .insert(userCredits)
        .values({ userId: session.user.id, credits: creditsRow?.credits ?? 5, stripeCustomerId: customerId })
        .onConflictDoUpdate({
          target: userCredits.userId,
          set: { stripeCustomerId: customerId },
        });
    }

    // Get the price ID from env (set after running seed-products)
    const priceId = process.env[pkg.priceEnvKey];

    const origin =
      process.env.BETTER_AUTH_URL ||
      (process.env.REPLIT_DEV_DOMAIN
        ? `https://${process.env.REPLIT_DEV_DOMAIN}`
        : `http://localhost:${process.env.PORT || 3000}`);

    const session_params: Parameters<typeof stripe.checkout.sessions.create>[0] = {
      customer: customerId,
      payment_method_types: ["card"],
      mode: "payment",
      success_url: `${origin}/dashboard?credits=success`,
      cancel_url: `${origin}/dashboard?credits=cancelled`,
      metadata: {
        userId: session.user.id,
        packageId: pkg.id,
        credits: String(pkg.credits),
      },
    };

    if (priceId) {
      // Use real Stripe price ID (after running seed-products script)
      session_params.line_items = [{ price: priceId, quantity: 1 }];
    } else {
      // Fallback: price_data (dev mode before products are seeded)
      session_params.line_items = [
        {
          price_data: {
            currency: "usd",
            unit_amount: pkg.price,
            product_data: {
              name: `PageForge ${pkg.label} Pack`,
              description: `${pkg.credits} page generation credits`,
              metadata: { credits: String(pkg.credits) },
            },
          },
          quantity: 1,
        },
      ];
    }

    const checkoutSession = await stripe.checkout.sessions.create(session_params);

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json(
      { error: "Failed to create checkout session. Please try again." },
      { status: 500 }
    );
  }
}
