import type { Metadata } from "next";

import { PostCard } from "@/components/blog/PostCard";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Writing",
  description: "Notes on systems, infrastructure, and whatever rabbit hole I fell into.",
};

export default async function BlogPage() {
  const posts = await getAllPosts();
  const leadPost = posts[0] ?? null;
  const remainingPosts = posts.slice(1);

  return (
    <div className="page">
      <header className="page-header">
        <h1>Writing</h1>
        <p className="page-lead">
          Notes on computer architecture, Kubernetes homelabs, health monitoring, and Linux
          workflows.
        </p>
      </header>

      {leadPost ? (
        <div className="writing-showcase">
          <PostCard post={leadPost} variant="featured" preloadImage />
          {remainingPosts.length > 0 ? (
            <div className="post-grid">
              {remainingPosts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <p className="empty-state">No posts yet.</p>
      )}
    </div>
  );
}
