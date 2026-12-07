import SiteNav from '@/app/components/SiteNav';

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteNav />
      <div className="relative flex flex-1 flex-col bg-[radial-gradient(ellipse_at_top,rgba(100,95,255,0.22),transparent_55%)]">
        {children}
      </div>
    </>
  );
}
