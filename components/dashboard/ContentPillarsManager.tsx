"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface Pillar {
  _id: string;
  name: string;
  description?: string;
  percentage: number;
  active: boolean;
}

export function ContentPillarsManager() {
  const [pillars, setPillars] = useState<Pillar[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [percentage, setPercentage] = useState(20);
  const [adding, setAdding] = useState(false);

  const load = async () => {
    const res = await fetch("/api/content-pillars");
    const json = await res.json();
    if (json.success) setPillars(json.data.pillars);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const addPillar = async () => {
    if (!name.trim()) return;
    setAdding(true);
    const res = await fetch("/api/content-pillars", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, percentage, active: true }),
    });
    const json = await res.json();
    if (json.success) {
      setPillars((prev) => [...prev, json.data.pillar]);
      setName("");
      setPercentage(20);
    }
    setAdding(false);
  };

  const removePillar = async (id: string) => {
    setPillars((prev) => prev.filter((p) => p._id !== id));
    await fetch(`/api/content-pillars/${id}`, { method: "DELETE" });
  };

  if (loading) return <div className="card p-6 text-sm text-ink-500">Loading content pillars…</div>;

  return (
    <div className="card p-6">
      {pillars.length === 0 && (
        <p className="mb-4 text-sm text-ink-500">
          No content pillars yet. Add the 3–5 topics you want to post about consistently.
        </p>
      )}

      <ul className="space-y-2">
        {pillars.map((p) => (
          <li key={p._id} className="flex items-center justify-between rounded-lg border border-ink-100 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink-900">{p.name}</p>
              <p className="text-xs text-ink-500">{p.percentage}% of content mix</p>
            </div>
            <button onClick={() => removePillar(p._id)} className="text-ink-400 hover:text-red-600" aria-label={`Remove ${p.name}`}>
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-end gap-3">
        <div className="flex-1">
          <label className="mb-1 block text-xs font-medium text-ink-600">Pillar name</label>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="AI & Automation"
          />
        </div>
        <div className="w-24">
          <label className="mb-1 block text-xs font-medium text-ink-600">% mix</label>
          <input
            className="input"
            type="number"
            min={0}
            max={100}
            value={percentage}
            onChange={(e) => setPercentage(Number(e.target.value))}
          />
        </div>
        <button onClick={addPillar} disabled={adding || !name.trim()} className="btn-secondary">
          <Plus className="mr-1 h-4 w-4" />
          Add
        </button>
      </div>
    </div>
  );
}
