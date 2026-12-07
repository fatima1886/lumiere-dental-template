type Faq = {
  question: string;
  answer: string;
};

/** FICTIONAL sample answers. Edit these for each real clinic. */
export const contactFaqs: Faq[] = [
  {
    question: "What is the difference between an inquiry and an appointment?",
    answer:
      "The inquiry form is for general questions and does not book a visit. To reserve a time, use the Book Appointment button.",
  },
  {
    question: "How quickly will I hear back?",
    answer:
      "In this demo nothing is sent. A real clinic would state its typical reply time here, for example one business day.",
  },
  {
    question: "Is this form suitable for dental emergencies?",
    answer:
      "No. If you have severe pain, swelling or an injury, please call the clinic directly. If it is a medical emergency, call 911.",
  },
  {
    question: "Can I ask about prices or insurance?",
    answer:
      "Yes. Send us your question and a team member can explain what to expect. Please do not include sensitive medical details in the form.",
  },
];