"use client";

import { ChartNoAxesColumn } from "lucide-react";
import { useEffect, useState } from "react";

export default function ViewsLast24() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch("/api/view-count");
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled && typeof data?.count === "number") setCount(data.count);
      } catch {
        // Hide the view count if the endpoint is unavailable.
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (count === null) return null;

  return (
    <div className="flex gap-1 items-center justify-center text-(--text-muted)">
      <ChartNoAxesColumn className="w-3 h-3" aria-hidden="true" />
      <span className="text-xs">{(count / 1000).toFixed(1)}k</span>
    </div>
  );
}
