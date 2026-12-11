import { requireOwner } from "../../lib/auth";

/**
 * Every page inside this folder is private. The owner check runs on the server
 * before anything is shown. (Each page and server action also checks again.)
 */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  return <>{children}</>;
}