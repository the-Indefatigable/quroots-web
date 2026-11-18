import Link from 'next/link';

const DEFAULT_BODY =
  'Al-Fatiha and the short surahs you pray with, line by line, in 30 days. The first 7 days are free; the rest is $29 once, with a full refund within 14 days.';

/** A plain pointer to the salah path from the free pages: what it is, what is free, what it costs. */
export function SalahPathCard({ title = 'Understand every word of your salah', body = DEFAULT_BODY, className = '' }: { title?: string; body?: string; className?: string }) {
  return (
    <div className={`rounded-2xl p-6 text-left ${className}`} style={{ background: 'linear-gradient(180deg, rgba(212,162,70,.10), rgba(212,162,70,.02))', border: '1px solid rgba(212,162,70,.28)' }}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em]" style={{ color: '#D4A246' }}>The salah path</p>
      <h2 className="font-heading text-2xl mt-2 mb-2" style={{ color: '#F0E8D8' }}>{title}</h2>
      <p className="mb-5 text-[15px] leading-relaxed" style={{ color: '#B5B2AC' }}>{body}</p>
      <Link href="/salah" className="btn-primary inline-block">Start day 1, free</Link>
    </div>
  );
}
