import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { resumeUrl } from "@/lib/profile";

export function Navbar() {
  return (
    <nav aria-label="Main navigation" className="flex items-center gap-4 border-b py-3 text-[13px] font-medium sm:gap-7">
      <Link href="/" aria-label="Tanav Poswal home" className="inline-flex h-10 items-center" data-cuelume-navigate>
        <svg width="34" height="24" viewBox="0 0 34 24" fill="currentColor" aria-hidden>
          <path d="M4 2h14l-1.4 5H12l-4 15H2.5L6.6 7H2.5zM20 2h8l4 4-2 7-4 3h-5.8l-1.6 6H13L18.5 2zm2.8 5-1.2 4H25l1.3-1 0.5-2-1-1z" />
        </svg>
      </Link>
      <div className="flex min-w-0 items-center gap-4 text-muted-foreground sm:gap-6 [&_a]:py-3 [&_a:hover]:text-foreground">
        <Link href="/#projects" data-cuelume-select>Projects</Link>
        <Link href="/#experience" className="max-[430px]:hidden" data-cuelume-select>Experience</Link>
        <Link href="/#open-source" className="hidden md:inline" data-cuelume-select>Open source</Link>
        <Link href="/blog" data-cuelume-navigate>Writing</Link>
      </div>
      <div className="ml-auto flex items-center gap-5">
        <a href="https://cal.com/tanav29" className="hidden items-center gap-2 text-xs text-muted-foreground hover:text-foreground sm:flex">
          <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_0_4px_#34d39915]" />
          Open to work
        </a>
        <a href={resumeUrl} target="_blank" rel="noreferrer" data-cuelume-open className="inline-flex h-9 items-center gap-1.5 rounded-lg border bg-white/5 px-3 hover:bg-white/10">
          Résumé <ArrowUpRight size={15} aria-hidden />
        </a>
      </div>
    </nav>
  );
}
