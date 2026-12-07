import type { Metadata } from 'next';
import { desc, eq, inArray } from 'drizzle-orm';
import AddModeratorForm from '@/app/components/AddModeratorForm';
import ConfirmButton from '@/app/components/ConfirmButton';
import { buttonClass, formatDate, NoAccess, PageShell, PageTitle } from '@/app/components/ui';
import { authConfig } from '@/app/lib/auth/config';
import { getAdmin } from '@/app/lib/auth/dal';
import { auditLog, db, users } from '@/app/lib/db';
import { setUserBlocked } from '../mod/actions';
import { removeModerator } from './actions';

export const metadata: Metadata = {
  title: 'Admin · Fluxer Gaming',
  robots: { index: false, follow: false },
};

function Section({ title, intro, children }: { title: string; intro?: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl font-semibold text-white">{title}</h2>
      {intro && <p className="mt-1 text-sm text-white/60">{intro}</p>}
      {children}
    </section>
  );
}

const rowClass = 'flex flex-wrap items-center justify-between gap-3 px-4 py-3';
const listClass = 'mt-4 divide-y divide-white/8 rounded-2xl border border-white/10 bg-white/5';

export default async function AdminPage() {
  const admin = await getAdmin('/admin');
  if (!admin) return <NoAccess />;

  const moderators = db.select().from(users).where(eq(users.role, 'moderator')).orderBy(users.username).all();
  const blocked = db.select().from(users).where(eq(users.blocked, true)).orderBy(users.username).all();
  const adminIds = [...authConfig.adminIds];
  const adminUsers = adminIds.length ? db.select().from(users).where(inArray(users.id, adminIds)).all() : [];
  const log = db.select().from(auditLog).orderBy(desc(auditLog.id)).limit(100).all();

  const actorIds = [...new Set(log.map((entry) => entry.actorId))];
  const names = new Map(
    (actorIds.length ? db.select().from(users).where(inArray(users.id, actorIds)).all() : []).map((u) => [
      u.id,
      u.username ?? u.id,
    ]),
  );

  return (
    <PageShell wide>
      <PageTitle intro="Manage who can moderate, and see what's been done.">Admin</PageTitle>

      <Section title="Moderators" intro="Moderators review community submissions and can block submitters.">
        <AddModeratorForm />
        {moderators.length === 0 ? (
          <p className="mt-4 text-sm text-white/55">No moderators yet.</p>
        ) : (
          <ul className={listClass}>
            {moderators.map((user) => (
              <li key={user.id} className={rowClass}>
                <div>
                  <p className="text-sm font-medium text-white">{user.username ?? 'Not signed in yet'}</p>
                  <p className="text-xs text-white/50">
                    {user.id}
                    {user.lastLoginAt && ` · last sign-in ${formatDate(user.lastLoginAt)}`}
                  </p>
                </div>
                <form action={removeModerator.bind(null, user.id)}>
                  <ConfirmButton
                    className={buttonClass.danger}
                    message={`Remove ${user.username ?? user.id} as a moderator?`}
                  >
                    Remove
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Admins" intro="Set by ADMIN_FLUXER_IDS on the server. Change them there.">
        <ul className={listClass}>
          {adminIds.map((id) => (
            <li key={id} className={rowClass}>
              <div>
                <p className="text-sm font-medium text-white">
                  {adminUsers.find((u) => u.id === id)?.username ?? 'Not signed in yet'}
                  {id === admin.id && <span className="ml-2 text-xs text-white/45">(you)</span>}
                </p>
                <p className="text-xs text-white/50">{id}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Blocked users" intro="Blocked users can sign in but can't submit or edit communities.">
        {blocked.length === 0 ? (
          <p className="mt-4 text-sm text-white/55">Nobody is blocked.</p>
        ) : (
          <ul className={listClass}>
            {blocked.map((user) => (
              <li key={user.id} className={rowClass}>
                <div>
                  <p className="text-sm font-medium text-white">{user.username ?? 'Unknown'}</p>
                  <p className="text-xs text-white/50">{user.id}</p>
                </div>
                <form action={setUserBlocked.bind(null, user.id, false)}>
                  <button className={buttonClass.small}>Unblock</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Audit log" intro="The last 100 actions.">
        {log.length === 0 ? (
          <p className="mt-4 text-sm text-white/55">Nothing yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-white/5 text-xs uppercase tracking-wide text-white/50">
                <tr>
                  <th className="px-4 py-2.5 font-medium">When</th>
                  <th className="px-4 py-2.5 font-medium">Who</th>
                  <th className="px-4 py-2.5 font-medium">Action</th>
                  <th className="px-4 py-2.5 font-medium">Target</th>
                  <th className="px-4 py-2.5 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {log.map((entry) => (
                  <tr key={entry.id} className="text-white/75">
                    <td className="whitespace-nowrap px-4 py-2.5 text-white/55">
                      {entry.createdAt.toISOString().slice(0, 16).replace('T', ' ')}
                    </td>
                    <td className="px-4 py-2.5">{names.get(entry.actorId) ?? entry.actorId}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{entry.action}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{entry.target}</td>
                    <td className="max-w-xs truncate px-4 py-2.5" title={entry.details ?? undefined}>
                      {entry.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </PageShell>
  );
}
