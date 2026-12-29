"use client";

import { Eye } from "lucide-react";
import { useEffect, useState } from "react";

export default function ViewCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/api/view-count", { signal: controller.signal });
        if (!response.ok) return;
        const data = await response.json();
        if (Number.isSafeInteger(data?.count) && data.count >= 0) setCount(data.count);
      } catch {
        // Leave the profile intact if the counter is unavailable.
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  if (count === null) return null;

  const label = count === 1 ? "view" : "views";
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs tabular-nums text-muted-foreground" title="Unique portfolio views">
      <Eye size={15} aria-hidden />
      {count.toLocaleString("en-US")}
      <span className="max-sm:sr-only">{label}</span>
    </span>
  );
}
