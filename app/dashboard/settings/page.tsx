"use client";

import { useState } from "react";
import { CreditCard, User, Bell, Shield, ChevronRight } from "lucide-react";
import { PricingCard } from "@/components/PricingCard";
import { PaymentModal } from "@/components/PaymentModal";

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

export default function SettingsPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = (plan: string) => {
    if (plan === "free") {
      // Handle free plan (downgrade)
      return;
    }

    const planData = plans.find((p) => p.name.toLowerCase() === plan);
    if (planData && planData.amount > 0) {
      setSelectedPlan(plan);
      setIsPaymentModalOpen(true);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-slate-900">Settings</h1>

      <div className="mt-8 space-y-6">
        {/* Account Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Account</h2>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-slate-400" />
                <span className="text-sm text-slate-700">Profile Information</span>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-slate-400" />
                <span className="text-sm text-slate-700">Security</span>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Billing Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Billing & Plans</h2>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-slate-400" />
                <span className="text-sm text-slate-700">Payment History</span>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-slate-400" />
                <span className="text-sm text-slate-700">Manage Subscription</span>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Notifications Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Notifications</h2>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-slate-400" />
                <span className="text-sm text-slate-700">Email Preferences</span>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Plan Upgrade Section */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-6">
          <h2 className="font-semibold text-slate-900 mb-2">Upgrade Your Plan</h2>
          <p className="text-sm text-slate-600 mb-4">Get more features and higher limits with our paid plans.</p>
          <div className="grid gap-4 sm:grid-cols-3">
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
        </div>
      </div>

      {selectedPlan && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          plan={selectedPlan}
          amount={plans.find((p) => p.name.toLowerCase() === selectedPlan)?.amount || 0}
        />
      )}
    </div>
  );
}
