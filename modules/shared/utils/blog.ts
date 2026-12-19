/**
 * Blog utilities - handles reading and parsing MDX blog posts
 * Centralized in modules/shared/utils for consistency with module pattern
 */

import fs from "fs";
import path from "path";

export interface BlogPost {
	slug: string;
	title: string;
	description: string;
	date: Date;
	readingTimeMinutes: number;
	published: boolean;
	order?: number;
}

interface ParsedMetadata {
	title?: string;
	description?: string;
	date?: string;
	published?: boolean;
	order?: number;
	[key: string]: unknown;
}

/**
 * Calculate reading time based on word count
 * Assumes ~200 words per minute
 */
function calculateReadingTime(content: string): number {
	const wordCount = content.split(/\s+/).length;
	return Math.ceil(wordCount / 200);
}

/**
 * Extract the `export const metadata = { ... }` object from an MDX file.
 * Returns null when the post has no metadata block.
 */
function parseMetadata(content: string): ParsedMetadata | null {
	const metadataMatch = content.match(/export const metadata = ({[\s\S]*?});/);
	if (!metadataMatch) return null;

	// Use Function constructor to safely evaluate the object literal
	return new Function(`return ${metadataMatch[1]}`)() as ParsedMetadata;
}

/**
 * Posts with an explicit `order` come first (ascending); everything else is
 * sorted by date, newest first.
 */
function comparePosts(a: BlogPost, b: BlogPost): number {
	if (a.order != null && b.order != null) return a.order - b.order;
	if (a.order != null) return -1;
	if (b.order != null) return 1;
	return b.date.getTime() - a.date.getTime();
}

/**
 * Read every post in public/content/{slug}/main.mdx, including unpublished
 * ones. Shared by the published-only helpers below and by the creator tooling.
 */
export function readAllPosts(): BlogPost[] {
	const contentDir = path.join(process.cwd(), "public/content");

	try {
		const folders = fs.readdirSync(contentDir, { withFileTypes: true });
		const posts: BlogPost[] = [];

		for (const folder of folders) {
			if (!folder.isDirectory()) continue;

			const mdxPath = path.join(contentDir, folder.name, "main.mdx");
			if (!fs.existsSync(mdxPath)) continue;

			try {
				const content = fs.readFileSync(mdxPath, "utf-8");
				const metadata = parseMetadata(content);
				if (!metadata) continue;

				// Get file modification time as fallback
				const stats = fs.statSync(mdxPath);
				const date = metadata.date
					? new Date(metadata.date)
					: new Date(stats.mtime);

				posts.push({
					slug: folder.name,
					title: metadata.title || folder.name,
					description: metadata.description || "",
					date,
					readingTimeMinutes: calculateReadingTime(content),
					published: metadata.published !== false,
					order:
						typeof metadata.order === "number" ? metadata.order : undefined,
				});
			} catch (error) {
				console.warn(`Error parsing metadata for ${folder.name}:`, error);
			}
		}

		return posts.sort(comparePosts);
	} catch (error) {
		console.error("Error reading blog posts:", error);
		return [];
	}
}

/**
 * Get all published blog slugs, in display order.
 */
export async function getPublishedSlugs(): Promise<string[]> {
	return readAllPosts()
		.filter((post) => post.published)
		.map((post) => post.slug);
}

/**
 * Get all published blog posts with metadata.
 */
export async function getAllBlogPosts(): Promise<BlogPost[]> {
	return readAllPosts().filter((post) => post.published);
}
