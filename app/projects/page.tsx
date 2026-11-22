import type { Metadata } from "next";
import { projects } from "../../lib/projects";
import type { Project } from "../../lib/projects";

export function ProjectCard({ name, brief, tech, web, git, info, video }: Project) {
  return (
    <article id={name.toLowerCase().replace(/\s+/g, "-")} className="compact-row scroll-mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="section-heading">{name}</h2>
        <div className="flex gap-3 text-xs text-muted-foreground">
          {git && <a className="section-link hover:underline underline-offset-4" href={git} aria-label={`${name} on GitHub`}>github</a>}
          {web && <a className="section-link hover:underline underline-offset-4" href={web} aria-label={`${name} website`}>website</a>}
          {info && <a className="section-link hover:underline underline-offset-4" href={info} aria-label={`${name} announcement`}>more</a>}
          {video && <a className="section-link hover:underline underline-offset-4" href={`https://www.youtube.com/watch?v=${video}`} aria-label={`${name} demo`}>demo</a>}
        </div>
      </div>
      <p className="mt-1 text-sm leading-5 text-muted-foreground">{brief}</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">{tech.join(" · ")}</p>
    </article>
  );
}

export const metadata: Metadata = {
  title: "Projects",
  description: "Selected projects and experiments.",
};

export default function ProjectsPage() {
  return (
    <section className="page-stack">
      <h1 className="page-title">Projects</h1>
      <div className="compact-list">
        {[...projects.filter((project) => project.featured), ...projects.filter((project) => !project.featured)].map((project) => (
          <ProjectCard key={project.name} {...project} />
        ))}
      </div>
    </section>
  );
}
