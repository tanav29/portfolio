export interface Experience {
  company: string;
  img?: string;
  url?: string;
  role: string;
  period: string;
  location: string;
  description: string;
}

export const experience: Experience[] = [
  {
    company: "Meshery & Layer5",
    img: "/company/meshery.png",
    url: "https://github.com/meshery/meshery/pull/22308",
    role: "Open source contributor",
    period: "Sep – Dec 2026",
    location: "Remote",
    description: "Added automatic port selection to the Meshery CLI and reduced startup work on Layer5’s homepage.",
  },
  {
    company: "Hacktoberfest",
    img: "/company/hacktoberfest.png",
    url: "https://github.com/dodopayments/billingsdk/pull/273",
    role: "Open source contributor",
    period: "Oct – Nov 2025",
    location: "Remote",
    description: "Fixed the pricing slider in Dodo Payments’ open-source billing SDK.",
  },
  {
    company: "Cofounds",
    role: "Full Stack Intern",
    period: "Sep – Oct 2025",
    location: "Remote",
    description: "Cut query latency by 40% on a customer-facing feature and built 5+ type-safe APIs for a legacy refactor.",
  },
  {
    company: "BlockSeBlock",
    img: "/company/bsb.png",
    url: "https://blockseblock.com/",
    role: "Blockchain Engineer",
    period: "Jul – Sep 2025",
    location: "Remote",
    description: "Built decentralized applications in Rust for the Internet Computer network.",
  },
];
