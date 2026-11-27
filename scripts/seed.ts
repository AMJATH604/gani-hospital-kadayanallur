/**
 * Seed script for Gani Hospital CMS
 *
 * Via API (recommended while dev/prod server is running):
 *   POST /api/seed with header `x-seed-secret: <PAYLOAD_SECRET>`
 */

import { seedDatabase } from "../src/lib/seed";

seedDatabase()
  .then((summary) => {
    console.log("✅ Seeding complete:", JSON.stringify(summary, null, 2));
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  });
