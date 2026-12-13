
// import { requireOwner } from "../../../lib/auth";
// import { LoadError } from "../../components/ui";
// import InquiriesClient, { type Inquiry } from "./inquiries-client";

// export const metadata = { title: "Inquiries" };

// export const instant = false;

// export default async function InquiriesPage() {
//   const { supabase } = await requireOwner();

//   const { data, error } = await supabase
//     .from("inquiries")
//     .select(
//       "id, full_name, email, phone, subject, message, status, owner_note, created_at"
//     )
//     .order("created_at", { ascending: false })
//     .limit(500);

//   if (error) {
//     console.error("Could not load inquiries:", error.message);
//     return <LoadError what="inquiries" />;
//   }

//   return (
//     <InquiriesClient
//       initialInquiries={(data ?? []) as Inquiry[]}
//     />
//   );
// }




import { io } from "next/cache";
import { requireOwner } from "../../../lib/auth";
import { LoadError } from "../../components/ui";
import InquiriesClient, { type Inquiry } from "./inquiries-client";

export const metadata = { title: "Inquiries" };
export const instant = false;

export default async function InquiriesPage() {
  // Tell Next.js this page needs request-time rendering.
  await io();

  const { supabase } = await requireOwner();

  const { data, error } = await supabase
    .from("inquiries")
    .select(
      "id, full_name, email, phone, subject, message, status, owner_note, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) {
    console.error("Could not load inquiries:", error.message);
    return <LoadError what="inquiries" />;
  }

  return (
    <InquiriesClient
      initialInquiries={(data ?? []) as Inquiry[]}
    />
  );
}
