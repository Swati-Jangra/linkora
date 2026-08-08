"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PenSquare,
  Lightbulb,
  CalendarDays,
  FileText,
  Clock,
  CheckCircle2,
  BarChart3,
  UserCircle,
  Linkedin,
  Settings2,
  Settings,
  LogOut,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/create", label: "Create Post", icon: PenSquare },
  { href: "/dashboard/ideas", label: "AI Ideas", icon: Lightbulb },
  { href: "/dashboard/calendar", label: "Content Calendar", icon: CalendarDays },
  { href: "/dashboard/drafts", label: "Drafts", icon: FileText },
  { href: "/dashboard/scheduled", label: "Scheduled", icon: Clock },
  { href: "/dashboard/published", label: "Published", icon: CheckCircle2 },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/brand", label: "Brand Profile", icon: UserCircle },
  { href: "/dashboard/linkedin", label: "LinkedIn Account", icon: Linkedin },
  { href: "/dashboard/automation", label: "Automation", icon: Settings2 },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar({
  user,
}: {
  user: { name: string; email: string; plan: string };
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-gradient-to-b from-white to-slate-50 lg:flex">
      <div className="px-6 py-6 border-b border-slate-100">
        <span className="font-display text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Linkora</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                active
                  ? "bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <item.icon className={`h-4 w-4 ${active ? "text-blue-600" : ""}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4 bg-white">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
        </div>
        <span className="inline-block rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
          {user.plan} plan
        </span>
        <button
          onClick={handleLogout}
          className="mt-4 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}
