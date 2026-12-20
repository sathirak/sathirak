import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarBlankIcon,
  ClockIcon,
} from "@/components/icons/Icons";
import { formatDate } from "@/lib/format";
import { getAdjacentPosts, getPost, getPostSlugs } from "@/lib/posts";

export const dynamicParams = false;

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (post === null) {
    return { title: "Post not found" };
  }

  return {
    title: post.metadata.title,
    description: post.metadata.description || undefined,
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, adjacent] = await Promise.all([getPost(slug), getAdjacentPosts(slug)]);

  if (post === null) {
    notFound();
  }

  const Content = post.default;

  return (
    <article className="article-page">
      <div className="article-back-row">
        <Link href="/blog/" className="back-link">
          <ArrowLeftIcon size={15} weight="bold" aria-hidden="true" />
          All writing
        </Link>
      </div>

      <header className="article-header">
        <div className="article-meta">
          <span className="article-meta-item">
            <CalendarBlankIcon size={15} weight="regular" aria-hidden="true" />
            <time dateTime={post.metadata.date}>{formatDate(post.metadata.date)}</time>
          </span>
          <span className="meta-dot" aria-hidden="true" />
          <span className="article-meta-item">
            <ClockIcon size={15} weight="regular" aria-hidden="true" />
            {post.metadata.readingMinutes} min read
          </span>
        </div>

        <h1 className="article-title">{post.metadata.title}</h1>

        {post.metadata.description ? (
          <p className="article-description">{post.metadata.description}</p>
        ) : null}

        {post.metadata.coverSrc ? (
          <figure className="article-cover">
            <Image
              src={post.metadata.coverSrc}
              alt=""
              width={1600}
              height={900}
              preload
              className="article-cover-image"
            />
          </figure>
        ) : null}
      </header>

      <div className="post-body">
        <Content />
      </div>

      {adjacent.newer || adjacent.older ? (
        <nav className="article-pager" aria-label="More articles">
          {adjacent.newer ? (
            <Link href={`/blog/${adjacent.newer.slug}/`} className="pager-card">
              <span className="pager-label">
                <ArrowLeftIcon size={14} weight="bold" aria-hidden="true" />
                Newer post
              </span>
              <span className="pager-title">{adjacent.newer.title}</span>
            </Link>
          ) : (
            <div />
          )}

          {adjacent.older ? (
            <Link href={`/blog/${adjacent.older.slug}/`} className="pager-card pager-card-next">
              <span className="pager-label">
                Older post
                <ArrowRightIcon size={14} weight="bold" aria-hidden="true" />
              </span>
              <span className="pager-title">{adjacent.older.title}</span>
            </Link>
          ) : null}
        </nav>
      ) : null}
    </article>
  );
}
