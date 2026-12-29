import type { Metadata } from "next";
import { experience } from "../../lib/experience";

export const metadata: Metadata = {
  title: "Experience",
  description: "My work experience.",
};

export default function ExperiencePage() {
  return (
    <section className="page-stack">
      <h1 className="page-title">
        Experience
      </h1>
      <div className="compact-list">
        {experience.map((job) => (
          <article className="compact-row" key={job.company}>
            <div className="section-header gap-x-3">
              <h2 className="section-heading">{job.url ? <a href={job.url} className="hover:underline underline-offset-4">{job.company}</a> : job.company}</h2>
              <span className="text-xs text-muted-foreground">{job.period}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{job.role} · {job.location}</p>
            <p className="mt-1 text-sm leading-5 text-muted-foreground">{job.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
