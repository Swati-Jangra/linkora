"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const formSchema = z.object({
  profession: z.string().min(2, "Required"),
  jobTitle: z.string().min(2, "Required"),
  company: z.string().optional(),
  industry: z.string().min(2, "Required"),
  targetAudience: z.string().min(2, "Required"),
  writingStyle: z.string().min(1),
  tone: z.string().min(1),
  expertise: z.string().optional(), // comma-separated in the UI
  bannedTopics: z.string().optional(), // comma-separated in the UI
  preferredCTA: z.string().optional(),
});
type FormValues = z.infer<typeof formSchema>;

const toneOptions = ["professional", "conversational", "bold", "witty", "inspirational", "analytical"];
const styleOptions = ["conversational", "concise", "storytelling", "data-driven", "direct"];

export function BrandProfileForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "saved" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { writingStyle: "conversational", tone: "professional" },
  });

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/brand-profile");
      const json = await res.json();
      if (json.success && json.data.profile) {
        const p = json.data.profile;
        reset({
          profession: p.profession,
          jobTitle: p.jobTitle,
          company: p.company ?? "",
          industry: p.industry,
          targetAudience: p.targetAudience,
          writingStyle: p.writingStyle,
          tone: p.tone,
          expertise: (p.expertise ?? []).join(", "),
          bannedTopics: (p.bannedTopics ?? []).join(", "),
          preferredCTA: p.preferredCTA ?? "",
        });
      }
      setStatus("idle");
    })();
  }, [reset]);

  const onSubmit = async (values: FormValues) => {
    setStatus("saving");
    setErrorMessage(null);
    const res = await fetch("/api/brand-profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        expertise: splitList(values.expertise),
        bannedTopics: splitList(values.bannedTopics),
        skills: [],
        goals: [],
        keywords: [],
      }),
    });
    const json = await res.json();
    if (!json.success) {
      setStatus("error");
      setErrorMessage(json.message);
      return;
    }
    setStatus("saved");
  };

  if (status === "loading") {
    return <div className="card p-8 text-sm text-ink-500">Loading your brand profile…</div>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Profession" error={errors.profession?.message}>
          <input className="input" {...register("profession")} placeholder="Software Engineer" />
        </Field>
        <Field label="Job title" error={errors.jobTitle?.message}>
          <input className="input" {...register("jobTitle")} placeholder="Senior Backend Engineer" />
        </Field>
        <Field label="Company" error={errors.company?.message}>
          <input className="input" {...register("company")} placeholder="Acme Inc." />
        </Field>
        <Field label="Industry" error={errors.industry?.message}>
          <input className="input" {...register("industry")} placeholder="B2B SaaS" />
        </Field>
      </div>

      <Field label="Target audience" error={errors.targetAudience?.message}>
        <input
          className="input"
          {...register("targetAudience")}
          placeholder="Early-career developers moving into backend roles"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Writing style">
          <select className="input" {...register("writingStyle")}>
            {styleOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Tone">
          <select className="input" {...register("tone")}>
            {toneOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Areas of expertise" hint="Comma-separated">
        <input className="input" {...register("expertise")} placeholder="Distributed systems, Kubernetes, mentoring" />
      </Field>

      <Field label="Topics to never mention" hint="Comma-separated">
        <input className="input" {...register("bannedTopics")} placeholder="Competitor names, salary numbers" />
      </Field>

      <Field label="Preferred call-to-action style">
        <input className="input" {...register("preferredCTA")} placeholder="Ask a reflective question" />
      </Field>

      {status === "error" && <p className="text-sm text-red-600">{errorMessage}</p>}
      {status === "saved" && <p className="text-sm text-brand-600">Saved.</p>}

      <button type="submit" disabled={isSubmitting} className="btn-primary">
        {isSubmitting ? "Saving…" : "Save brand profile"}
      </button>
    </form>
  );
}

function splitList(value?: string): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink-700">
        {label} {hint && <span className="font-normal text-ink-400">— {hint}</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
