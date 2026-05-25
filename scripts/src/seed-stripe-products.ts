/**
 * Creates PageForge credit packages in Stripe.
 * Run once after connecting Stripe:
 *   pnpm --filter @workspace/scripts exec tsx src/seed-stripe-products.ts
 *
 * After running, copy the printed price IDs to your environment secrets:
 *   STRIPE_PRICE_STARTER
 *   STRIPE_PRICE_POPULAR
 *   STRIPE_PRICE_PRO
 */
import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;
if (!secretKey) {
  console.error("Set STRIPE_SECRET_KEY before running this script.");
  process.exit(1);
}

const stripe = new Stripe(secretKey);

const packages = [
  { name: "PageForge Starter Pack", credits: 10, amount: 500 },
  { name: "PageForge Popular Pack", credits: 25, amount: 1000 },
  { name: "PageForge Pro Pack", credits: 60, amount: 2000 },
];

async function run() {
  console.log("Creating credit packages in Stripe...\n");

  for (const pkg of packages) {
    const existing = await stripe.products.search({
      query: `name:'${pkg.name}' AND active:'true'`,
    });

    if (existing.data.length > 0) {
      console.log(`✓ ${pkg.name} already exists`);
      const prices = await stripe.prices.list({ product: existing.data[0].id, active: true });
      if (prices.data[0]) console.log(`  Price ID: ${prices.data[0].id}`);
      continue;
    }

    const product = await stripe.products.create({
      name: pkg.name,
      description: `${pkg.credits} page generation credits for PageForge`,
      metadata: { credits: String(pkg.credits) },
    });

    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: pkg.amount,
      currency: "usd",
    });

    console.log(`✓ Created ${pkg.name}`);
    console.log(`  Product ID: ${product.id}`);
    console.log(`  Price ID:   ${price.id}`);
  }

  console.log("\nDone! Add the price IDs to your environment secrets.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
