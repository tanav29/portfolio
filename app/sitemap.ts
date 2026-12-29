import type { MetadataRoute } from "next";
import getBlogMetadata from "@/lib/posts";
import { SITE_URL as baseUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["", "/projects", "/experience", "/blog", "/myworkflow", "/concurrency"];
  const posts = getBlogMetadata();
  return [
    ...staticPages.map((path) => ({ url: `${baseUrl}${path}`, lastModified: new Date() })),
    ...posts.map((post) => ({ url: `${baseUrl}/blog/${post.slug}`, lastModified: post.date })),
  ];
}

