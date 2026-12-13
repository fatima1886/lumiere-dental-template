
"use client";

import { useMemo, useState, useTransition } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  X,
  ImagePlus,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/client";

import {
  PageHeader,
  Card,
  EmptyState,
} from "../../components/ui";

import {
  saveTreatment,
  deleteTreatment,
  type TreatmentInput,
} from "./action";

export type Treatment = {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  intro: string;
  image_path: string | null;
  duration_minutes: number;
  reasons: string[];
  procedure_steps: string[];
  benefits: string[];
  considerations: string[];
  faqs: { question: string; answer: string }[];
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

type FormState = {
  id?: string;
  name: string;
  slug: string;
  short_description: string;
  intro: string;
  image_path: string;
  duration_minutes: string;
  reasons: string;
  procedure_steps: string;
  benefits: string;
  considerations: string;
  faqs: string;
  is_published: boolean;
  sort_order: string;
};

const emptyForm: FormState = {
  name: "",
  slug: "",
  short_description: "",
  intro: "",
  image_path: "",
  duration_minutes: "30",
  reasons: "",
  procedure_steps: "",
  benefits: "",
  considerations: "",
  faqs: "",
  is_published: false,
  sort_order: "0",
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function lines(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function faqText(
  faqs: { question: string; answer: string }[]
) {
  return faqs
    .map((faq) => `${faq.question}\n${faq.answer}`)
    .join("\n\n");
}

function buildFaqs(value: string) {
  const blocks = value
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    )
    .filter((block) => block.length >= 2);

  return blocks.map((block) => ({
    question: block[0],
    answer: block.slice(1).join(" "),
  }));
}

export default function TreatmentsClient({
  initialTreatments,
}: {
  initialTreatments: Treatment[];
}) {
  const [treatments, setTreatments] =
    useState(initialTreatments);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [editing, setEditing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");

  // Image upload states
  const [selectedImage, setSelectedImage] =
    useState<File | null>(null);

  const [imagePreview, setImagePreview] = useState("");

  const [uploading, setUploading] = useState(false);

  const [pending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return treatments.filter((treatment) => {
      const matchesSearch =
        !term ||
        treatment.name.toLowerCase().includes(term) ||
        treatment.slug.toLowerCase().includes(term);

      const matchesFilter =
        filter === "all" ||
        (filter === "published" && treatment.is_published) ||
        (filter === "hidden" && !treatment.is_published);

      return matchesSearch && matchesFilter;
    });
  }, [treatments, search, filter]);

  // Open form for a new treatment
  function openNew() {
    setForm(emptyForm);
    setSelectedImage(null);
    setImagePreview("");
    setEditing(false);
    setNotice("");
    setModalOpen(true);
  }

  // Open form for editing an existing treatment
  function openEdit(treatment: Treatment) {
    setForm({
      id: treatment.id,
      name: treatment.name,
      slug: treatment.slug,
      short_description: treatment.short_description,
      intro: treatment.intro,
      image_path: treatment.image_path ?? "",
      duration_minutes: String(treatment.duration_minutes),
      reasons: treatment.reasons.join("\n"),
      procedure_steps: treatment.procedure_steps.join("\n"),
      benefits: treatment.benefits.join("\n"),
      considerations: treatment.considerations.join("\n"),
      faqs: faqText(treatment.faqs ?? []),
      is_published: treatment.is_published,
      sort_order: String(treatment.sort_order),
    });

    setSelectedImage(null);
    setImagePreview(treatment.image_path ?? "");
    setEditing(true);
    setNotice("");
    setModalOpen(true);
  }

  // Update form values
  function change<K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  // Select image from computer or phone gallery
  function handleImageSelect(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setNotice("Please select a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setNotice("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setNotice("");
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  // Upload image to Supabase Storage
  async function uploadTreatmentImage(
    file: File
  ): Promise<string> {
    const supabase = createClient();

    const extension =
      file.type === "image/jpeg"
        ? "jpg"
        : file.type === "image/png"
          ? "png"
          : "webp";

    const filePath =
      `treatments/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("treatment-images")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      throw new Error(error.message);
    }

    const { data } = supabase.storage
      .from("treatment-images")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  // Save treatment and its image
  function submit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setNotice("");

    const input: TreatmentInput = {
      id: form.id,
      name: form.name.trim(),
      slug: slugify(form.slug || form.name),
      short_description: form.short_description,
      intro: form.intro,
      image_path: form.image_path,
      duration_minutes: Number(form.duration_minutes),
      reasons: lines(form.reasons),
      procedure_steps: lines(form.procedure_steps),
      benefits: lines(form.benefits),
      considerations: lines(form.considerations),
      faqs: buildFaqs(form.faqs),
      is_published: form.is_published,
      sort_order: Number(form.sort_order),
    };

    startTransition(async () => {
      try {
        let imagePath = form.image_path;

        // Upload only if a new image was selected
        if (selectedImage) {
          setUploading(true);

          imagePath = await uploadTreatmentImage(
            selectedImage
          );
        }

        // Save treatment details and uploaded image URL
        const result = await saveTreatment({
          ...input,
          image_path: imagePath,
        });

        if (!result.ok) {
          setNotice(result.message);
          return;
        }

        setNotice(result.message);
        setModalOpen(false);
        setSelectedImage(null);
        setImagePreview("");

        // Refresh the treatment list
        window.location.reload();
      } catch (error) {
        setNotice(
          error instanceof Error
            ? error.message
            : "Something went wrong while saving the treatment."
        );
      } finally {
        setUploading(false);
      }
    });
  }

  // Delete treatment
  function remove(treatment: Treatment) {
    const confirmed = window.confirm(
      `Delete "${treatment.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    startTransition(async () => {
      setNotice("");

      const result = await deleteTreatment(treatment.id);

      if (!result.ok) {
        setNotice(result.message);
        return;
      }

      setTreatments((current) =>
        current.filter((item) => item.id !== treatment.id)
      );

      setNotice(result.message);
    });
  }

  // Publish or hide treatment
  function togglePublish(treatment: Treatment) {
    startTransition(async () => {
      setNotice("");

      const result = await saveTreatment({
        id: treatment.id,
        name: treatment.name,
        slug: treatment.slug,
        short_description: treatment.short_description,
        intro: treatment.intro,
        image_path: treatment.image_path ?? "",
        duration_minutes: treatment.duration_minutes,
        reasons: treatment.reasons,
        procedure_steps: treatment.procedure_steps,
        benefits: treatment.benefits,
        considerations: treatment.considerations,
        faqs: treatment.faqs ?? [],
        is_published: !treatment.is_published,
        sort_order: treatment.sort_order,
      });

      if (!result.ok) {
        setNotice(result.message);
        return;
      }

      setTreatments((current) =>
        current.map((item) =>
          item.id === treatment.id
            ? {
                ...item,
                is_published: !item.is_published,
              }
            : item
        )
      );

      setNotice(
        treatment.is_published
          ? "Treatment unpublished."
          : "Treatment published."
      );
    });
  }

  const publishedCount = treatments.filter(
    (item) => item.is_published
  ).length;

  return (
    <>
      <PageHeader
        title="Treatments"
        description="Create and manage the dental treatments shown on your website."
        actions={
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            Add treatment
          </button>
        }
      />

      {/* Treatment statistics */}
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-sm text-muted">Total treatments</p>
          <p className="mt-2 text-2xl font-semibold">
            {treatments.length}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-sm text-muted">Published</p>
          <p className="mt-2 text-2xl font-semibold">
            {publishedCount}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-sm text-muted">Hidden</p>
          <p className="mt-2 text-2xl font-semibold">
            {treatments.length - publishedCount}
          </p>
        </div>
      </div>

      {/* Treatment list */}
      <Card title="Treatment library">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search treatments..."
              className="w-full rounded-lg border border-line py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
          >
            <option value="all">All treatments</option>
            <option value="published">Published</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>

        {notice && !modalOpen && (
          <p
            role="status"
            className="border-b border-line px-4 py-3 text-sm text-brand-700"
          >
            {notice}
          </p>
        )}

        {filtered.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="No treatments found"
            description="Add a treatment or change your search filters."
          />
        ) : (
          <div className="divide-y divide-line">
            {filtered.map((treatment) => (
              <div
                key={treatment.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
              >
                {treatment.image_path ? (
                  <img
                    src={treatment.image_path}
                    alt={treatment.name}
                    className="h-16 w-16 rounded-lg border border-line object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-surface text-xs text-muted">
                    No image
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">
                      {treatment.name}
                    </h3>

                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        treatment.is_published
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {treatment.is_published
                        ? "Published"
                        : "Hidden"}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-muted">
                    {treatment.short_description ||
                      "No short description"}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    /treatments/{treatment.slug} ·{" "}
                    {treatment.duration_minutes} minutes
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => togglePublish(treatment)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs hover:bg-surface disabled:opacity-50"
                  >
                    {treatment.is_published ? (
                      <>
                        <EyeOff className="h-4 w-4" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        Publish
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => openEdit(treatment)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs hover:bg-surface disabled:opacity-50"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => remove(treatment)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add / Edit treatment modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-3 sm:p-6">
          <div className="my-4 w-full max-w-3xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-line p-5">
              <div>
                <h2 className="text-lg font-semibold">
                  {editing ? "Edit treatment" : "Add treatment"}
                </h2>

                <p className="mt-1 text-sm text-muted">
                  Manage the details displayed on your public website.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setSelectedImage(null);
                  setImagePreview("");
                  setNotice("");
                }}
                className="rounded-lg p-2 hover:bg-surface"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submit} className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Treatment name">
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    value={form.name}
                    onChange={(event) => {
                      const name = event.target.value;

                      setForm((current) => ({
                        ...current,
                        name,
                        slug: current.id
                          ? current.slug
                          : slugify(name),
                      }));
                    }}
                    className="field"
                    placeholder="Teeth Cleaning"
                  />
                </Field>

                <Field label="URL slug">
                  <input
                    required
                    value={form.slug}
                    onChange={(event) =>
                      change("slug", slugify(event.target.value))
                    }
                    className="field"
                    placeholder="teeth-cleaning"
                  />
                </Field>

                <Field label="Duration (minutes)">
                  <input
                    required
                    type="number"
                    min="5"
                    max="480"
                    value={form.duration_minutes}
                    onChange={(event) =>
                      change("duration_minutes", event.target.value)
                    }
                    className="field"
                  />
                </Field>

                <Field label="Display order">
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.sort_order}
                    onChange={(event) =>
                      change("sort_order", event.target.value)
                    }
                    className="field"
                  />
                </Field>
              </div>

              <Field label="Short description">
                <textarea
                  maxLength={1000}
                  rows={2}
                  value={form.short_description}
                  onChange={(event) =>
                    change("short_description", event.target.value)
                  }
                  className="field"
                  placeholder="A short description shown on treatment cards."
                />
              </Field>

              <Field label="Full introduction">
                <textarea
                  rows={4}
                  value={form.intro}
                  onChange={(event) =>
                    change("intro", event.target.value)
                  }
                  className="field"
                  placeholder="Explain this treatment to patients."
                />
              </Field>

              {/* Gallery image upload */}
              <Field label="Treatment image">
                <div className="rounded-xl border border-dashed border-line p-4">
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg bg-surface p-5 text-center hover:bg-gray-100">
                    <ImagePlus className="h-8 w-8 text-brand-600" />

                    <span className="text-sm font-medium text-ink">
                      Choose image from gallery
                    </span>

                    <span className="text-xs text-muted">
                      JPG, PNG or WebP · Maximum 5 MB
                    </span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageSelect}
                      className="sr-only"
                    />
                  </label>

                  {(imagePreview || form.image_path) && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-medium text-muted">
                        Image preview
                      </p>

                      <img
                        src={imagePreview || form.image_path}
                        alt="Treatment preview"
                        className="h-44 w-full rounded-lg border border-line object-cover"
                      />

                      {selectedImage && (
                        <p className="mt-2 text-xs text-muted">
                          Selected: {selectedImage.name}
                        </p>
                      )}
                    </div>
                  )}

                  {!imagePreview && !form.image_path && (
                    <p className="mt-3 text-center text-xs text-muted">
                      No image selected yet.
                    </p>
                  )}
                </div>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Reasons for treatment">
                  <textarea
                    rows={4}
                    value={form.reasons}
                    onChange={(event) =>
                      change("reasons", event.target.value)
                    }
                    className="field"
                    placeholder="One item per line"
                  />
                </Field>

                <Field label="Procedure steps">
                  <textarea
                    rows={4}
                    value={form.procedure_steps}
                    onChange={(event) =>
                      change("procedure_steps", event.target.value)
                    }
                    className="field"
                    placeholder="One step per line"
                  />
                </Field>

                <Field label="Benefits">
                  <textarea
                    rows={4}
                    value={form.benefits}
                    onChange={(event) =>
                      change("benefits", event.target.value)
                    }
                    className="field"
                    placeholder="One benefit per line"
                  />
                </Field>

                <Field label="Considerations">
                  <textarea
                    rows={4}
                    value={form.considerations}
                    onChange={(event) =>
                      change("considerations", event.target.value)
                    }
                    className="field"
                    placeholder="One consideration per line"
                  />
                </Field>
              </div>

              <Field label="FAQs">
                <textarea
                  rows={6}
                  value={form.faqs}
                  onChange={(event) =>
                    change("faqs", event.target.value)
                  }
                  className="field"
                  placeholder={
                    "Put the question on the first line and its answer on the next line. Separate each FAQ with a blank line."
                  }
                />
              </Field>

              <label className="flex items-center gap-3 rounded-lg border border-line p-3">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(event) =>
                    change("is_published", event.target.checked)
                  }
                  className="h-4 w-4"
                />

                <span>
                  <span className="block text-sm font-medium">
                    Publish treatment
                  </span>

                  <span className="text-xs text-muted">
                    Published treatments can be shown to website visitors.
                  </span>
                </span>
              </label>

              {notice && (
                <p role="alert" className="text-sm text-red-600">
                  {notice}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setSelectedImage(null);
                    setImagePreview("");
                    setNotice("");
                  }}
                  className="rounded-lg border border-line px-4 py-2.5 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={pending || uploading}
                  className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  {uploading
                    ? "Uploading image..."
                    : pending
                      ? "Saving..."
                      : editing
                        ? "Save changes"
                        : "Create treatment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .field {
          width: 100%;
          border: 1px solid var(--color-line);
          border-radius: 0.5rem;
          padding: 0.65rem 0.75rem;
          font-size: 0.875rem;
          outline: none;
        }

        .field:focus {
          border-color: var(--color-brand-500);
        }
      `}</style>
    </>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-medium text-ink">
        {label}
      </span>
      {children}
    </label>
  );
}
