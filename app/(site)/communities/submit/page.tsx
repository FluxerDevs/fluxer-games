import type { Metadata } from 'next';
import CommunityForm from '@/app/components/CommunityForm';
import { PageShell, PageTitle } from '@/app/components/ui';
import { requireUser } from '@/app/lib/auth/dal';
import { submitCommunity } from '../actions';

export const metadata: Metadata = {
  title: 'Submit a community · Fluxer Gaming',
  robots: { index: false, follow: false },
};

export default async function SubmitCommunityPage() {
  const user = await requireUser('/communities/submit');

  return (
    <PageShell>
      <PageTitle intro="Moderators review every submission before it's listed. You can follow it under My submissions.">
        Submit your community
      </PageTitle>
      {user.blocked ? (
        <p className="mt-8 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          Your account can&apos;t submit communities. Contact a moderator if you think this is a mistake.
        </p>
      ) : (
        <CommunityForm action={submitCommunity} submitLabel="Send for review" />
      )}
    </PageShell>
  );
}
