export type TeamMember = {
  name: string;
  role: string;
  bio: string;
  image: string; // file inside /public/images/team
};

/** FICTIONAL sample profiles for the demo. Replace for each real clinic. */
export const team: TeamMember[] = [
  {
    name: "Dr. Alex Morgan",
    role: "Lead Dentist (sample profile)",
    bio: "A fictional dentist who enjoys explaining treatment options in simple, friendly language.",
    image: "/images/team/dentist-1.jpg",
  },
  {
    name: "Dr. Jamie Rivera",
    role: "Family Dentist (sample profile)",
    bio: "A fictional dentist who focuses on gentle, comfortable care for patients of all ages.",
    image: "/images/team/dentist-2.jpg",
  },
  {
    name: "Taylor Brooks",
    role: "Dental Hygienist (sample profile)",
    bio: "A fictional hygienist who helps patients feel relaxed and gives practical home-care tips.",
    image: "/images/team/hygienist-1.jpg",
  },
];