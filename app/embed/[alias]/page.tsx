import type { Metadata } from 'next';
import { findRedirect, redirectDefaults, resolveValue } from '@/app/lib/redirects';
import { SITE_DESCRIPTION, SITE_IMAGE, SITE_NAME, SITE_URL } from '@/app/lib/site';

type Params = Promise<{ alias: string }>;

export async function generateMetadata(props: { params: Params }): Promise<Metadata> {
  const { alias } = await props.params;
  const entry = findRedirect(alias);

  if (!entry) {
    return { title: 'Not Found' };
  }

  const title = resolveValue(entry.title, redirectDefaults.title) || SITE_NAME;
  const description = resolveValue(entry.description, redirectDefaults.description) || SITE_DESCRIPTION;
  const image = resolveValue(entry.image, redirectDefaults.image) || SITE_IMAGE;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    openGraph: {
      type: 'website',
      title,
      description,
      url: entry.result,
      siteName: SITE_NAME,
      images: [{ url: image, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function EmbedAliasPage(props: { params: Params }) {
  const { alias } = await props.params;
  const entry = findRedirect(alias);

  if (!entry) {
    return (
      <main>
        <p>Link not found.</p>
      </main>
    );
  }

  return (
    <main>
      <p>
        {SITE_NAME} preview. Continue to <a href={entry.result}>{entry.result}</a>.
      </p>
    </main>
  );
}
