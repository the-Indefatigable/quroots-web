import { unstable_cache } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { roots } from '@/db/schema';

// The short root details used for page titles and share images. Cached for a week
// in Vercel's data cache (kept across deploys), so these lookups rarely reach the
// database.
export const getRootSummary = unstable_cache(
  async (rootName: string) => {
    const rows = await db
      .select({ root: roots.root, meaning: roots.meaning, totalFreq: roots.totalFreq })
      .from(roots)
      .where(eq(roots.root, rootName))
      .limit(1);
    return rows[0] ?? null;
  },
  ['root-summary-v1'],
  { revalidate: 60 * 60 * 24 * 7 }
);
