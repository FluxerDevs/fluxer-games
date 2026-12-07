import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { buttonClass, PageShell, PageTitle, TagList } from '@/app/components/ui';
import { getCurrentUser } from '@/app/lib/auth/session';
import { listApproved } from '@/app/lib/communities';

export const metadata: Metadata = {
  title: 'Other gaming communities · Fluxer Gaming',
  description: 'Other gaming communities on Fluxer.',
};

export default async function CommunitiesPage() {
  await connection();
  const [communities, user] = [listApproved(), await getCurrentUser()];

  return (
    <PageShell wide>
      <PageTitle intro="More gaming servers on Fluxer, if you're after a specific game or a different crowd.">
        Other gaming communities
      </PageTitle>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/communities/submit" className={buttonClass.primary}>
          Submit your community
        </Link>
        {user && (
          <Link href="/account/submissions" className={buttonClass.secondary}>
            My submissions
          </Link>
        )}
      </div>

      {communities.length === 0 ? (
        <p className="mt-12 rounded-2xl border border-dashed border-white/15 px-5 py-8 text-center text-sm text-white/60">
          No communities listed yet.
        </p>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {communities.map((community) => (
            <li key={community.id}>
              <a
                href={community.inviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition-colors hover:border-white/25 hover:bg-white/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <h2 className="font-display text-lg font-semibold text-white">{community.name}</h2>
                <p className="mt-1 text-sm leading-6 text-white/65">{community.description}</p>
                <TagList tags={community.tags} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}
