import type { Metadata } from "next";
import { profile, skillGroups } from "@/lib/profile";

export const metadata: Metadata = {
  title: "My workflow",
  description: "The tools and agent skills I use to build software.",
};

const software = ["Hex - Anomaly", "T3 Code", "Codex", "agent-browser", "agent-desktop", "Helium", "Zed", "Obsidian", "Kiri", "Herdr"];
const skills = ["backend-best-practices", "comment", "frontend", "modernize", "pr", "pretty-scripts", "work-on-suggest"];

export default function WorkflowPage() {
  return (
    <section className="page-stack">
      <div>
        <h1 className="page-title">My workflow</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">A small collection of the tools, skills, and ideas behind how I work.</p>
      </div>

      <section className="border-t border-border pt-4">
        <h2 className="section-heading">Software</h2>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm leading-6">
          {software.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </section>

      <section className="border-t border-border pt-4">
        <div className="section-header gap-3">
          <h2 className="section-heading">Agent skills</h2>
          <a className="section-link text-xs" href="https://github.com/tanav29/skills">View repository</a>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm leading-6">
          {skills.map((skill) => (
            <li key={skill}><a className="underline decoration-border underline-offset-4 hover:decoration-foreground" href={`https://github.com/tanav29/skills/tree/main/skills/${skill}`}>{skill}</a></li>
          ))}
        </ul>
      </section>

      <section className="border-t border-border pt-4">
        <h2 className="section-heading">What I work with</h2>
        <dl className="mt-3 space-y-3 text-sm leading-6">
          {skillGroups.map((group) => (
            <div key={group.name}>
              <dt className="font-medium">{group.name}</dt>
              <dd className="text-muted-foreground">{group.description}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">{profile.approach} {profile.personal}</p>
      </section>
    </section>
  );
}
