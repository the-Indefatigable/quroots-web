import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Calendar times are written in UTC: 20261225T143000Z
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/**
 * GET ?d=<next day>&t=<start, ms since 1970>: a calendar file for the next salah lesson, with an
 * alert and a link back to it. Served from a route (not a blob) because phones, iPhones above
 * all, open a text/calendar response straight in their calendar app.
 */
export function GET(request: NextRequest) {
  const day = Number(request.nextUrl.searchParams.get('d'));
  const at = Number(request.nextUrl.searchParams.get('t'));
  const now = Date.now();
  if (!Number.isInteger(day) || day < 2 || day > 30) return new NextResponse('Bad day', { status: 400 });
  // Only times in the next few days, so the link can't make odd events.
  const start = new Date(Number.isFinite(at) && at > now && at < now + 3 * 86_400_000 ? at : now + 86_400_000);
  start.setUTCSeconds(0, 0);
  const end = new Date(start.getTime() + 10 * 60 * 1000);
  const url = `https://quroots.com/salah/${day}`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//QuRoots//Salah path//EN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:quroots-salah-day-${day}-${start.getTime()}@quroots.com`,
    `DTSTAMP:${stamp(new Date(now))}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:QuRoots: day ${day} of your salah`,
    `DESCRIPTION:Five minutes to understand more of what you say in prayer. ${url}`,
    `URL:${url}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:Day ${day} of your salah is waiting`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
  return new NextResponse(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="quroots-day-${day}.ics"`,
      'Cache-Control': 'no-store',
    },
  });
}
