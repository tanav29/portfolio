import {
  IconVideo,
  IconSearch,
  IconWorldSearch,
  IconChartLine,
} from "@tabler/icons-react";
import { TerminalIcon, ScanEyeIcon } from "lucide-react";

export interface Project {
  img: string;
  name: string;
  brief: string;
  icon: any;
  git?: string;
  video?: string;
  web?: string;
  info?: string;
  tech: string[];
  featured?: boolean;
  caseStudy?: {
    problem: string;
    implementation: string;
    outcome: string;
  };
}

export const projects: Project[] = [
  {
    img: "/images/opendevin.svg",
    icon: TerminalIcon,
    git: "https://github.com/tanav29/opendevin",
    name: "OpenDevin",
    brief: "An AI coding workspace with sandboxes, live terminals, and file diffs.",
    tech: ["Next.js", "Express", "AI SDK", "E2B", "PostgreSQL", "WebSocket"],
    featured: true,
    caseStudy: {
      problem: "Run agent code with visible, reviewable changes.",
      implementation: "E2B sandboxes, WebSocket terminals, saved sessions, and per-file revert.",
      outcome: "An experimental workspace for reviewing agent changes before pushing to GitHub.",
    },
  },
  {
    img: "/images/trading.png",
    icon: IconChartLine,
    git: "https://github.com/tanav29/trade",
    info: "https://x.com/tanavtwt/status/2008236317537431580",
    name: "Trading simulator",
    brief: "Simulated trading with order matching and live market depth.",
    tech: ["Next.js", "Hono", "Redis", "PostgreSQL", "SSE", "Turborepo"],
    featured: true,
    caseStudy: {
      problem: "Match orders and keep market data in sync.",
      implementation: "Redis order books, PostgreSQL persistence, and SSE updates in a typed Bun monorepo.",
      outcome: "Simulated trades, live order books, and portfolio tracking.",
    },
  },
  {
    img: "/images/vidora.png",
    icon: IconVideo,
    git: "https://github.com/tanav29/vidora",
    info: "https://x.com/tanavtwt/status/2007356766284329173?s=20",
    name: "Vidora",
    web: "https://vidora.tanav.me",
    brief:
      "Video uploads, queued transcoding, and adaptive HLS playback.",
    tech: ["Next.js", "FFmpeg", "Docker", "Redis", "PostgreSQL", "Cloudflare R2"],
    featured: true,
    caseStudy: {
      problem: "Process large videos without blocking API requests.",
      implementation: "Direct R2 uploads, Redis queues, and Docker workers with retries.",
      outcome: "Independent uploads and encoding with progress tracking; public UI demo.",
    },
  },
  {
    img: "/images/road-vision.png",
    icon: ScanEyeIcon,
    git: "https://github.com/tanav29/road-vision",
    name: "ADAS",
    brief: "Real-time vehicle, pedestrian, and road-sign detection.",
    tech: ["Python", "PyTorch", "YOLOv8", "OpenCV", "Matplotlib", "Google Colab"],
    featured: true,
    caseStudy: {
      problem: "Detect road objects from live camera footage.",
      implementation: "YOLOv8 trained on 2+ GB of footage, OpenCV lane detection, and proximity alerts.",
      outcome: "Experimental video overlays and tools for evaluating detections.",
    },
  },
  {
    img: "/images/opendevin.svg",
    icon: TerminalIcon,
    git: "https://github.com/tanav29/gitdesk",
    name: "Gitdesk",
    brief: "A desktop Git workspace for changes, history, branches, and GitHub.",
    tech: ["Rust", "Git", "GitHub"],
  },
  {
    img: "/images/opendevin.svg",
    icon: TerminalIcon,
    git: "https://github.com/tanav29/rhino",
    web: "https://rhino-term.vercel.app",
    name: "Rhino",
    brief: "A desktop terminal with split panes, workspaces, and shared sessions.",
    tech: ["Bun", "Electrobun", "xterm.js"],
  },
  {
    img: "/images/opendevin.svg",
    icon: TerminalIcon,
    git: "https://github.com/tanav29/draw-cli",
    name: "draw-cli",
    brief: "An agent-friendly CLI for editable Excalidraw drawings and image previews.",
    tech: ["TypeScript", "Excalidraw", "SVG"],
  },
  {
    img: "/images/scoutly.png",
    icon: IconSearch,
    git: "https://github.com/tanav29/scoutly",
    name: "scoutly",
    brief: "AI search with document parsing and web scraping.",
    tech: ["Python", "Langchain", "Vector DB", "Embeddings"],
  },
  {
    img: "/images/crawler.png",
    icon: IconWorldSearch,
    git: "https://github.com/tanav29/crawler",
    name: "crawler",
    brief: "A web crawler and search engine for any domain.",
    tech: ["Bun", "TypeScript", "React"],
  },
];
