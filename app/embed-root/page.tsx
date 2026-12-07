import type { Metadata } from 'next';
import { INVITE_URL, SITE_DESCRIPTION, SITE_IMAGE, SITE_NAME, SITE_URL } from '@/app/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: INVITE_URL,
    siteName: SITE_NAME,
    images: [{ url: SITE_IMAGE, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [SITE_IMAGE],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function EmbedRootPage() {
  return (
    <main>
      <p>
        {SITE_NAME} preview. Continue to <a href={INVITE_URL}>{INVITE_URL}</a>.
      </p>
    </main>
  );
}
