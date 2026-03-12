import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

neonConfig.webSocketConstructor = ws;

const isProd = process.env.NODE_ENV === "production";

// In production: use DATABASE_URL_PROD if set, otherwise fall back to DATABASE_URL
// In development: use DATABASE_URL (point this to your dev DB in Secrets)
const dbUrl = isProd
  ? (process.env.DATABASE_URL_PROD || process.env.DATABASE_URL)
  : process.env.DATABASE_URL;

if (!dbUrl) {
  throw new Error("DATABASE_URL is not set. Did you forget to provision a database?");
}

console.log(`🗄️  Database: ${isProd ? "PRODUCTION" : "DEVELOPMENT"}`);

export const pool = new Pool({ connectionString: dbUrl });
export const db = drizzle({ client: pool, schema });
