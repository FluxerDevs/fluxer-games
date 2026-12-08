'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export type NavUser = {
  username: string;
  isModerator: boolean;
  isAdmin: boolean;
};

const itemClass =
  'block w-full rounded-lg px-3 py-2 text-left text-sm text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

export default function AccountMenu({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const ref = useRef<HTMLDivElement>(null);

  // Close the menu after navigating.
  if (open && openedAt !== pathname) setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!user) {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(pathname)}`}
        aria-label="Sign in"
        className="inline-flex h-10 min-w-10 items-center justify-center rounded-full text-sm font-medium whitespace-nowrap text-white/70 transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:px-4"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5 sm:hidden">
          <path d="M10 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0H3Z" />
        </svg>
        <span className="hidden sm:inline">Sign in</span>
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account: ${user.username}`}
        onClick={() => {
          setOpenedAt(pathname);
          setOpen((value) => !value);
        }}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/12 font-display text-sm font-bold uppercase text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        {user.username.slice(0, 1)}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-12 w-56 rounded-2xl border border-white/12 bg-[#14123a] p-1.5 shadow-[0_16px_50px_rgba(0,0,0,0.5)]"
        >
          <p className="truncate px-3 pb-2 pt-1.5 text-xs text-white/50">Signed in as {user.username}</p>
          <Link role="menuitem" href="/account/submissions" className={itemClass}>
            My submissions
          </Link>
          {user.isModerator && (
            <Link role="menuitem" href="/mod" className={itemClass}>
              Moderation
            </Link>
          )}
          {user.isAdmin && (
            <Link role="menuitem" href="/admin" className={itemClass}>
              Admin
            </Link>
          )}
          <form action="/auth/logout" method="post">
            <button role="menuitem" className={itemClass}>
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
