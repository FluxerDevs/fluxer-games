import Link from 'next/link';

export const buttonClass = {
  primary:
    'inline-flex h-10 items-center justify-center rounded-full bg-[#4440d8] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#5b57e3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50',
  secondary:
    'inline-flex h-10 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-medium text-white/85 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50',
  danger:
    'inline-flex h-9 items-center justify-center rounded-full border border-red-400/30 px-4 text-sm font-medium text-red-200 transition-colors hover:bg-red-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300 disabled:opacity-50',
  small:
    'inline-flex h-9 items-center justify-center rounded-full border border-white/15 px-4 text-sm font-medium text-white/85 transition-colors hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50',
};

export const inputClass =
  'mt-1.5 block w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40';

export function PageShell({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <main className={`mx-auto w-full ${wide ? 'max-w-5xl' : 'max-w-3xl'} flex-1 px-6 pb-16 pt-32 sm:px-10`}>
      {children}
    </main>
  );
}

export function PageTitle({ children, intro }: { children: React.ReactNode; intro?: React.ReactNode }) {
  return (
    <>
      <h1 className="font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">{children}</h1>
      {intro && <p className="mt-4 max-w-2xl text-base leading-7 text-white/70">{intro}</p>}
    </>
  );
}

export function NoAccess() {
  return (
    <PageShell>
      <PageTitle intro="Your account doesn't have access to this page.">No access</PageTitle>
      <Link href="/" className={`${buttonClass.secondary} mt-8`}>
        Back to the home page
      </Link>
    </PageShell>
  );
}

const statusStyles = {
  pending: 'bg-amber-400/15 text-amber-200',
  approved: 'bg-emerald-400/15 text-emerald-200',
  rejected: 'bg-red-400/15 text-red-200',
} as const;

const statusLabels = { pending: 'Pending review', approved: 'Approved', rejected: 'Rejected' } as const;

export function StatusBadge({ status }: { status: keyof typeof statusStyles }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}

export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-white/8 px-2 py-0.5 text-xs text-white/60">
          {tag}
        </li>
      ))}
    </ul>
  );
}

export const formatDate = (date: Date | null) =>
  date ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
