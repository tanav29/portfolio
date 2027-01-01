"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, Layers3 } from "lucide-react";

export function ProjectList({ featured, more, count }: {
  featured: ReactNode;
  more: ReactNode;
  count: number;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section id="projects" aria-labelledby="projects-heading">
      <div className="section-header">
        <h2 id="projects-heading"><Layers3 aria-hidden />Selected projects</h2>
        <button
          type="button"
          className="section-link flex cursor-pointer items-center gap-1.5"
          aria-expanded={expanded}
          aria-controls="more-projects"
          data-cuelume-tap={expanded ? "close" : "open"}
          data-cuelume-emphasis="subtle"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show featured" : `All ${count} projects`}
          <ChevronDown size={14} className={expanded ? "rotate-180" : ""} aria-hidden />
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">{featured}</div>
      <div id="more-projects" hidden={!expanded}>
        <div className="mt-3 grid gap-3 md:grid-cols-2">{more}</div>
      </div>
    </section>
  );
}
