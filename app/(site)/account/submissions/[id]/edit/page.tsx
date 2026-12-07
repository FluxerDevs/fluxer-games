import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CommunityForm from '@/app/components/CommunityForm';
import { PageShell, PageTitle } from '@/app/components/ui';
import { requireUser } from '@/app/lib/auth/dal';
import { getCommunity, parseId, toFormValues } from '@/app/lib/communities';
import { updateOwnCommunity } from '../../../../communities/actions';

export const metadata: Metadata = {
  title: 'Edit submission · Fluxer Gaming',
  robots: { index: false, follow: false },
};

export default async function EditSubmissionPage(props: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await props.params;
  const user = await requireUser(`/account/submissions/${rawId}/edit`);
  const id = parseId(rawId);
  const community = id ? getCommunity(id) : undefined;
  if (!id || !community || community.submittedBy !== user.id) notFound();

  return (
    <PageShell>
      <PageTitle>Edit {community.name}</PageTitle>
      <CommunityForm
        action={updateOwnCommunity.bind(null, id)}
        initialValues={toFormValues(community)}
        submitLabel="Save and send for review"
        note={
          community.status === 'approved'
            ? 'Saving sends this back to review. It will be hidden from the list until a moderator approves it again.'
            : 'Saving sends this back to review.'
        }
      />
    </PageShell>
  );
}
