import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Treatment } from "@/data/treatment";
import { getSupabaseEnv } from "./supabase/env";

type Row = {
  slug: string;
  name: string;
  short_description: string;
  intro: string;
  image_path: string | null;
  duration_minutes: number;
  reasons: string[] | null;
  procedure_steps: string[] | null;
  benefits: string[] | null;
  considerations: string[] | null;
  faqs: unknown;
};

const COLUMNS =
  "slug, name, short_description, intro, image_path, duration_minutes, reasons, procedure_steps, benefits, considerations, faqs";

// Used when a treatment has no image yet. (If the file is missing, SafeImage shows its fallback.)
const NO_IMAGE = "/images/treatments/placeholder.jpg";

function visitorClient() {
  const { url, key } = getSupabaseEnv();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

function toFaqs(value: unknown): Treatment["faqs"] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const faq = item as { question?: unknown; answer?: unknown };
    return typeof faq?.question === "string" && typeof faq?.answer === "string"
      ? [{ question: faq.question, answer: faq.answer }]
      : [];
  });
}

function toTreatment(row: Row): Treatment {
  return {
    id: row.slug, // the old static data used the slug as the id
    name: row.name,
    description: row.short_description,
    image: row.image_path || NO_IMAGE,
    duration: `${row.duration_minutes} min`,
    intro: row.intro,
    reasons: row.reasons ?? [],
    procedure: row.procedure_steps ?? [],
    benefits: row.benefits ?? [],
    considerations: row.considerations ?? [],
    faqs: toFaqs(row.faqs),
  };
}

/** All published treatments, in the order the owner chose. */
export async function getPublishedTreatments(): Promise<Treatment[]> {
  "use cache";
  cacheTag("treatments");
  cacheLife("hours");

  const { data, error } = await visitorClient()
    .from("treatments")
    .select(COLUMNS)
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  // Throwing keeps a failed read out of the cache.
  if (error) throw new Error(`Could not load treatments: ${error.message}`);
  return ((data ?? []) as Row[]).map(toTreatment);
}

/** One published treatment by slug, or null if it does not exist or is hidden. */
export async function getPublishedTreatment(slug: string): Promise<Treatment | null> {
  "use cache";
  cacheTag("treatments");
  cacheLife("hours");

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;

  const { data, error } = await visitorClient()
    .from("treatments")
    .select(COLUMNS)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error) throw new Error(`Could not load treatment: ${error.message}`);
  return data ? toTreatment(data as Row) : null;
}