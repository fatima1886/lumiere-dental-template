
"use server";
import { updateTag } from "next/cache";
import { revalidatePath } from "next/cache";
import { requireOwner } from "../../../lib/auth";

export type TreatmentInput = {
  id?: string;
  name: string;
  slug: string;
  short_description: string;
  intro: string;
  image_path: string;
  duration_minutes: number;
  reasons: string[];
  procedure_steps: string[];
  benefits: string[];
  considerations: string[];
  faqs: { question: string; answer: string }[];
  is_published: boolean;
  sort_order: number;
};

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function validateTreatment(input: TreatmentInput) {
  if (
    !input.name ||
    input.name.trim().length < 2 ||
    input.name.trim().length > 120
  ) {
    return "Treatment name must be between 2 and 120 characters.";
  }

  if (!SLUG.test(input.slug)) {
    return "Use a valid URL slug, such as teeth-cleaning.";
  }

  if (
    !Number.isInteger(input.duration_minutes) ||
    input.duration_minutes < 5 ||
    input.duration_minutes > 480
  ) {
    return "Duration must be between 5 and 480 minutes.";
  }

  if (
    !Number.isInteger(input.sort_order) ||
    input.sort_order < 0
  ) {
    return "Display order must be zero or greater.";
  }

  if (
    input.short_description.length > 1000 ||
    input.intro.length > 10000 ||
    input.image_path.length > 2000
  ) {
    return "One or more text fields are too long.";
  }

  if (
    !Array.isArray(input.reasons) ||
    !Array.isArray(input.procedure_steps) ||
    !Array.isArray(input.benefits) ||
    !Array.isArray(input.considerations) ||
    !Array.isArray(input.faqs)
  ) {
    return "Invalid treatment details.";
  }

  if (
    input.faqs.some(
      (faq) =>
        typeof faq.question !== "string" ||
        typeof faq.answer !== "string"
    )
  ) {
    return "Invalid FAQ details.";
  }

  return null;
}

function treatmentValues(input: TreatmentInput) {
  return {
    name: input.name.trim(),
    slug: input.slug.trim(),
    short_description: input.short_description.trim(),
    intro: input.intro.trim(),
    image_path: input.image_path.trim() || null,
    duration_minutes: input.duration_minutes,
    reasons: input.reasons,
    procedure_steps: input.procedure_steps,
    benefits: input.benefits,
    considerations: input.considerations,
    faqs: input.faqs,
    is_published: input.is_published,
    sort_order: input.sort_order,
  };
}

function refreshTreatmentPages(slug?: string) {
  updateTag("treatments");
  revalidatePath("/admin/treatments");
  revalidatePath("/");
  revalidatePath("/treatments");

  if (slug) {
    revalidatePath(`/treatments/${slug}`);
  }
}

export async function saveTreatment(input: TreatmentInput) {
  if (!input || typeof input !== "object") {
    return { ok: false, message: "Invalid treatment data." };
  }

  if (input.id && !UUID.test(input.id)) {
    return { ok: false, message: "Invalid treatment ID." };
  }

  const validationError = validateTreatment(input);

  if (validationError) {
    return { ok: false, message: validationError };
  }

  const { supabase } = await requireOwner();
  const values = treatmentValues(input);

  if (input.id) {
    const { data, error } = await supabase
      .from("treatments")
      .update(values)
      .eq("id", input.id)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Treatment update failed:", error?.message);

      return {
        ok: false,
        message: error?.code === "23505"
          ? "This treatment URL slug is already in use."
          : "Could not update the treatment.",
      };
    }
  } else {
    const { data, error } = await supabase
      .from("treatments")
      .insert(values)
      .select("id")
      .maybeSingle();

    if (error || !data) {
      console.error("Treatment creation failed:", error?.message);

      return {
        ok: false,
        message: error?.code === "23505"
          ? "This treatment URL slug is already in use."
          : "Could not create the treatment.",
      };
    }
  }

  refreshTreatmentPages(input.slug);

  return {
    ok: true,
    message: input.id
      ? "Treatment updated successfully."
      : "Treatment created successfully.",
  };
}

export async function deleteTreatment(id: string) {
  if (!UUID.test(id)) {
    return { ok: false, message: "Invalid treatment ID." };
  }

  const { supabase } = await requireOwner();

  const { data: treatment, error: treatmentError } = await supabase
    .from("treatments")
    .select("id, slug")
    .eq("id", id)
    .maybeSingle();

  if (treatmentError || !treatment) {
    return {
      ok: false,
      message: "Treatment could not be found.",
    };
  }

  const { count, error: appointmentError } = await supabase
    .from("appointments")
    .select("id", { count: "exact", head: true })
    .eq("treatment_id", id);

  if (appointmentError) {
    console.error(
      "Treatment appointment check failed:",
      appointmentError.message
    );

    return {
      ok: false,
      message: "Could not check existing appointments.",
    };
  }

  if ((count ?? 0) > 0) {
    return {
      ok: false,
      message:
        "This treatment has appointment records. Unpublish it instead of deleting it.",
    };
  }

  const { error } = await supabase
    .from("treatments")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Treatment deletion failed:", error.message);

    return {
      ok: false,
      message: "Could not delete the treatment.",
    };
  }

  refreshTreatmentPages(treatment.slug);

  return { ok: true, message: "Treatment deleted successfully." };
}
