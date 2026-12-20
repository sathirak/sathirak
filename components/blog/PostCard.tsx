import Image from "next/image";
import Link from "next/link";

import { ArrowRightIcon, ClockIcon } from "@/components/icons/Icons";
import { formatDate } from "@/lib/format";
import type { PostMetadata } from "@/lib/posts";

interface PostCardProps {
  post: PostMetadata;
  variant?: "featured" | "grid";
  preloadImage?: boolean;
}

export function PostCard({ post, variant = "grid", preloadImage = false }: PostCardProps) {
  const isFeatured = variant === "featured";

  return (
    <article className={isFeatured ? "post-card post-card-featured" : "post-card"}>
      <Link href={`/blog/${post.slug}/`} className="post-card-link">
        {post.coverSrc ? (
          <div className="post-card-media">
            <Image
              src={post.coverSrc}
              alt=""
              width={1200}
              height={675}
              loading={preloadImage ? "eager" : "lazy"}
              className="post-card-image"
            />
          </div>
        ) : null}

        <div className="post-card-body">
          <div className="post-meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span className="meta-dot" aria-hidden="true" />
            <span className="post-read-time">
              <ClockIcon size={14} weight="regular" aria-hidden="true" />
              {post.readingMinutes} min read
            </span>
          </div>

          <h3 className="post-card-title">{post.title}</h3>

          {post.description ? <p className="post-card-description">{post.description}</p> : null}

          <span className="post-card-cta">
            Read article
            <ArrowRightIcon size={15} weight="bold" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
