import type { Metadata } from 'next';
import Link from 'next/link';
import ConfirmButton from '@/app/components/ConfirmButton';
import RejectForm from '@/app/components/RejectForm';
import { buttonClass, formatDate, NoAccess, PageShell, PageTitle, StatusBadge, TagList } from '@/app/components/ui';
import { getModerator } from '@/app/lib/auth/dal';
import { withRoles } from '@/app/lib/auth/session';
import { countByStatus, listForModeration } from '@/app/lib/communities';
import { communityStatuses, type CommunityStatus } from '@/app/lib/db';
import { approveCommunity, deleteCommunity, rejectCommunity, setUserBlocked } from './actions';

export const metadata: Metadata = {
  title: 'Moderation · Fluxer Gaming',
  robots: { index: false, follow: false },
};

const tabLabels: Record<CommunityStatus, string> = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' };

export default async function ModerationPage(props: { searchParams: Promise<{ status?: string }> }) {
  const moderator = await getModerator('/mod');
  if (!moderator) return <NoAccess />;

  const { status: rawStatus } = await props.searchParams;
  const status = communityStatuses.includes(rawStatus as CommunityStatus) ? (rawStatus as CommunityStatus) : 'pending';
  const counts = countByStatus();
  const rows = listForModeration(status);

  return (
    <PageShell wide>
      <PageTitle intro="Review community submissions. Approved communities appear on the Other communities page.">
        Moderation
      </PageTitle>

      <nav aria-label="Submission status" className="mt-8 flex gap-1 border-b border-white/10">
        {communityStatuses.map((tab) => (
          <Link
            key={tab}
            href={`/mod?status=${tab}`}
            aria-current={tab === status ? 'page' : undefined}
            className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm sm:px-4 font-medium transition-colors ${
              tab === status ? 'border-white text-white' : 'border-transparent text-white/55 hover:text-white'
            }`}
          >
            {tabLabels[tab]} <span className="ml-1 text-white/45">{counts[tab]}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="mt-10 text-sm text-white/60">
          {status === 'pending' ? 'Nothing waiting for review.' : `No ${tabLabels[status].toLowerCase()} submissions.`}
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {rows.map(({ community, submitter }) => {
            const submitterRoles = withRoles(submitter);
            const canBlock = !submitterRoles.isAdmin && (moderator.isAdmin || !submitterRoles.isModerator);
            return (
              <li key={community.id} className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-lg font-semibold text-white">{community.name}</h2>
                  <StatusBadge status={community.status} />
                </div>
                <p className="mt-1 text-sm leading-6 text-white/70">{community.description}</p>
                <a
                  href={community.inviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-sm text-[#a9a6ff] underline-offset-2 hover:underline"
                >
                  {community.inviteUrl}
                </a>
                <TagList tags={community.tags} />

                <p className="mt-3 text-xs text-white/50">
                  Submitted by {submitter.username ?? 'unknown'} ({submitter.id})
                  {submitter.blocked && <span className="ml-1 text-red-300">· blocked</span>} · updated{' '}
                  {formatDate(community.updatedAt)}
                </p>
                {community.status === 'rejected' && community.rejectionReason && (
                  <p className="mt-2 text-sm text-red-100/80">Reason given: {community.rejectionReason}</p>
                )}

                <div className="mt-4 flex flex-wrap items-start gap-2">
                  {community.status !== 'approved' && (
                    <form action={approveCommunity.bind(null, community.id)}>
                      <button className={buttonClass.primary + ' h-9'}>Approve</button>
                    </form>
                  )}
                  <Link href={`/mod/${community.id}/edit`} className={buttonClass.small}>
                    Edit
                  </Link>
                  <form action={deleteCommunity.bind(null, community.id)}>
                    <ConfirmButton className={buttonClass.small} message={`Delete "${community.name}" for good?`}>
                      Delete
                    </ConfirmButton>
                  </form>
                  {canBlock && (
                    <form action={setUserBlocked.bind(null, submitter.id, !submitter.blocked)}>
                      <ConfirmButton
                        className={buttonClass.small}
                        message={
                          submitter.blocked
                            ? `Let ${submitter.username ?? submitter.id} submit again?`
                            : `Block ${submitter.username ?? submitter.id} from submitting? Their existing listings stay as they are.`
                        }
                      >
                        {submitter.blocked ? 'Unblock submitter' : 'Block submitter'}
                      </ConfirmButton>
                    </form>
                  )}
                  {community.status !== 'rejected' && <RejectForm action={rejectCommunity.bind(null, community.id)} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </PageShell>
  );
}
