import Image from "next/image";
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import {
  ArrowRight, ArrowUpRight, BookOpen, BriefcaseBusiness, CalendarDays, Code2,
  GitMerge, GitPullRequest, GraduationCap, Mail, MapPin, Trophy,
} from "lucide-react";
import { SiGithub, SiX } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa6";
import { experience } from "@/lib/experience";
import { oss } from "@/lib/oss";
import { projects, type Project } from "@/lib/projects";
import { achievements, profile, skillGroups } from "@/lib/profile";
import getBlogMetadata from "@/lib/posts";
import { CONTACT_EMAIL } from "@/lib/site";
import GitHubActivity from "@/components/ui/github-activity";
import MergedPullRequests from "./components/merged-pull-requests";
import { ProjectList } from "./components/project-list";
import ViewCount from "./components/viewer";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

const contacts = [
  { label: "GitHub", href: "https://github.com/tanav29", icon: SiGithub },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/tanav29", icon: FaLinkedin },
  { label: "X", href: "https://x.com/tanavtwt", icon: SiX },
  { label: "Email", href: `mailto:${CONTACT_EMAIL}`, icon: Mail },
  { label: "Book a call", href: "https://cal.com/tanav29", icon: CalendarDays },
];

function ProjectEntry({ project }: { project: Project }) {
  const { name, icon: Icon, brief, tech, color, git, web, info } = project;
  const destination = web || info;
  return (
    <article className={styles.project} style={{ "--project-color": color } as CSSProperties}>
      <header>
        <div className={styles.mark}><Icon size={20} strokeWidth={1.9} aria-hidden /></div>
        <h3><a href={destination || git}>{name}</a></h3>
        <div className={styles.actions}>
          <a href={git} aria-label={`${name} source on GitHub`} title="Source code"><SiGithub size={16} /></a>
          {destination && (
            <a href={destination} aria-label={`${name} ${web ? "website" : "demo"}`} title={web ? "Visit project" : "Watch demo"}>
              <ArrowUpRight size={19} aria-hidden />
            </a>
          )}
        </div>
      </header>
      <p>{brief}</p>
      <ul className={styles.tech} aria-label={`${name} technologies`}>
        {tech.slice(0, 4).map((item) => <li key={item}>{item}</li>)}
      </ul>
    </article>
  );
}

export default function Page() {
  const posts = getBlogMetadata("blogs").slice(0, 3);
  return (
    <div className={styles.home}>
      <header className={styles.hero}>
        <Image src="/workspace.png" alt="" width={1942} height={809} sizes="(min-width: 768px) 480px, 200px" priority className={styles.scene} />
        <div className={styles.identity}>
          <Image src="/pfp.png" width={72} height={72} priority alt="Tanav Poswal" />
          <div>
            <div className="flex flex-wrap items-center gap-x-3">
              <h1>Tanav Poswal</h1>
              <ViewCount />
            </div>
            <div className={styles.role}>Software Engineer <span><MapPin size={14} aria-hidden />India</span></div>
          </div>
        </div>
        <p className={styles.intro}>{profile.introduction} {profile.approach}</p>
        <div className={styles.contacts}>
          {contacts.map(({ label, href, icon: Icon }) => (
            <a key={href} href={href} aria-label={label}>
              <Icon size={16} aria-hidden /><span className={label === "X" ? "sr-only" : undefined}>{label}</span>
            </a>
          ))}
        </div>
      </header>

      <ProjectList
        count={projects.length}
        featured={projects.filter(p => p.featured).map(p => <ProjectEntry key={p.git} project={p} />)}
        more={projects.filter(p => !p.featured).map(p => <ProjectEntry key={p.git} project={p} />)}
      />

      <div className={styles.columns}>
        <section id="experience" aria-labelledby="experience-heading">
          <div className="section-header">
            <h2 id="experience-heading"><BriefcaseBusiness aria-hidden />Experience</h2>
            <Link href="/experience" className="section-link">Details <ArrowRight size={14} /></Link>
          </div>
          {experience.map(job => (
            <article className={styles.job} key={job.company}>
              {job.img ? <Image src={job.img} alt="" width={30} height={30} /> : <span aria-hidden>C</span>}
              <div>
                <div className="section-header">
                  <h3>{job.url ? <a href={job.url}>{job.company}</a> : job.company}</h3>
                  <small>{job.period}</small>
                </div>
                <small>{job.role}</small>
                <p>{job.description}</p>
              </div>
            </article>
          ))}
        </section>
        <section id="open-source" aria-labelledby="oss-heading">
          <div className="section-header">
            <h2 id="oss-heading"><GitPullRequest aria-hidden />Open source</h2>
            <Suspense fallback={null}><MergedPullRequests /></Suspense>
          </div>
          {oss.map(pr => (
            <a key={pr.link} href={pr.link} className={styles.pull}>
              <GitMerge size={17} aria-hidden />
              <div><small>{pr.repo} #{pr.link.split("/").pop()}</small><p>{pr.name}</p></div>
              <ArrowUpRight size={16} aria-hidden />
            </a>
          ))}
          <GitHubActivity username="tanav29" cellSize={7} accent="#839dff" className="mt-3" />
        </section>
      </div>

      <div className={styles.columns}>
        <section aria-labelledby="skills-heading">
          <div className="section-header">
            <h2 id="skills-heading"><Code2 aria-hidden />Tools & technologies</h2>
            <Link className="section-link" href="/myworkflow">Workflow <ArrowRight size={14} /></Link>
          </div>
          <dl className={styles.skills}>
            {skillGroups.map(group => (
              <div key={group.name}><dt>{group.name}</dt><dd>{group.description}</dd></div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="education-heading">
          <div className="section-header">
            <h2 id="education-heading"><GraduationCap aria-hidden />Education & awards</h2>
          </div>
          <p>{profile.education}</p>
          {achievements.map(item => <p key={item} className={styles.award}><Trophy size={14} aria-hidden />{item}</p>)}
        </section>
      </div>

      <section aria-labelledby="writing-heading" className={styles.writing}>
        <div className="section-header">
          <h2 id="writing-heading"><BookOpen aria-hidden />Writing</h2>
          <Link className="section-link" href="/blog">All articles <ArrowRight size={14} /></Link>
        </div>
        {posts.map(post => (
          <Link href={`/blog/${post.slug}`} key={post.slug}>
            {post.title}
            <small>{post.date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })}</small>
          </Link>
        ))}
      </section>

      <section className={styles.contact} aria-label="Contact">
        <div><h2>Let’s work together</h2><p>{profile.availability}</p></div>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL} <ArrowUpRight size={16} /></a>
      </section>
    </div>
  );
}
