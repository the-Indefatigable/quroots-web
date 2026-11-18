import type { Metadata } from 'next';
import { SalahOverview } from '@/components/salah/SalahOverview';
import type { Overview } from '@/components/salah/useSalahProgress';
import { PATH, PATH_PRICE_CENTS, pathOffer } from '@/lib/salahPath';

export const metadata: Metadata = {
  title: 'Understand your salah in 30 days',
  description: 'Learn the 110 Arabic roots behind Al-Fatiha and the short surahs you pray with, two or three a day. In 30 days you understand every word of your salah. The first week is free, then $29 once.',
  openGraph: {
    title: 'Understand every word of your salah in 30 days',
    description: 'Al-Fatiha and the short surahs you pray with, word by word, two or three roots a day. The first week is free.',
    url: 'https://quroots.com/salah',
    siteName: 'QuRoots',
  },
  alternates: { canonical: 'https://quroots.com/salah' },
};

// What every visitor sees before the browser checks their access: day titles and progress
// figures only (the same fields /api/salah returns), never the content of a paid day.
function initialOverview(): Overview {
  return {
    access: false,
    signedIn: false,
    checkoutEnabled: true,
    priceCents: PATH_PRICE_CENTS,
    offer: pathOffer(),
    totals: PATH.totals,
    days: PATH.days.map((d) => ({
      day: d.day, title: d.title, free: d.free, pctSalah: d.pctSalah,
      rootCount: d.roots.length, lineCount: d.unlocked.length, locked: !d.free,
    })),
  };
}

export default function SalahPage() {
  return <SalahOverview initial={initialOverview()} />;
}
