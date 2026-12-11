"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type ForgotState } from "./actions";
import {
  errorBoxClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  successBoxClass,
} from "../components/styles";

export function ForgotPasswordForm({ linkProblem }: { linkProblem: boolean }) {
  const [state, formAction, pending] = useActionState<ForgotState, FormData>(
    requestPasswordReset,
    {},
  );

  if (state.sent) {
    return (
      <div className="space-y-4">
        <p role="status" className={successBoxClass}>
          If that email belongs to an account, we have sent a link to reset the password. Check
          your inbox (and spam folder).
        </p>
        <p className="text-center text-sm">
          <Link href="/admin/login" className="text-brand-700 hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {linkProblem && !state.error ? (
        <p role="alert" className={errorBoxClass}>
          That reset link is invalid or has expired. Please request a new one.
        </p>
      ) : null}
      {state.error ? (
        <p role="alert" className={errorBoxClass}>
          {state.error}
        </p>
      ) : null}

      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className={inputClass}
        />
      </div>

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Sending…" : "Send reset link"}
      </button>

      <p className="text-center text-sm">
        <Link href="/admin/login" className="text-brand-700 hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}