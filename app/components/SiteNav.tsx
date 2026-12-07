'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { INVITE_URL } from '@/app/lib/site';
import AccountMenu, { type NavUser } from './AccountMenu';

const linkBase =
  'inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-4';

const pageLinks = [
  { href: '/communities', label: 'Other communities', shortLabel: 'Communities', soon: false },
  { href: '/my-gaming', label: 'My gaming', shortLabel: 'My gaming', soon: true },
];

export default function SiteNav({ user }: { user: NavUser | null }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full border border-white/12 bg-[#14123a]/80 p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-md"
    >
      <ul className="flex items-center gap-1">
        <li>
          <a
            href={INVITE_URL}
            className={`${linkBase} bg-[#4440d8] text-white hover:bg-[#5b57e3]`}
          >
            <span className="sm:hidden">Join</span>
            <span className="hidden sm:inline">Join the community</span>
          </a>
        </li>
        {pageLinks.map((link) => {
          const active = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`${linkBase} ${
                  active ? 'bg-white/12 text-white' : 'text-white/70 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="sm:hidden">{link.shortLabel}</span>
                <span className="hidden sm:inline">{link.label}</span>
                {link.soon && (
                  <span className="hidden rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/60 sm:inline">
                    Soon
                  </span>
                )}
              </Link>
            </li>
          );
        })}
        <li className="ml-0.5 border-l border-white/10 pl-1.5">
          <AccountMenu user={user} />
        </li>
      </ul>
    </nav>
  );
}
