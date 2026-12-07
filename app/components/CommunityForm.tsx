'use client';

import { useActionState } from 'react';
import type { CommunityFormState, CommunityFormValues } from '@/app/lib/communities';
import { buttonClass, inputClass } from './ui';

type Props = {
  action: (state: CommunityFormState, formData: FormData) => Promise<CommunityFormState>;
  initialValues?: CommunityFormValues;
  submitLabel: string;
  note?: string;
};

const empty: CommunityFormValues = { name: '', description: '', inviteUrl: '', tags: '' };

export default function CommunityForm({ action, initialValues = empty, submitLabel, note }: Props) {
  const [state, formAction, pending] = useActionState(action, { values: initialValues });
  const values = state.values ?? initialValues;
  const errors = state.errors ?? {};

  const field = (name: keyof CommunityFormValues) => ({
    id: name,
    name,
    defaultValue: values[name],
    'aria-invalid': Boolean(errors[name]) || undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  const error = (name: keyof CommunityFormValues) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-1.5 text-sm text-red-200">
        {errors[name]}
      </p>
    );

  // key resets the uncontrolled inputs to the values the server sent back.
  return (
    <form action={formAction} key={JSON.stringify(values)} className="mt-10 max-w-xl space-y-6" noValidate>
      {errors.form && (
        <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          {errors.form}
        </p>
      )}

      <div>
        <label htmlFor="name" className="text-sm font-medium text-white/90">
          Community name
        </label>
        <input {...field('name')} maxLength={60} className={inputClass} />
        {error('name')}
      </div>

      <div>
        <label htmlFor="description" className="text-sm font-medium text-white/90">
          Description
        </label>
        <p className="text-xs text-white/50">What do people play or do there? 20 to 280 characters.</p>
        <textarea {...field('description')} rows={4} maxLength={280} className={inputClass} />
        {error('description')}
      </div>

      <div>
        <label htmlFor="inviteUrl" className="text-sm font-medium text-white/90">
          Fluxer invite link
        </label>
        <input {...field('inviteUrl')} placeholder="https://fluxer.gg/AbCd1234" inputMode="url" className={inputClass} />
        {error('inviteUrl')}
      </div>

      <div>
        <label htmlFor="tags" className="text-sm font-medium text-white/90">
          Tags <span className="font-normal text-white/50">(optional)</span>
        </label>
        <p className="text-xs text-white/50">Up to 5, separated by commas. For example: FPS, EU, Casual</p>
        <input {...field('tags')} className={inputClass} />
        {error('tags')}
      </div>

      {note && <p className="text-sm text-white/55">{note}</p>}

      <button disabled={pending} className={`${buttonClass.primary} h-12 px-7`}>
        {pending ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
