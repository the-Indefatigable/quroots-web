'use client';

import { useEffect, useState } from 'react';

const GOLD = '#D4A246';
// Days already answered in this browser, so nobody is asked twice about the same day.
const KEY = 'qr:salah:answered';

function answeredDays(): number[] {
  try { const d = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(d) ? d : []; } catch { return []; }
}

/**
 * One optional question at the end of each day: what do you find hard about salah? It is here to
 * learn about people's real problems, so the wording stays neutral and offers no example answers,
 * and "nothing" is as easy to say as anything else. It sits below the next-day button and the
 * reminder card, and ignoring it is how you skip it.
 */
export function SalahQuestion({ day }: { day: number }) {
  const [state, setState] = useState<'hidden' | 'ask' | 'sending' | 'thanks'>('hidden');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');

  useEffect(() => { setState(answeredDays().includes(day) ? 'hidden' : 'ask'); }, [day]);

  if (state === 'hidden') return null;

  async function send(value: string | null) {
    setState('sending'); setError('');
    const r = await fetch('/api/salah/answer', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day, answer: value }) }).catch(() => null);
    if (r?.ok) {
      try { localStorage.setItem(KEY, JSON.stringify([...new Set([...answeredDays(), day])])); } catch { /* storage unavailable */ }
      setState('thanks');
      return;
    }
    const d = r ? await r.json().catch(() => ({})) : {};
    setError(d.error || 'That didn’t save. Please try again.');
    setState('ask');
  }

  if (state === 'thanks') {
    return <p className="mt-8 text-[15px]" role="status" style={{ color: '#B5B2AC' }}>Thank you for telling us.</p>;
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); if (answer.trim()) void send(answer); }} className="mt-8 rounded-2xl p-5 text-left"
      style={{ background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.08)' }}>
      <label htmlFor="salah-question" className="block text-[17px] leading-snug mb-1" style={{ color: '#F0E8D8' }}>
        What do you find hard about salah, if anything?
      </label>
      <p id="salah-question-note" className="text-[14px] leading-relaxed mb-3" style={{ color: '#9A9893' }}>It can be anything, not only the words. Skip it if you like.</p>
      <textarea id="salah-question" aria-describedby="salah-question-note" value={answer} onChange={(e) => setAnswer(e.target.value)} rows={2} maxLength={1000}
        className="block w-full px-4 py-3 rounded-xl text-base bg-white/[0.04] border border-white/10 focus:border-[rgba(212,162,70,0.5)] outline-none resize-y" style={{ color: '#EDEDEC' }} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-3">
        <button disabled={state === 'sending' || !answer.trim()} className="h-11 px-5 rounded-xl font-semibold text-[15px] disabled:opacity-50" style={{ border: '1px solid rgba(212,162,70,.45)', color: GOLD }}>
          {state === 'sending' ? 'Sending…' : 'Send'}
        </button>
        <button type="button" disabled={state === 'sending'} onClick={() => void send(null)} className="h-11 text-[14px] underline underline-offset-4 disabled:opacity-50" style={{ color: '#A09F9B' }}>
          Nothing is hard for me
        </button>
      </div>
      {error && <p className="mt-3 text-sm" role="alert" style={{ color: '#F87171' }}>{error}</p>}
      <p className="mt-3 text-[12px] leading-relaxed" style={{ color: '#6E6B66' }}>Only QuRoots reads this. It is saved without your name or email.</p>
    </form>
  );
}
