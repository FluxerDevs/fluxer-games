import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CommunityForm from '@/app/components/CommunityForm';
import { NoAccess, PageShell, PageTitle } from '@/app/components/ui';
import { getModerator } from '@/app/lib/auth/dal';
import { getCommunity, parseId, toFormValues } from '@/app/lib/communities';
import { updateCommunityAsModerator } from '../../actions';

export const metadata: Metadata = {
  title: 'Edit submission · Moderation',
  robots: { index: false, follow: false },
};

export default async function ModEditPage(props: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await props.params;
  const moderator = await getModerator(`/mod/${rawId}/edit`);
  if (!moderator) return <NoAccess />;

  const id = parseId(rawId);
  const community = id ? getCommunity(id) : undefined;
  if (!id || !community) notFound();

  return (
    <PageShell>
      <PageTitle intro="Moderator edits keep the current status.">Edit {community.name}</PageTitle>
      <CommunityForm
        action={updateCommunityAsModerator.bind(null, id)}
        initialValues={toFormValues(community)}
        submitLabel="Save changes"
      />
    </PageShell>
  );
}
