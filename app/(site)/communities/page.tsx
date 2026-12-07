import type { Metadata } from 'next';
import communitiesData from '@/communities.json';

type Community = {
  name: string;
  description: string;
  invite: string;
  tags?: string[];
};

const communities = communitiesData as Community[];

export const metadata: Metadata = {
  title: 'Other gaming communities · Fluxer Gaming',
  description: 'Other gaming communities on Fluxer.',
};

export default function CommunitiesPage() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16 pt-32 sm:px-10">
      <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
        Other gaming communities
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-7 text-white/70">
        More gaming servers on Fluxer, if you&apos;re after a specific game or a different crowd.
      </p>

      {communities.length === 0 ? (
        <p className="mt-12 rounded-2xl border border-dashed border-white/15 px-5 py-8 text-center text-sm text-white/60">
          No communities listed yet.
        </p>
      ) : (
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {communities.map((community) => (
            <li key={community.invite}>
              <a
                href={community.invite}
                target="_blank"
                rel="noopener noreferrer"
                className="block h-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 transition-colors hover:border-white/25 hover:bg-white/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <h2 className="font-display text-lg font-semibold text-white">{community.name}</h2>
                <p className="mt-1 text-sm leading-6 text-white/65">{community.description}</p>
                {community.tags && community.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {community.tags.map((tag) => (
                      <li key={tag} className="rounded-full bg-white/8 px-2 py-0.5 text-xs text-white/60">
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}
              </a>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
