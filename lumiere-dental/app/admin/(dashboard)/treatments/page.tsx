import { Suspense } from "react";
import { connection } from "next/server";
import { requireOwner } from "../../../lib/auth";
import { LoadError } from "../../components/ui";
import TreatmentsClient, {
  type Treatment,
} from "./treatments-client";

export const metadata = { title: "Treatments" };
export const instant = false;

function TreatmentsLoading() {
  return (
    <div className="rounded-xl border border-line bg-white p-6 text-sm text-muted">
      Loading treatments...
    </div>
  );
}

export default function TreatmentsPage() {
  return (
    <Suspense fallback={<TreatmentsLoading />}>
      <TreatmentsContent />
    </Suspense>
  );
}

async function TreatmentsContent() {
  await connection();

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("treatments")
    .select(`
      id,
      slug,
      name,
      short_description,
      intro,
      image_path,
      duration_minutes,
      reasons,
      procedure_steps,
      benefits,
      considerations,
      faqs,
      is_published,
      sort_order,
      created_at,
      updated_at
    `)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Treatments load failed:", error.message);
    return <LoadError what="treatments" />;
  }

  return (
    <TreatmentsClient
      initialTreatments={(data ?? []) as Treatment[]}
    />
  );
}