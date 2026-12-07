import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My gaming · Fluxer Gaming',
  robots: { index: false, follow: false },
};

// Placeholder. The real page (choosing your games and what you're looking for) isn't built yet.
export default function MyGamingPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16 pt-32 sm:px-10">
      <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">My gaming</h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-white/70">
        Coming later: pick the games you play and what you&apos;re looking for.
      </p>
    </main>
  );
}
