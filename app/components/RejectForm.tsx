'use client';

import { useActionState, useState } from 'react';
import type { RejectState } from '@/app/(site)/mod/actions';
import { buttonClass, inputClass } from './ui';

export default function RejectForm({
  action,
}: {
  action: (state: RejectState, formData: FormData) => Promise<RejectState>;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(action, {});

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={buttonClass.danger}>
        Reject
      </button>
    );
  }

  return (
    <form action={formAction} className="w-full basis-full space-y-2 rounded-xl border border-red-400/20 p-3">
      <label className="block text-sm text-white/85">
        Reason (the submitter sees this)
        <textarea name="reason" rows={2} maxLength={500} required className={inputClass} autoFocus />
      </label>
      {state.error && <p className="text-sm text-red-200">{state.error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className={buttonClass.danger}>
          {pending ? 'Rejecting…' : 'Reject submission'}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={buttonClass.small}>
          Cancel
        </button>
      </div>
    </form>
  );
}
