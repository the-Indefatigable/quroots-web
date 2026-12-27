import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { salahAnswers } from '@/db/schema';
import { rateLimit, clientKey, tooManyRequests } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const Body = z.object({
  day: z.number().int().min(1).max(30),
  // null: they tapped "Nothing is hard for me". Postgres text can't hold NUL characters.
  answer: z.union([z.null(), z.string().transform((s) => s.replaceAll('\u0000', '').trim()).pipe(z.string().min(1).max(1000))]),
});

/**
 * POST: one answer to "What do you find hard about salah?" at the end of a salah day. Saved with
 * the day and date only. The session and visitor id are never read here, on purpose. There is no
 * GET: answers are read on /admin/answers.
 */
export async function POST(request: NextRequest) {
  const limited = rateLimit(clientKey(request, 'salah-answer'), 5, 60_000);
  if (!limited.ok) return tooManyRequests(limited);
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Please write something first.' }, { status: 400 });
  try {
    await db.insert(salahAnswers).values(parsed.data);
  } catch (err) {
    // Log the database code only: the full error text would include what the person wrote.
    const e = err as { code?: string; cause?: { code?: string } };
    console.error('[salah/answer] not saved:', e.cause?.code ?? e.code ?? 'unknown');
    return NextResponse.json({ error: 'That didn’t save. Please try again.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
