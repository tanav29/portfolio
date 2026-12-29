import {
  AudioLines, CandlestickChart, CodeXml, FileSearch, GitBranch, Globe, Monitor,
  PenTool, ScanEye, SquareTerminal, Video, type LucideIcon,
} from "lucide-react";

export interface Project {
  img?: string;
  name: string;
  brief: string;
  icon: LucideIcon;
  color: string;
  git: string;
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
    name: "OpenDevin",
    icon: CodeXml,
    color: "#a996ff",
    git: "https://github.com/tanav29/opendevin",
    web: "https://opendevin.vercel.app",
    brief: "Run an AI coding agent in a sandbox, preview the app, and review each change before pushing to GitHub.",
    tech: ["Next.js", "AI SDK", "E2B", "PostgreSQL", "Express", "WebSocket"],
    featured: true,
    caseStudy: {
      problem: "Give developers control over code an agent writes.",
      implementation: "Connected E2B sandboxes to a live terminal and saved session history.",
      outcome: "Developers can inspect diffs, revert individual files, and push a branch.",
    },
  },
  {
    name: "Vidora",
    icon: Video,
    color: "#ff997e",
    img: "/images/vidora.png",
    git: "https://github.com/tanav29/vidora",
    info: "https://x.com/tanavtwt/status/2007356766284329173",
    brief: "Upload a video once and share a link that adapts playback quality to each viewer’s connection.",
    tech: ["FFmpeg", "Docker", "Redis", "Cloudflare R2", "Next.js", "PostgreSQL"],
    featured: true,
    caseStudy: {
      problem: "Large video files take time to process.",
      implementation: "Uploads go directly to R2. Docker workers pick up encoding jobs from Redis and retry failures.",
      outcome: "Users can track progress and share an adaptive HLS stream.",
    },
  },
  {
    name: "Desktop",
    icon: Monitor,
    color: "#80b4ff",
    git: "https://github.com/tanav29/desktop",
    web: "https://local-desktop.vercel.app",
    brief: "Launch isolated Linux desktops for AI agents from one CLI and watch each session in your browser.",
    tech: ["Python", "Docker", "Node.js", "noVNC"],
    featured: true,
  },
  {
    name: "TradeX",
    icon: CandlestickChart,
    color: "#5ad6ac",
    img: "/images/trading.png",
    git: "https://github.com/tanav29/trade",
    info: "https://x.com/tanavtwt/status/2008236317537431580",
    brief: "Practice trading with simulated orders, a live order book, and a portfolio that updates as trades settle.",
    tech: ["Bun", "Hono", "Redis", "PostgreSQL", "SSE", "Next.js"],
    featured: true,
    caseStudy: {
      problem: "Keep the trading dashboard in sync as orders match.",
      implementation: "Matched orders in Redis, persisted trades in PostgreSQL, and streamed updates over SSE.",
      outcome: "Traders can follow market depth, charts, and their holdings in real time.",
    },
  },
  {
    name: "Rhino",
    icon: SquareTerminal,
    color: "#f0bd73",
    git: "https://github.com/tanav29/rhino",
    web: "https://rhino-term.vercel.app",
    brief: "A desktop terminal that puts split shells, project files, and Git diffs in the same workspace.",
    tech: ["TypeScript", "Bun", "Electrobun", "xterm.js"],
    featured: true,
  },
  {
    name: "Road Vision",
    icon: ScanEye,
    color: "#62cedf",
    img: "/images/road-vision.png",
    git: "https://github.com/tanav29/road-vision",
    brief: "Detects vehicles, pedestrians, and road signs in live camera footage at about 30 frames per second.",
    tech: ["Python", "PyTorch", "YOLOv8", "OpenCV"],
    featured: true,
    caseStudy: {
      problem: "Detect road objects in a moving camera feed.",
      implementation: "Trained YOLOv8 on over 2 GB of images and added lane detection with OpenCV.",
      outcome: "The prototype overlays detections and flags nearby objects.",
    },
  },
  {
    name: "Gitdesk",
    icon: GitBranch,
    color: "#ff997e",
    git: "https://github.com/tanav29/gitdesk",
    web: "https://github.com/tanav29/gitdesk/releases",
    brief: "A native Git client for reviewing diffs and managing branches, stashes, and worktrees.",
    tech: ["Rust", "Git", "GitHub"],
  },
  {
    name: "VectorVault",
    icon: FileSearch,
    color: "#a996ff",
    git: "https://github.com/tanav29/rag",
    brief: "Index documents locally, test retrieval, and let AI agents search your collections through MCP.",
    tech: ["Python", "MCP", "Ollama"],
  },
  {
    name: "Draw CLI",
    icon: PenTool,
    color: "#f0bd73",
    git: "https://github.com/tanav29/draw-cli",
    brief: "Turn YAML or JSON into editable Excalidraw diagrams and export SVG or PNG offline.",
    tech: ["TypeScript", "Excalidraw", "SVG"],
  },
  {
    name: "Voice SDK",
    icon: AudioLines,
    color: "#62cedf",
    git: "https://github.com/tanav29/voice-sdk",
    brief: "React hooks for recording microphone input, monitoring levels, and playing back audio.",
    tech: ["TypeScript", "React", "Web Audio"],
  },
  {
    name: "Web Crawler",
    icon: Globe,
    color: "#5ad6ac",
    img: "/images/crawler.png",
    git: "https://github.com/tanav29/crawler",
    brief: "Crawl a website and search the same index from the command line or a React app.",
    tech: ["Bun", "TypeScript", "React", "SQLite"],
  },
];
