import fs from "fs";
import path from "node:path";
import matter from "gray-matter";

// Keep the directory statically traceable so Next bundles the posts for SSR.
const blogDirectory = path.join(process.cwd(), "blogs");

export default function getBlogMetadata() {
  const markdownPosts = fs.readdirSync(blogDirectory).filter((file) => file.endsWith(".md"));

  const posts = markdownPosts.map((filename) => {
    const fileContents = fs.readFileSync(path.join(blogDirectory, filename), "utf8");
    const matterResult = matter(fileContents);
    return {
      title: matterResult.data.title,
      date: new Date(matterResult.data.date),
      slug: filename.replace(".md", ""),
    };
  });
  posts.sort((a, b) => b.date.getTime() - a.date.getTime());
  return posts;
}
