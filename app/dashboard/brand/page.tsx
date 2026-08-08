import { BrandProfileForm } from "@/components/dashboard/BrandProfileForm";
import { ContentPillarsManager } from "@/components/dashboard/ContentPillarsManager";

export default function BrandProfilePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink-900">Brand Profile</h1>
        <p className="mt-1 text-sm text-ink-600">
          This is what the AI uses to sound like you. The more specific, the better the output.
        </p>
      </div>

      <BrandProfileForm />

      <div>
        <h2 className="font-display text-xl font-semibold text-ink-900">Content Pillars</h2>
        <p className="mt-1 text-sm text-ink-600">
          The topics you post about regularly, and roughly how often each should show up.
        </p>
        <div className="mt-4">
          <ContentPillarsManager />
        </div>
      </div>
    </div>
  );
}
