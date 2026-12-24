'use client';

const GOLD = '#D4A246';

// Calendar times are written in UTC: 20261225T143000Z
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/**
 * "Put day N in my calendar": a calendar file for this time tomorrow, with a reminder and a link
 * back to the lesson. Nothing is sent and no email is needed, so it works for people who never
 * confirm an email. Phones open it straight in their calendar app.
 */
export function CalendarReminder({ next }: { next: number }) {
  const add = () => {
    const start = new Date(Date.now() + 24 * 60 * 60 * 1000);
    start.setSeconds(0, 0);
    const end = new Date(start.getTime() + 10 * 60 * 1000);
    const url = `https://quroots.com/salah/${next}`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//QuRoots//Salah path//EN',
      'BEGIN:VEVENT',
      `UID:quroots-salah-day-${next}-${start.getTime()}@quroots.com`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:QuRoots: day ${next} of your salah`,
      `DESCRIPTION:Five minutes to understand more of what you say in prayer. ${url}`,
      `URL:${url}`,
      'BEGIN:VALARM',
      'TRIGGER:PT0M',
      'ACTION:DISPLAY',
      `DESCRIPTION:Day ${next} of your salah is waiting`,
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = href;
    a.download = `quroots-day-${next}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(href), 10_000);
  };

  return (
    <button onClick={add} className="mt-5 text-[15px] underline underline-offset-4" style={{ color: GOLD }}>
      Put day {next} in my calendar for this time tomorrow
    </button>
  );
}
