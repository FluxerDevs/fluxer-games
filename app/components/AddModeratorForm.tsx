'use client';

import { useActionState } from 'react';
import { addModerator, type AddModeratorState } from '@/app/(site)/admin/actions';
import { buttonClass, inputClass } from './ui';

export default function AddModeratorForm() {
  const [state, formAction, pending] = useActionState<AddModeratorState, FormData>(addModerator, {});

  return (
    <form action={formAction} className="mt-4 max-w-md">
      <label htmlFor="userId" className="text-sm font-medium text-white/90">
        Add a moderator by Fluxer user ID
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="userId"
          name="userId"
          inputMode="numeric"
          required
          placeholder="1481534099783626844"
          aria-describedby="userId-message"
          className={inputClass.replace('mt-1.5 ', '')}
        />
        <button disabled={pending} className={`${buttonClass.primary} h-auto shrink-0`}>
          {pending ? 'Adding…' : 'Add'}
        </button>
      </div>
      <p id="userId-message" role="status" className="mt-1.5 min-h-5 text-sm">
        {state.error && <span className="text-red-200">{state.error}</span>}
        {state.success && <span className="text-emerald-200">{state.success}</span>}
      </p>
    </form>
  );
}
