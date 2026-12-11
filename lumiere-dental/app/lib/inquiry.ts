export type InquiryValues = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

export type InquiryErrors = Partial<Record<keyof InquiryValues, string>>;

export const emptyInquiry: InquiryValues = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export const MESSAGE_MAX_LENGTH = 1000;

/** Returns an object of error messages. An empty object means the form is valid. */
export function validateInquiry(values: InquiryValues): InquiryErrors {
  const errors: InquiryErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your full name.";
  } else if (values.name.trim().length > 120) {
    errors.name = "Please keep your name under 120 characters.";
  }

  if (values.email.trim() === "") {
    errors.email = "Please enter your email address.";
  } else if (
    values.email.trim().length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
  ) {
    errors.email = "Please enter a valid email address, like name@example.com.";
  }

  // Phone is optional: only check it when the patient typed something.
  if (values.phone.trim() !== "") {
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 11 || values.phone.trim().length > 30) {
      errors.phone = "Please enter a valid US phone number, or leave this blank.";
    }
  }

  if (values.subject.trim().length < 3) {
    errors.subject = "Please enter a short subject.";
  } else if (values.subject.trim().length > 150) {
    errors.subject = "Please keep the subject under 150 characters.";
  }

  if (values.message.trim().length < 10) {
    errors.message = "Please write a message of at least 10 characters.";
  } else if (values.message.length > MESSAGE_MAX_LENGTH) {
    errors.message = `Please keep your message under ${MESSAGE_MAX_LENGTH} characters.`;
  }

  return errors;
}

/** Removes invisible control characters (keeps tabs and line breaks), then trims. */
export function clean(text: string): string {
  let out = "";
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) out += ch;
  }
  return out.trim();
}

/**
 * Tidies the text before it is validated and stored. The server does this too,
 * so it never trusts what the browser sent. We do NOT strip HTML here:
 * React shows stored text as plain text, so it can never run as code.
 */
export function normalizeInquiry(values: InquiryValues): InquiryValues {
  return {
    name: clean(values.name).replace(/\s+/g, " "),
    email: clean(values.email).toLowerCase(),
    phone: clean(values.phone),
    subject: clean(values.subject).replace(/\s+/g, " "),
    message: clean(values.message).replace(/\r\n/g, "\n"),
  };
}

/* ---------- Sending the inquiry to our own server route ---------- */

export type SubmitResult =
  | { ok: true }
  | { ok: false; kind: "validation"; errors: InquiryErrors }
  | { ok: false; kind: "rate_limited" }
  | { ok: false; kind: "server" };

type ApiBody = { ok?: boolean; fieldErrors?: InquiryErrors };

/**
 * Sends the inquiry to /api/inquiries and reports what really happened.
 * It returns ok:true ONLY when the server confirms the database insert.
 * `trap` is the hidden honeypot field. Real visitors never fill it.
 */
export async function submitInquiry(values: InquiryValues, trap = ""): Promise<SubmitResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000); // give up after 15 seconds

  try {
    const response = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, fax: trap }),
      signal: controller.signal,
    });

    let data: ApiBody = {};
    try {
      data = (await response.json()) as ApiBody;
    } catch {
      // The response was not JSON. Treated as a server error below.
    }

    if (response.ok && data.ok === true) return { ok: true };
    if (response.status === 422 && data.fieldErrors) {
      return { ok: false, kind: "validation", errors: data.fieldErrors };
    }
    if (response.status === 429) return { ok: false, kind: "rate_limited" };
    return { ok: false, kind: "server" };
  } catch {
    return { ok: false, kind: "server" }; // network down or timed out
  } finally {
    clearTimeout(timer);
  }
}