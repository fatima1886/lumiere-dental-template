
"use client";

import { useMemo, useState, useTransition } from "react";
import {
  deleteInquiry,
  updateInquiryNote,
  updateInquiryStatus,
} from "./actions";

import {
  PageHeader,
  Card,
  InquiryBadge,
  EmptyState,
} from "../../components/ui";

import {
  INQUIRY_STATUSES,
  INQUIRY_STATUS_LABELS,
  type InquiryStatus,
} from "../../../lib/statuses";

import { Mail, Search, MessageSquare, Trash2, X } from "lucide-react";

export type Inquiry = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: InquiryStatus;
  owner_note: string | null;
  created_at: string;
};

export default function InquiriesClient({
  initialInquiries,
}: {
  initialInquiries: Inquiry[];
}) {
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();

    return inquiries.filter((item) => {
      const matchesSearch =
        !term ||
        item.full_name.toLowerCase().includes(term) ||
        item.email.toLowerCase().includes(term) ||
        item.subject.toLowerCase().includes(term);

      const matchesStatus =
        filter === "all" || item.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [inquiries, search, filter]);

  function openInquiry(item: Inquiry) {
    setSelected(item);
    setNote(item.owner_note ?? "");
    setMessage("");
  }

  function changeStatus(id: string, status: InquiryStatus) {
    startTransition(async () => {
      const result = await updateInquiryStatus(id, status);

      if (!result.ok) {
        setMessage(result.message ?? "Unable to save private note.");
        return;
      }

      setInquiries((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );

      setSelected((current) =>
        current?.id === id ? { ...current, status } : current
      );

      setMessage("Inquiry status updated successfully.");
    });
  }

  function saveNote() {
    if (!selected) return;

    startTransition(async () => {
      const result = await updateInquiryNote(selected.id, note);

      if (!result.ok) {
        setMessage(result.message ?? "Unable to save private note.");
        return;
      }

      const savedNote = note.trim() || null;

      setInquiries((current) =>
        current.map((item) =>
          item.id === selected.id
            ? { ...item, owner_note: savedNote }
            : item
        )
      );

      setSelected((current) =>
        current
          ? { ...current, owner_note: savedNote }
          : current
      );

      setMessage("Private note saved successfully.");
    });
  }

  function removeInquiry(item: Inquiry) {
    if (
      !window.confirm(
        `Delete the inquiry from ${item.full_name}? This cannot be undone.`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const result = await deleteInquiry(item.id);

      if (!result.ok) {
        setMessage(result.message ?? "Unable to save private note.");
        return;
      }

      setInquiries((current) =>
        current.filter((inquiry) => inquiry.id !== item.id)
      );

      setSelected((current) =>
        current?.id === item.id ? null : current
      );

      setMessage("Inquiry deleted successfully.");
    });
  }

  return (
    <>
      <PageHeader
        title="Inquiries"
        description="Read and follow up on messages from your website."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-sm text-muted">Total inquiries</p>
          <p className="mt-2 text-2xl font-semibold text-ink">
            {inquiries.length}
          </p>
        </div>

        <div className="rounded-xl border border-line bg-white p-4">
          <p className="text-sm text-muted">New inquiries</p>
          <p className="mt-2 text-2xl font-semibold text-ink">
            {inquiries.filter((item) => item.status === "new").length}
          </p>
        </div>
      </div>

      <Card title="All inquiries">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or subject..."
              className="w-full rounded-lg border border-line py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
          >
            <option value="all">All statuses</option>
            {INQUIRY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {INQUIRY_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        {message && (
          <p role="status" className="border-b border-line px-4 py-3 text-sm text-brand-700">
            {message}
          </p>
        )}

        {filtered.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No inquiries found"
            description={
              inquiries.length === 0
                ? "Messages submitted through your Contact page will appear here."
                : "Try changing your search or status filter."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-xs uppercase text-muted">
                <tr>
                  <th className="px-5 py-3">Patient</th>
                  <th className="px-5 py-3">Subject</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-surface/60">
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink">
                        {item.full_name}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {item.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-ink">
                      {item.subject}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-muted">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-4">
                      <InquiryBadge status={item.status} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <button
                        onClick={() => openInquiry(item)}
                        className="font-medium text-brand-700 hover:underline"
                      >
                        View
                      </button>
                      <button
                        onClick={() => removeInquiry(item)}
                        disabled={isPending}
                        aria-label={`Delete inquiry from ${item.full_name}`}
                        className="ml-4 text-red-600 hover:text-red-800 disabled:opacity-50"
                      >
                        <Trash2 className="inline h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="inquiry-title"
            className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-xl"
          >
            <header className="flex items-center justify-between border-b border-line p-5">
              <div>
                <h2 id="inquiry-title" className="text-lg font-semibold text-ink">
                  Inquiry details
                </h2>
                <p className="text-sm text-muted">
                  Submitted by {selected.full_name}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                aria-label="Close inquiry"
                className="rounded-lg p-2 hover:bg-surface"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted">Patient name</p>
                  <p className="mt-1 font-medium">{selected.full_name}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Email</p>
                  <a
                    href={`mailto:${selected.email}`}
                    className="mt-1 block break-all text-brand-700"
                  >
                    {selected.email}
                  </a>
                </div>
                <div>
                  <p className="text-xs text-muted">Phone</p>
                  <p className="mt-1">{selected.phone || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Submitted</p>
                  <p className="mt-1">
                    {new Date(selected.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-muted">Subject</p>
                <p className="mt-1 font-medium">{selected.subject}</p>
              </div>

              <div>
                <p className="text-xs text-muted">Message</p>
                <p className="mt-2 whitespace-pre-wrap rounded-lg bg-surface p-4 text-sm leading-6">
                  {selected.message}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Update inquiry status
                </label>
                <select
                  value={selected.status}
                  disabled={isPending}
                  onChange={(event) =>
                    changeStatus(
                      selected.id,
                      event.target.value as InquiryStatus
                    )
                  }
                  className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
                >
                  {INQUIRY_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {INQUIRY_STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Private owner notes
                </label>
                <textarea
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  maxLength={2000}
                  rows={4}
                  placeholder="Add an internal note. Patients cannot see this."
                  className="w-full rounded-lg border border-line p-3 text-sm outline-none focus:border-brand-500"
                />
                <p className="mt-1 text-xs text-muted">
                  {note.length}/2000 characters
                </p>
                <button
                  onClick={saveNote}
                  disabled={isPending}
                  className="mt-3 rounded-lg bg-brand-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-50"
                >
                  {isPending ? "Saving..." : "Save private note"}
                </button>
              </div>

              {message && (
                <p role="status" className="text-sm text-brand-700">
                  {message}
                </p>
              )}
            </div>

            <footer className="flex justify-end border-t border-line p-4">
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium hover:bg-surface"
              >
                Close
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
