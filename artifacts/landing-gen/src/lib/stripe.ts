import Stripe from "stripe";

/**
 * Fetches Stripe credentials from the Replit connector API.
 * Falls back to STRIPE_SECRET_KEY env var for local dev.
 */
async function getStripeCredentials(): Promise<{
  secretKey: string;
  webhookSecret?: string;
}> {
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? "repl " + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? "depl " + process.env.WEB_REPL_RENEWAL
      : null;

  if (hostname && xReplitToken) {
    const resp = await fetch(
      `https://${hostname}/api/v2/connection?include_secrets=true&connector_names=stripe`,
      {
        headers: { Accept: "application/json", X_REPLIT_TOKEN: xReplitToken },
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (resp.ok) {
      const data = (await resp.json()) as {
        items?: { settings?: { secret_key?: string; webhook_secret?: string } }[];
      };
      const settings = data.items?.[0]?.settings;
      if (settings?.secret_key) {
        return {
          secretKey: settings.secret_key,
          webhookSecret: settings.webhook_secret,
        };
      }
    }
  }

  // Fallback: direct env vars
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "Stripe not configured. Connect Stripe via the Integrations tab or set STRIPE_SECRET_KEY."
    );
  }
  return { secretKey, webhookSecret: process.env.STRIPE_WEBHOOK_SECRET };
}

/** Returns a fresh authenticated Stripe client. Never cached. */
export async function getStripeClient(): Promise<Stripe> {
  const { secretKey } = await getStripeCredentials();
  return new Stripe(secretKey);
}

/** Returns the webhook secret for verifying incoming webhooks. */
export async function getWebhookSecret(): Promise<string> {
  const { webhookSecret } = await getStripeCredentials();
  if (!webhookSecret) {
    throw new Error(
      "Stripe webhook secret not configured. Set STRIPE_WEBHOOK_SECRET."
    );
  }
  return webhookSecret;
}

/** Credit packages available for purchase */
export const CREDIT_PACKAGES = [
  {
    id: "starter",
    label: "Starter",
    credits: 10,
    price: 500,       // $5.00 in cents
    priceDisplay: "$5",
    priceEnvKey: "STRIPE_PRICE_STARTER",
    popular: false,
  },
  {
    id: "popular",
    label: "Popular",
    credits: 25,
    price: 1000,      // $10.00
    priceDisplay: "$10",
    priceEnvKey: "STRIPE_PRICE_POPULAR",
    popular: true,
  },
  {
    id: "pro",
    label: "Pro",
    credits: 60,
    price: 2000,      // $20.00
    priceDisplay: "$20",
    priceEnvKey: "STRIPE_PRICE_PRO",
    popular: false,
  },
] as const;

export type PackageId = (typeof CREDIT_PACKAGES)[number]["id"];
