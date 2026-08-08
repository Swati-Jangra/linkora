"use client";

import Link from "next/link";
import {
  Sparkles,
  CalendarClock,
  Send,
  BarChart3,
  ShieldCheck,
  Wand2,
} from "lucide-react";
import { PricingCard } from "@/components/PricingCard";
import { PaymentModal } from "@/components/PaymentModal";
import { useState } from "react";

const steps = [
  { title: "Define your brand", body: "Tell Linkora who you are, what you know, and who you're writing for." },
  { title: "Generate with AI", body: "Turn a topic into a hook, body, and CTA that sound like you, not a bot." },
  { title: "Review & approve", body: "Nothing goes out without your sign-off — approval mode is on by default." },
  { title: "Auto-publish", body: "Scheduled posts go out through the official LinkedIn API, on time, every time." },
];

const features = [
  { icon: Wand2, title: "AI post generation", body: "Hooks, bodies, CTAs, and hashtags tuned to your voice and content pillars." },
  { icon: CalendarClock, title: "Content calendar", body: "Drag-and-drop scheduling across drafts, approved, and published posts." },
  { icon: Send, title: "Official LinkedIn API", body: "No scraping, no browser automation — publishing goes through LinkedIn's own OAuth API." },
  { icon: BarChart3, title: "Real analytics", body: "Only the metrics your LinkedIn API access actually supports. Never fabricated." },
  { icon: ShieldCheck, title: "Approval workflows", body: "Manual, approval, or fully automated modes — you choose how much control to keep." },
  { icon: Sparkles, title: "My Voice", body: "Feed in past posts so new content matches your natural writing style." },
];

const plans = [
  {
    name: "Free",
    price: "₹0",
    amount: 0,
    blurb: "5 AI posts/month, 1 LinkedIn account, basic scheduling.",
    features: ["5 AI posts per month", "1 LinkedIn account", "Basic scheduling", "Brand profile setup"],
  },
  {
    name: "Pro",
    price: "₹2,499/mo",
    amount: 2499,
    blurb: "100 AI posts/month, unlimited drafts, AI rewriting, analytics.",
    highlighted: true,
    features: ["100 AI posts per month", "Unlimited drafts", "AI rewriting tools", "Content analytics", "Priority support"],
  },
  {
    name: "Business",
    price: "₹6,999/mo",
    amount: 6999,
    blurb: "500 AI posts/month, advanced analytics, team features.",
    features: ["500 AI posts per month", "Advanced analytics", "Team collaboration", "Custom integrations", "Dedicated support"],
  },
];

export default function LandingPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = (plan: string) => {
    if (plan === "free") {
      // Redirect to register for free plan
      window.location.href = "/register";
      return;
    }

    const planData = plans.find((p) => p.name.toLowerCase() === plan);
    if (planData && planData.amount > 0) {
      setSelectedPlan(plan);
      setIsPaymentModalOpen(true);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Linkora</span>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
            Log in
          </Link>
          <Link href="/register" className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/25">
            Start Creating
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-5xl px-6 pb-24 pt-20 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-full text-blue-700 text-sm font-medium mb-6">
          <Sparkles className="h-4 w-4" />
          AI-Powered LinkedIn Content
        </div>
        <h1 className="font-display text-5xl md:text-6xl font-bold tracking-tight text-slate-900 mb-6">
          Create LinkedIn Content. <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Automatically.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-xl text-slate-600 leading-relaxed">
          Use AI to generate authentic LinkedIn content, schedule your posts, and build your
          personal brand consistently.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link href="/register" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-xl shadow-blue-500/25 text-lg">
            Start Creating Free
          </Link>
          <a href="#how-it-works" className="px-8 py-4 bg-white text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-all border border-slate-200 text-lg">
            See How It Works
          </a>
        </div>
        <div className="mt-12 flex items-center justify-center gap-8 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-green-500" />
            <span>No credit card required</span>
          </div>
          <div className="flex items-center gap-2">
            <Send className="h-5 w-5 text-blue-500" />
            <span>Official LinkedIn API</span>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-bold text-slate-900">How it works</h2>
          <p className="mt-4 text-slate-600">Four simple steps to transform your LinkedIn presence</p>
        </div>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <div key={step.title} className="relative group">
              <div className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                {i + 1}
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 group-hover:shadow-xl transition-all group-hover:-translate-y-1">
                <h3 className="font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-slate-900">Everything you need to post consistently</h2>
            <p className="mt-4 text-slate-600">Powerful features to automate your LinkedIn content strategy</p>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-6 border border-slate-100 hover:shadow-lg transition-all group">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <f.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-bold text-slate-900">Simple, transparent pricing</h2>
          <p className="mt-4 text-slate-600">Start free, scale as you grow</p>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {plans.map((plan) => (
            <PricingCard
              key={plan.name}
              name={plan.name}
              price={plan.price}
              blurb={plan.blurb}
              features={plan.features}
              highlighted={plan.highlighted}
              onSubscribe={handleSubscribe}
              isLoading={isLoading}
            />
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Linkora</span>
            </div>
            <div className="text-sm text-slate-500">
              © {new Date().getFullYear()} Linkora. Publishing happens only through the official LinkedIn API.
            </div>
          </div>
        </div>
      </footer>

      {selectedPlan && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          plan={selectedPlan}
          amount={plans.find((p) => p.name.toLowerCase() === selectedPlan)?.amount || 0}
        />
      )}
    </main>
  );
}
