import "./global.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "./components/nav";
import { Geist } from "next/font/google";
import { PostHogProvider } from "./components/PostHogProvider";
import { ThemeProvider } from "./components/theme-provider";
import { FeedbackButton } from "./components/feedback";
import { SoundToggle } from "./components/sound-toggle";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/site";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

const socialImage = {
  url: `${SITE_URL}/og.png?v=2`,
  width: 1200,
  height: 630,
  alt: "Tanav Poswal, Software Engineer. I build developer tools, AI workspaces, and real-time systems.",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tanav Poswal | Software Engineer",
    template: "%s",
  },
  description:
    "Tanav Poswal is a software engineer in India building developer tools, AI workspaces, and real-time systems. Explore projects, merged contributions, and experience.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Tanav Poswal",
    images: [socialImage],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tanavtwt",
    creator: "@tanavtwt",
    images: [socialImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "eZSdmzAXlLkKhNJzfgwDqWORghxnJ8qR9_CHdAh5-xw",
    yandex: "14d2e73487fa6c71",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Tanav Poswal",
  url: SITE_URL,
  description: "Software engineer building products with small teams, from prototypes to production.",
  jobTitle: "Software Engineer",
  sameAs: [
    "https://github.com/tanav29",
    "https://www.linkedin.com/in/tanav29",
    "https://x.com/tanavtwt",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("dark font-sans", geist.variable)}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="antialiased overflow-y-scroll">
        <TooltipProvider>
          <ThemeProvider attribute="class" forcedTheme="dark">
            <PostHogProvider>
              <div className="site-shell">
                <Navbar />
                <main id="main-content" className="site-main">
                  {children}
                </main>
                <footer className="site-footer">
                  <span>© 2027 Tanav Poswal</span>
                  <div className="flex items-center gap-4">
                    <SoundToggle />
                    <Link href="/myworkflow" className="section-link" data-cuelume-navigate>My workflow</Link>
                    <FeedbackButton />
                  </div>
                </footer>
              </div>
            </PostHogProvider>
          </ThemeProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
