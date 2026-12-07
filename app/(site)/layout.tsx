import SiteNav from '@/app/components/SiteNav';
import { getCurrentUser } from '@/app/lib/auth/session';

export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  const navUser = user
    ? { username: user.username ?? user.id, isModerator: user.isModerator, isAdmin: user.isAdmin }
    : null;

  return (
    <>
      <SiteNav user={navUser} />
      <div className="relative flex flex-1 flex-col bg-[radial-gradient(ellipse_at_top,rgba(100,95,255,0.22),transparent_55%)]">
        {children}
      </div>
    </>
  );
}
