import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";

import type { MDXProps } from "mdx/types";
import type { ComponentType } from "react";
import { cache } from "react";

const contentDirectory = path.join(process.cwd(), "public/content");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WORDS_PER_MINUTE = 210;

export interface PostMetadata {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingMinutes: number;
  coverSrc: string | null;
}

export interface PostModule {
  default: ComponentType<MDXProps>;
  metadata: PostMetadata;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMdxComponent(value: unknown): value is ComponentType<MDXProps> {
  return typeof value === "function";
}

function estimateReadingMinutes(source: string): number {
  const withoutExports = source.replace(/^export\s+const\s+metadata\s*=\s*\{[\s\S]*?\};/m, "");
  const plain = withoutExports
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ");
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

async function resolveCoverSrc(slug: string): Promise<string | null> {
  const coverPath = path.join(contentDirectory, slug, "assets", "main.jpg");
  try {
    await access(coverPath);
    return `/content/${slug}/assets/main.jpg`;
  } catch {
    return null;
  }
}

function readMetadata(
  value: unknown,
  slug: string,
  readingMinutes: number,
  coverSrc: string | null,
): PostMetadata {
  if (!isRecord(value)) {
    throw new Error(`Post ${slug} is missing metadata`);
  }

  const title = value.title;
  const date = value.date;
  const description = value.description;
  const metadataSlug = value.slug;

  if (typeof title !== "string" || title.length === 0) {
    throw new Error(`Post ${slug} is missing a title`);
  }
  if (typeof date !== "string" || date.length === 0) {
    throw new Error(`Post ${slug} is missing a date`);
  }
  if (typeof metadataSlug === "string" && metadataSlug !== slug) {
    throw new Error(`Post ${slug} has a mismatched slug`);
  }

  return {
    slug,
    title,
    date,
    description: typeof description === "string" ? description : "",
    readingMinutes,
    coverSrc,
  };
}

export function isPostSlug(slug: string): boolean {
  return slugPattern.test(slug);
}

export const getPostSlugs = cache(async (): Promise<string[]> => {
  const entries = await readdir(contentDirectory, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory() && isPostSlug(entry.name))
    .map((entry) => entry.name)
    .toSorted();
});

export const getPost = cache(async (slug: string): Promise<PostModule | null> => {
  if (!isPostSlug(slug)) {
    return null;
  }

  const slugs = await getPostSlugs();
  if (!slugs.includes(slug)) {
    return null;
  }

  const mdxPath = path.join(contentDirectory, slug, "main.mdx");
  const [loaded, rawSource, coverSrc] = await Promise.all([
    import(`../public/content/${slug}/main.mdx`) as Promise<unknown>,
    readFile(mdxPath, "utf8"),
    resolveCoverSrc(slug),
  ]);

  if (!isRecord(loaded) || !isMdxComponent(loaded.default)) {
    throw new Error(`Post ${slug} did not export a component`);
  }

  return {
    default: loaded.default,
    metadata: readMetadata(loaded.metadata, slug, estimateReadingMinutes(rawSource), coverSrc),
  };
});

export const getAllPosts = cache(async (): Promise<PostMetadata[]> => {
  const slugs = await getPostSlugs();
  const posts = await Promise.all(
    slugs.map(async (slug) => {
      const post = await getPost(slug);
      if (post === null) {
        throw new Error(`Post ${slug} could not be loaded`);
      }
      return post.metadata;
    }),
  );

  return posts.toSorted((left, right) => right.date.localeCompare(left.date));
});

export async function getAdjacentPosts(slug: string): Promise<{
  newer: PostMetadata | null;
  older: PostMetadata | null;
}> {
  const posts = await getAllPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) {
    return { newer: null, older: null };
  }
  return {
    newer: index > 0 ? (posts[index - 1] ?? null) : null,
    older: index < posts.length - 1 ? (posts[index + 1] ?? null) : null,
  };
}
