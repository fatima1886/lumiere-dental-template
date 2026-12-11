"use client";

import { useActionState, useState } from "react";
import { updatePassword, type ResetState } from "./actions";
import { errorBoxClass, inputClass, labelClass, primaryButtonClass } from "../components/styles";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<ResetState, FormData>(updatePassword, {});
  const [show, setShow] = useState(false);

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <p role="alert" className={errorBoxClass}>
          {state.error}
        </p>
      ) : null}

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className={labelClass}>
            New password
          </label>
          <button
            type="button"
            onClick={() => setShow((value) => !value)}
            aria-pressed={show}
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            {show ? "Hide" : "Show"}
          </button>
        </div>
        <input
          id="password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={72}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-muted">At least 10 characters.</p>
      </div>

      <div>
        <label htmlFor="confirm" className={labelClass}>
          Confirm new password
        </label>
        <input
          id="confirm"
          name="confirm"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={72}
          className={inputClass}
        />
      </div>

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}