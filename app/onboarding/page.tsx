import Link from "next/link";

export default function OnboardingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 text-center">
      <h1 className="font-display text-2xl font-semibold text-ink-900">You&apos;re in 🎉</h1>
      <p className="mt-3 text-sm text-ink-600">
        Your account is ready. The full onboarding flow (brand profile, content pillars, LinkedIn
        connection, first ideas) lands in Phase 2–4 — for now, jump straight into the dashboard.
      </p>
      <Link href="/dashboard" className="btn-primary mx-auto mt-6">
        Go to dashboard
      </Link>
    </main>
  );
}
