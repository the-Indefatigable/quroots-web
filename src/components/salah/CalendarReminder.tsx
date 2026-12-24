'use client';

import { useEffect, useState } from 'react';

const GOLD = '#D4A246';

/**
 * "Put day N in my calendar": opens a calendar event for this time tomorrow, with an alert and a
 * link back to the lesson. Nothing is sent and no email is needed, so it works for people who
 * never confirm an email.
 */
export function CalendarReminder({ next }: { next: number }) {
  // Worked out in the browser so "this time tomorrow" is the learner's own time.
  const [href, setHref] = useState<string | null>(null);
  useEffect(() => { setHref(`/api/salah/calendar?d=${next}&t=${Date.now() + 86_400_000}`); }, [next]);
  if (!href) return null;
  return (
    <a href={href} className="inline-block mt-5 text-[15px] underline underline-offset-4" style={{ color: GOLD }}>
      Put day {next} in my calendar for this time tomorrow
    </a>
  );
}
