import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/mongodb/connect";
import { User } from "@/models/User";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  await connectToDatabase();
  const user = await User.findById(session.userId);
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen bg-ink-50">
      <DashboardSidebar user={{ name: user.name, email: user.email, plan: user.plan }} />
      <div className="flex-1 lg:pl-64">
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
