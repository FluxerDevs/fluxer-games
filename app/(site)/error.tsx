'use client';

import Link from 'next/link';
import { buttonClass, PageShell, PageTitle } from '@/app/components/ui';

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <PageShell>
      <PageTitle intro="That didn't work. It may be a permissions problem, or the item may have changed in the meantime.">
        Something went wrong
      </PageTitle>
      {error.digest && <p className="mt-3 text-xs text-white/40">Error reference: {error.digest}</p>}
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className={buttonClass.primary}>
          Try again
        </button>
        <Link href="/" className={buttonClass.secondary}>
          Home
        </Link>
      </div>
    </PageShell>
  );
}
