import { cachedGithubData } from "@/lib/github-cache";

const all = "author:tanav29 is:pr is:public";
const merged = `${all} is:merged`;

function searchUrl(query: string) {
  return `https://github.com/search?q=${encodeURIComponent(query)}&type=pullrequests`;
}

async function getCount(query: string) {
  try {
    return await cachedGithubData(`github:search:${query}`, async () => {
      const response = await fetch(
        `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=1`,
        {
          headers: { Accept: "application/vnd.github+json", "User-Agent": "tanav-portfolio" },
          next: { revalidate: 3600 },
          signal: AbortSignal.timeout(4000),
        },
      );
      if (!response.ok) throw new Error(`GitHub search failed: ${response.status}`);
      const data = await response.json();
      if (data.incomplete_results || typeof data.total_count !== "number") {
        throw new Error("Incomplete GitHub search result");
      }
      return data.total_count as number;
    });
  } catch {
    return null;
  }
}

export default async function PullRequestCounts() {
  const [total, mergedCount] = await Promise.all([getCount(all), getCount(merged)]);

  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
      <a href={searchUrl(all)} className="section-link" title="All public pull requests">
        {total !== null && <span className="font-medium text-foreground">{total}</span>}
        {total === null ? "All PRs" : "PRs"}
      </a>
      <span aria-hidden>·</span>
      <a href={searchUrl(merged)} className="section-link" title="Merged public pull requests">
        {mergedCount !== null && <span className="font-medium text-foreground">{mergedCount}</span>}
        {mergedCount === null ? "Merged PRs" : "merged"} ↗
      </a>
    </div>
  );
}
