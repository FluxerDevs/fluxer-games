import type { Metadata } from 'next';
import Link from 'next/link';
import ConfirmButton from '@/app/components/ConfirmButton';
import { buttonClass, formatDate, PageShell, PageTitle, StatusBadge, TagList } from '@/app/components/ui';
import { requireUser } from '@/app/lib/auth/dal';
import { listBySubmitter } from '@/app/lib/communities';
import { withdrawCommunity } from '../../communities/actions';

export const metadata: Metadata = {
  title: 'My submissions · Fluxer Gaming',
  robots: { index: false, follow: false },
};

const notices: Record<string, string> = {
  submitted: 'Thanks. Your community is waiting for a moderator to review it.',
  updated: 'Saved. Your changes are waiting for a moderator to review them.',
};

export default async function MySubmissionsPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser('/account/submissions');
  const params = await props.searchParams;
  const notice = Object.keys(notices).find((key) => params[key]);
  const submissions = listBySubmitter(user.id);

  return (
    <PageShell>
      <PageTitle intro="Communities you've sent in, and what moderators decided.">My submissions</PageTitle>

      {notice && (
        <p role="status" className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          {notices[notice]}
        </p>
      )}

      <Link href="/communities/submit" className={`${buttonClass.primary} mt-6`}>
        Submit a community
      </Link>

      {submissions.length === 0 ? (
        <p className="mt-10 text-sm text-white/60">You haven&apos;t submitted anything yet.</p>
      ) : (
        <ul className="mt-10 space-y-4">
          {submissions.map((community) => (
            <li key={community.id} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-lg font-semibold text-white">{community.name}</h2>
                <StatusBadge status={community.status} />
              </div>
              <p className="mt-1 text-sm leading-6 text-white/65">{community.description}</p>
              <p className="mt-1 text-xs text-white/45">
                {community.inviteUrl} · updated {formatDate(community.updatedAt)}
              </p>
              <TagList tags={community.tags} />

              {community.status === 'rejected' && community.rejectionReason && (
                <p className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-100">
                  <span className="font-medium">Reason:</span> {community.rejectionReason}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/account/submissions/${community.id}/edit`} className={buttonClass.small}>
                  Edit
                </Link>
                <form action={withdrawCommunity.bind(null, community.id)}>
                  <ConfirmButton
                    className={buttonClass.danger}
                    message={`Withdraw "${community.name}"? This deletes the submission.`}
                  >
                    {community.status === 'approved' ? 'Remove listing' : 'Withdraw'}
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
