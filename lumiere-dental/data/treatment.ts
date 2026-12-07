export type Faq = { question: string; answer: string };

export type Treatment = {
  id: string; // also used as the page address, e.g. /treatments/teeth-cleaning
  name: string;
  description: string; // short text for cards
  image: string; // file inside /public/images/treatments
  duration: string;
  intro: string; // longer explanation for the detail page
  reasons: string[]; // why someone might consider it
  procedure: string[]; // general overview of what happens
  benefits: string[];
  considerations: string[];
  faqs: Faq[];
};

/**
 * The list of treatments. All text is general, educational information and
 * not medical advice. Later this can come from the database (Supabase).
 */
export const treatments: Treatment[] = [
  {
    id: "teeth-cleaning",
    name: "Teeth Cleaning",
    description:
      "A thorough professional clean that removes plaque and tartar and keeps your gums healthy.",
    image: "/images/treatments/teeth-cleaning.jpg",
    duration: "45 min",
    intro:
      "A professional teeth cleaning removes plaque and hardened tartar that regular brushing and flossing can miss. It is usually combined with a check-up so your dentist can look at the overall health of your teeth and gums.",
    reasons: [
      "You are due for a routine check-up and clean.",
      "You notice build-up on your teeth or bleeding gums when brushing.",
      "You would like help keeping on top of your everyday oral care.",
    ],
    procedure: [
      "A quick review of your dental and medical history.",
      "Plaque and tartar are gently removed using special instruments.",
      "Teeth are polished and flossed.",
      "Your dentist or hygienist talks through any findings and home-care tips.",
    ],
    benefits: [
      "Helps keep teeth and gums clean.",
      "Gives the dentist a regular chance to spot concerns early.",
      "Usually quick and comfortable.",
    ],
    considerations: [
      "Gums can feel slightly tender afterwards, especially if they were inflamed.",
      "How often you need a cleaning depends on your own oral health.",
      "A cleaning does not replace daily brushing and flossing.",
    ],
    faqs: [
      {
        question: "How often should I have a cleaning?",
        answer:
          "Many people visit about every six months, but your dentist may suggest a different schedule based on your needs.",
      },
      {
        question: "Does a cleaning hurt?",
        answer:
          "Most people find it comfortable. If you feel sensitive, tell the team so they can adjust how they work.",
      },
      {
        question: "Is a cleaning the same as a check-up?",
        answer:
          "They are often done in the same visit, but they are different. The cleaning removes build-up, and the check-up is an examination by the dentist.",
      },
    ],
  },
  {
    id: "teeth-whitening",
    name: "Teeth Whitening",
    description:
      "Brighten your smile several shades with a safe, comfortable in-office whitening session.",
    image: "/images/treatments/teeth-whitening.jpg",
    duration: "60 min",
    intro:
      "Teeth whitening uses a bleaching agent to lighten stains and discoloration on the surface of your teeth. A dentist can check that your teeth and gums are suitable before you begin.",
    reasons: [
      "Your teeth have darkened with age or from coffee, tea or other foods.",
      "You would like a brighter smile for a special occasion.",
      "You want a dentist-supervised option instead of off-the-shelf products.",
    ],
    procedure: [
      "Your dentist examines your teeth and discusses what to expect.",
      "Gums are protected and a whitening gel is applied to the teeth.",
      "The gel is left for a set time, sometimes with a special light.",
      "Teeth are rinsed and you receive aftercare advice.",
    ],
    benefits: [
      "Can lighten the shade of many teeth.",
      "Done under professional supervision.",
      "Usually completed in a single visit.",
    ],
    considerations: [
      "Results vary from person to person and cannot be guaranteed.",
      "Temporary tooth sensitivity or gum irritation can happen.",
      "Whitening does not change the colour of fillings, crowns or veneers.",
    ],
    faqs: [
      {
        question: "Is whitening suitable for everyone?",
        answer:
          "Not always. Your dentist will check your teeth and gums first and tell you whether it is a good option for you.",
      },
      {
        question: "How long do the results last?",
        answer:
          "It differs for each person and depends on habits such as drinking coffee or smoking. Your dentist can give general guidance.",
      },
      {
        question: "Will it make my teeth sensitive?",
        answer:
          "Some people notice temporary sensitivity. Let the team know if you already have sensitive teeth.",
      },
    ],
  },
  {
    id: "dental-implants",
    name: "Dental Implants",
    description:
      "A long-lasting, natural-looking way to replace missing teeth. Start with a consultation.",
    image: "/images/treatments/dental-implants.jpg",
    duration: "60 min",
    intro:
      "A dental implant is a small post placed in the jawbone to support a replacement tooth, bridge or denture. Treatment is planned individually and often takes place over several visits.",
    reasons: [
      "You have lost one or more teeth.",
      "You would like a fixed alternative to a removable denture.",
      "You want to understand your options for replacing a missing tooth.",
    ],
    procedure: [
      "A consultation and imaging to assess your mouth and jawbone.",
      "A personalised treatment plan is explained to you.",
      "The implant is placed, and time is allowed for it to settle.",
      "A replacement tooth is fitted once your dentist confirms you are ready.",
    ],
    benefits: [
      "Designed to look and feel like a natural tooth.",
      "Does not rely on neighbouring teeth for support.",
      "Can be a long-term option when well cared for.",
    ],
    considerations: [
      "Not everyone is a suitable candidate, and a full assessment is needed.",
      "Treatment can take several months from start to finish.",
      "Good oral hygiene and regular check-ups are important afterwards.",
    ],
    faqs: [
      {
        question: "Am I a candidate for an implant?",
        answer:
          "That depends on your general health, gums and jawbone. Only a dental examination can answer this.",
      },
      {
        question: "Is the procedure painful?",
        answer:
          "Local anaesthetic is normally used. Some soreness afterwards is common, and your dentist will explain how to manage it.",
      },
      {
        question: "How long does the whole process take?",
        answer:
          "It varies widely between patients, so your dentist will give you a timeline during your consultation.",
      },
    ],
  },
  {
    id: "dental-veneers",
    name: "Dental Veneers",
    description:
      "Thin, custom-made shells that reshape the look of chipped, stained or uneven teeth.",
    image: "/images/treatments/dental-veneers.jpg",
    duration: "60 min",
    intro:
      "Veneers are thin, tooth-coloured shells that are bonded to the front of your teeth to change their shape, size or colour. They are made to suit each patient.",
    reasons: [
      "You have chipped, worn or slightly uneven teeth.",
      "Some teeth are stained in a way that whitening may not improve.",
      "You would like to close small gaps or change the shape of your teeth.",
    ],
    procedure: [
      "A consultation to talk about what you would like to change.",
      "A small amount of tooth surface may be prepared for the veneer.",
      "Impressions or scans are used to make your veneers.",
      "The veneers are fitted and bonded, then checked for fit and comfort.",
    ],
    benefits: [
      "Can change the appearance of several teeth at once.",
      "Made to match the colour and shape you and your dentist agree on.",
      "Often resistant to everyday staining.",
    ],
    considerations: [
      "Preparing the tooth is generally not reversible.",
      "Veneers can chip or wear, and may need replacing in time.",
      "Habits such as grinding teeth can affect how long they last.",
    ],
    faqs: [
      {
        question: "Do veneers damage my teeth?",
        answer:
          "Some tooth surface is usually removed, which is a permanent change. Your dentist will explain this before you decide.",
      },
      {
        question: "How do I care for veneers?",
        answer:
          "Brush, floss and attend regular check-ups as usual. Your dentist may also suggest avoiding certain habits, like biting hard objects.",
      },
      {
        question: "Can anyone have veneers?",
        answer:
          "Healthy teeth and gums are important. Your dentist will assess whether veneers are suitable for you.",
      },
    ],
  },
  {
    id: "root-canal",
    name: "Root Canal Treatment",
    description:
      "Relieve tooth pain and save a damaged tooth with a gentle, carefully planned procedure.",
    image: "/images/treatments/root-canal.jpg",
    duration: "90 min",
    intro:
      "Root canal treatment is used when the soft tissue inside a tooth, called the pulp, becomes infected or badly damaged. The aim is to remove the affected tissue, clean the inside of the tooth and seal it so the tooth can be kept.",
    reasons: [
      "You have ongoing tooth pain or sensitivity to hot and cold.",
      "A tooth has a deep cavity, crack or injury.",
      "Your dentist has noticed signs of infection around a tooth.",
    ],
    procedure: [
      "Your dentist examines the tooth, usually with an X-ray.",
      "Local anaesthetic is given so you stay comfortable.",
      "The inside of the tooth is cleaned and shaped, then sealed.",
      "The tooth is often protected afterwards with a filling or crown.",
    ],
    benefits: [
      "Can allow you to keep your natural tooth.",
      "Often relieves pain caused by the infected tissue.",
      "Avoids the gap that an extraction would leave.",
    ],
    considerations: [
      "Some tenderness for a few days afterwards is common.",
      "The tooth may need a crown to protect it.",
      "Some cases need more than one visit or follow-up care.",
    ],
    faqs: [
      {
        question: "Is a root canal painful?",
        answer:
          "With local anaesthetic, the treatment itself is generally comfortable. Soreness afterwards can usually be managed as your dentist advises.",
      },
      {
        question: "How do I know if I need one?",
        answer:
          "Only an examination can tell you. If you have tooth pain or swelling, book a visit so it can be assessed.",
      },
      {
        question: "Will I need a crown afterwards?",
        answer:
          "Often yes, especially for back teeth, but your dentist will recommend what suits your tooth.",
      },
    ],
  },
  {
    id: "orthodontics",
    name: "Orthodontics",
    description:
      "Braces and clear aligner options to straighten teeth and improve your bite.",
    image: "/images/treatments/orthodontics.jpg",
    duration: "45 min",
    intro:
      "Orthodontic treatment gradually moves teeth into better positions using braces or clear aligners. It can be used to straighten teeth, close gaps and improve how your teeth fit together.",
    reasons: [
      "Your teeth are crowded, crooked or spaced apart.",
      "Your upper and lower teeth do not meet comfortably.",
      "You would like to explore braces or clear aligners.",
    ],
    procedure: [
      "A consultation and records, such as photos or scans, of your teeth.",
      "Your dentist explains the options that may suit your case.",
      "The braces or aligners are fitted.",
      "Regular check-ups follow so progress can be monitored and adjusted.",
    ],
    benefits: [
      "Can improve the alignment of your teeth.",
      "Straighter teeth can be easier to keep clean.",
      "Several options may be available depending on your needs.",
    ],
    considerations: [
      "Treatment usually takes many months or longer.",
      "You may need to wear a retainer afterwards.",
      "Cleaning needs extra care while wearing braces or aligners.",
    ],
    faqs: [
      {
        question: "Are clear aligners right for everyone?",
        answer:
          "Not for every case. Your dentist can explain which options may suit your teeth.",
      },
      {
        question: "How long will treatment take?",
        answer:
          "It depends on the individual. You will get a general estimate at your consultation.",
      },
      {
        question: "Is orthodontic treatment only for teenagers?",
        answer:
          "No, adults can have orthodontic treatment too, as long as their teeth and gums are healthy.",
      },
    ],
  },
];

export function getTreatment(id: string | null | undefined) {
  return treatments.find((t) => t.id === id) ?? null;
}