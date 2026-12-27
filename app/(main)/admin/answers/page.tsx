import { desc } from 'drizzle-orm';
import { requireAdmin } from '@/lib/adminGuard';
import { db, dbQuery } from '@/db';
import { salahAnswers } from '@/db/schema';

export const dynamic = 'force-dynamic';

/** What learners said is hard about salah, from the question at the end of each day. */
export default async function AdminAnswersPage() {
  // The layout's check does not stop this page from rendering (and sending its data), so check here too.
  await requireAdmin();

  let rows: (typeof salahAnswers.$inferSelect)[];
  try {
    rows = await dbQuery(() => db.select().from(salahAnswers).orderBy(desc(salahAnswers.createdOn)).limit(500));
  } catch {
    return <p className="text-sm text-text-secondary">The answers could not be loaded. If this is new, apply <code>drizzle/0004_salah_answers.sql</code> to the database, then reload.</p>;
  }

  const written = rows.filter((r) => r.answer !== null);
  const nothing = rows.length - written.length;

  return (
    <div>
      <p className="text-sm text-text-secondary mb-1">&ldquo;What do you find hard about salah, if anything?&rdquo;</p>
      <p className="text-sm text-text-tertiary mb-6">
        {written.length} wrote an answer · {nothing} said nothing is hard. One person can answer on several days.
      </p>
      {written.length === 0 ? (
        <p className="text-sm text-text-tertiary">No written answers yet. They appear here as learners send them.</p>
      ) : (
        <ul className="space-y-3">
          {written.map((r) => (
            <li key={r.id} className="rounded-2xl p-4 sm:p-5" style={{ background: 'var(--color-surface)', boxShadow: 'var(--shadow-card)' }}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words" style={{ color: 'var(--color-text)' }}>{r.answer}</p>
              <p className="text-xs text-text-tertiary mt-2">After day {r.day} · {r.createdOn}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
