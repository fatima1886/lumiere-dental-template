import { clinic } from "@/config/clinic";
import { requireOwner } from "../../lib/auth";
import { AdminShell } from "../components/AdminShell";
import { io } from "next/cache";

/**
 * The frame around every private page (sidebar, top bar). The owner check runs
 * on the server before anything is shown. Each page and server action also
 * checks again, because Next.js does not re-run a layout on every page change.
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    await io();
  const { user, supabase } = await requireOwner();

  // Runs as the owner, so Row Level Security allows only the owner's own row.
  const { data: profile } = await supabase
    .from("owner_profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <AdminShell
      clinicName={clinic.name}
      ownerName={profile?.full_name?.trim() ?? ""}
      ownerEmail={user.email ?? ""}
    >
      {children}
    </AdminShell>
  );
}