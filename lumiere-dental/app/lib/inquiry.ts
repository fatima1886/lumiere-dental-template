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
  }

  if (values.email.trim() === "") {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address, like name@example.com.";
  }

  // Phone is optional: only check it when the patient typed something.
  if (values.phone.trim() !== "") {
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 11) {
      errors.phone = "Please enter a valid US phone number, or leave this blank.";
    }
  }

  if (values.subject.trim().length < 3) {
    errors.subject = "Please enter a short subject.";
  }

  if (values.message.trim().length < 10) {
    errors.message = "Please write a message of at least 10 characters.";
  } else if (values.message.length > MESSAGE_MAX_LENGTH) {
    errors.message = `Please keep your message under ${MESSAGE_MAX_LENGTH} characters.`;
  }

  return errors;
}

/**
 * FRONTEND-ONLY DEMO SUBMISSION.
 * ----------------------------------------------------------------------
 * This does NOT send or save anything. It just waits a moment to imitate a
 * network request. In a later task, replace the body of this function with a
 * real call (for example to a Supabase-backed API route). The form component
 * will not need to change.
 *
 * Set SIMULATE_FAILURE to true to see how the error message looks.
 */
const SIMULATE_FAILURE = false;

export async function submitInquiry(values: InquiryValues): Promise<void> {
  void values; // not used yet, because nothing is sent
  await new Promise((resolve) => setTimeout(resolve, 1200));
  if (SIMULATE_FAILURE) throw new Error("Simulated failure");
}