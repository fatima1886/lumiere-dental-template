import { requireOwner } from "../../lib/auth";
import { signOut } from "../actions";

export const metadata = { title: "Overview | Clinic Admin" };

// Private page: it always waits for the login check, so it may load normally.
export const instant = false;
// TEMPORARY page: it proves login works. Stage A replaces it with the real dashboard.
export default async function AdminHomePage() {
  const { user } = await requireOwner();

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-2xl border border-line bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold">You are signed in</h1>
        <p className="mt-2 text-muted">
          Signed in as <strong className="text-ink">{user.email}</strong>. The dashboard is built in
          the next stage.
        </p>
        <form action={signOut} className="mt-6">
          <button
            type="submit"
            className="rounded-lg border border-line bg-white px-4 py-2 font-medium text-ink hover:bg-surface"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}