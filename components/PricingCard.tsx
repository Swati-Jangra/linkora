"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";

interface PricingCardProps {
  name: string;
  price: string;
  blurb: string;
  features: string[];
  highlighted?: boolean;
  onSubscribe: (plan: string) => void;
  isLoading?: boolean;
}

export function PricingCard({
  name,
  price,
  blurb,
  features,
  highlighted = false,
  onSubscribe,
  isLoading = false,
}: PricingCardProps) {
  return (
    <div
      className={`relative bg-white rounded-2xl p-8 border-2 transition-all ${
        highlighted
          ? "border-blue-500 shadow-xl shadow-blue-500/10 scale-105"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      {highlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-full">
          Most Popular
        </div>
      )}
      <h3 className="font-semibold text-slate-900">{name}</h3>
      <p className="mt-2 font-display text-4xl font-bold text-slate-900">{price}</p>
      <p className="mt-3 text-sm text-slate-600 leading-relaxed">{blurb}</p>

      <ul className="mt-6 space-y-3">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-2 text-sm text-slate-600">
            <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => onSubscribe(name.toLowerCase())}
        disabled={isLoading}
        className={`mt-6 w-full px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
          highlighted
            ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg"
            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          "Get started"
        )}
      </button>
    </div>
  );
}