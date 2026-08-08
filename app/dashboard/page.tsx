import { PenSquare } from "lucide-react";
import Link from "next/link";

const cards = [
  { label: "Posts Published", value: "0" },
  { label: "Scheduled Posts", value: "0" },
  { label: "Drafts", value: "0" },
  { label: "AI Credits Left", value: "5 / 5" },
  { label: "LinkedIn Status", value: "Not connected" },
];

export default function DashboardHome() {
  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900">Dashboard</h1>
          <p className="mt-1 text-sm text-ink-600">Here&apos;s where your content pipeline stands.</p>
        </div>
        <Link href="/dashboard/create" className="btn-primary">
          <PenSquare className="mr-2 h-4 w-4" />
          Create Post
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-500">{c.label}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-ink-900">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 card p-8 text-center">
        <p className="text-sm text-ink-600">
          Connect your LinkedIn account and generate your first idea to get started.
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <Link href="/dashboard/linkedin" className="btn-secondary">
            Connect LinkedIn
          </Link>
          <Link href="/dashboard/ideas" className="btn-primary">
            Generate Ideas
          </Link>
        </div>
      </div>
    </div>
  );
}
