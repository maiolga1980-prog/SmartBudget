/**
 * seed.ts — מלא את ה-Dev DB בנתוני דוגמה
 * הרץ רק על Dev DB: npx tsx server/seed.ts
 */

import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);
async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

neonConfig.webSocketConstructor = ws;

if (process.env.NODE_ENV === "production") {
  console.error("❌ DO NOT run seed on production!");
  process.exit(1);
}

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) throw new Error("DATABASE_URL not set");

const pool = new Pool({ connectionString: dbUrl });
const db = drizzle({ client: pool, schema });

async function seed() {
  console.log("🌱 Seeding dev database...");

  // Create test user
  const [user] = await db.insert(schema.users).values({
    username: "test_user",
    password: await hashPassword("Test1234!"),
    email: "test@example.com",
  }).returning();

  console.log("✅ User created:", user.username, "(id:", user.id, ")");

  const now = new Date();
  const thisMonth = (offset: number) => {
    const d = new Date(now.getFullYear(), now.getMonth(), offset);
    return d.toISOString().split("T")[0];
  };

  // Test transactions
  await db.insert(schema.transactions).values([
    { userId: user.id, description: "משכורת",       amount: "10000", type: "income",  category: "הכנסה", date: thisMonth(1) },
    { userId: user.id, description: "גן ילדים",     amount: "1800",  type: "expense", category: "חינוך וילדים", date: thisMonth(3) },
    { userId: user.id, description: "סופרמרקט",     amount: "600",   type: "expense", category: "מזון ומשקאות", date: thisMonth(5) },
    { userId: user.id, description: "דלק",           amount: "350",   type: "expense", category: "דלק וחניה",   date: thisMonth(7) },
    { userId: user.id, description: "ביגוד לילדים", amount: "400",   type: "expense", category: "קניות ביגוד", date: thisMonth(9) },
    { userId: user.id, description: "מסעדה",         amount: "280",   type: "expense", category: "בית קפה ומסעדות", date: thisMonth(11) },
    { userId: user.id, description: "פרילנס",        amount: "2000",  type: "income",  category: "הכנסה",       date: thisMonth(14) },
  ]);

  console.log("✅ Transactions created (7)");

  // Test savings goal
  await db.insert(schema.savingsGoals).values({
    userId: user.id,
    name: "חופשה משפחתית",
    targetAmount: "8000",
    currentAmount: "2500",
    targetDate: new Date(now.getFullYear() + 1, 5, 1).toISOString().split("T")[0],
  });

  console.log("✅ Savings goal created");
  console.log("\n🎉 Seed complete! Login with: test_user / Test1234!");

  await pool.end();
}

seed().catch(e => {
  console.error("Seed failed:", e);
  process.exit(1);
});
