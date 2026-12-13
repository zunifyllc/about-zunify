import path from 'node:path';
import { migrate } from 'drizzle-orm/neon-http/migrator';
import { count } from 'drizzle-orm';
import * as schema from './schema.js';
import { getDb, isDatabaseConfigured } from '../server/store.js';
import { seedAboutZunifyDatabase } from './seed.js';

let initializedPromise: Promise<{ migrated: boolean; seeded: boolean; skipped?: string }> | null = null;

/**
 * Safely applies versioned Drizzle migrations (never modifying neon_auth tables
 * or dropping existing data) and runs the idempotent seed script ONLY if the
 * product catalog has not been populated yet.
 */
export function ensureNeonDatabaseReady(): Promise<{
  migrated: boolean;
  seeded: boolean;
  skipped?: string;
}> {
  if (initializedPromise) {
    return initializedPromise;
  }

  initializedPromise = (async () => {
    if (!isDatabaseConfigured()) {
      return { migrated: false, seeded: false, skipped: 'DATABASE_URL not configured' };
    }

    const db = getDb();
    if (!db) {
      return { migrated: false, seeded: false, skipped: 'Neon Drizzle client unavailable' };
    }

    const migrationsFolder = path.resolve(process.cwd(), 'drizzle');
    let migrated = false;
    try {
      await migrate(db, { migrationsFolder });
      migrated = true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      // If schema objects already exist from a prior push, avoid destructive resets and continue safely
      if (msg.includes('already exists')) {
        console.warn('[About Zunify DB] Migration objects already present; preserving existing schema.');
      } else {
        console.error('[About Zunify DB] Drizzle migration warning:', msg);
        throw err;
      }
    }

    const [{ value: existingProductCount }] = await db
      .select({ value: count() })
      .from(schema.products);

    let seeded = false;
    if (Number(existingProductCount) === 0) {
      const res = await seedAboutZunifyDatabase(db);
      seeded = true;
      console.log(
        `[About Zunify DB] Idempotent seed completed: ${res.products} products, ${res.categories} categories, ${res.articles} articles.`
      );
    }

    return { migrated, seeded };
  })().catch((err) => {
    // Reset promise so a transient cold-start network glitch can retry cleanly
    initializedPromise = null;
    throw err;
  });

  return initializedPromise;
}
