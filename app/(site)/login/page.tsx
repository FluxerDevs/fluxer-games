import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { authConfig, isFluxerLoginConfigured } from '@/app/lib/auth/config';
import { safeNextPath } from '@/app/lib/auth/dal';
import { getCurrentUser } from '@/app/lib/auth/session';
import { buttonClass, inputClass, PageShell, PageTitle } from '@/app/components/ui';

export const metadata: Metadata = {
  title: 'Sign in · Fluxer Gaming',
  robots: { index: false, follow: false },
};

const errors: Record<string, string> = {
  cancelled: 'Sign-in was cancelled.',
  expired: 'That sign-in link expired. Please try again.',
  failed: "Fluxer didn't let us sign you in. Please try again.",
  not_configured: "Sign-in isn't set up on this server yet.",
};

export default async function LoginPage(props: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await props.searchParams;
  const nextPath = safeNextPath(next);

  if (await getCurrentUser()) redirect(nextPath);

  return (
    <PageShell>
      <PageTitle intro="Sign in with your Fluxer account to submit a community or open the moderation tools. We only read your Fluxer username and user ID.">
        Sign in
      </PageTitle>

      {error && errors[error] && (
        <p role="alert" className="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {errors[error]}
        </p>
      )}

      <a
        href={`/auth/fluxer?next=${encodeURIComponent(nextPath)}`}
        aria-disabled={!isFluxerLoginConfigured()}
        className={`${buttonClass.primary} mt-8 h-12 px-7`}
      >
        Sign in with Fluxer
      </a>

      {authConfig.devLogin && (
        <form action="/auth/dev" method="get" className="mt-12 max-w-sm rounded-2xl border border-dashed border-amber-300/30 p-5">
          <p className="text-sm font-medium text-amber-100">Development sign-in</p>
          <p className="mt-1 text-xs text-white/55">Only shown because DEV_LOGIN=1 outside production.</p>
          <input type="hidden" name="next" value={nextPath} />
          <label className="mt-4 block text-sm text-white/80">
            Fluxer user ID
            <input name="id" required inputMode="numeric" className={inputClass} />
          </label>
          <label className="mt-3 block text-sm text-white/80">
            Username
            <input name="username" className={inputClass} />
          </label>
          <button className={`${buttonClass.secondary} mt-4`}>Sign in</button>
        </form>
      )}
    </PageShell>
  );
}
