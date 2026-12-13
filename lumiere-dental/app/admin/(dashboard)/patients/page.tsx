import { requireOwner } from "../../../lib/auth";
import { LoadError } from "../../components/ui";
import PatientsClient, { type Patient } from "./patients-client";

export const metadata = { title: "Patients" };
export const instant = false;

export default async function PatientsPage() {
  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("patients")
    .select(`
      id,
      full_name,
      email,
      phone,
      created_at,
      appointments (
        id,
        starts_at,
        status,
        treatment:treatments(name),
        dentist:dentists(full_name)
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Patients load failed:", error.message);
    return <LoadError what="patients" />;
  }

  return (
    <PatientsClient
      initialPatients={(data ?? []) as Patient[]}
    />
  );
}