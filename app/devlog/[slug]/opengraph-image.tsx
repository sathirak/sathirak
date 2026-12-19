import { ImageResponse } from "next/og";
import {
	getAllBlogPosts,
	getPublishedSlugs,
} from "@/modules/shared/utils/blog";

export const runtime = "nodejs";
export const contentType = "image/png";
export const dynamic = "force-static";

// Generate one OG image per blog post
export async function generateStaticParams() {
	const slugs = await getPublishedSlugs();
	return slugs.map((slug) => ({ slug }));
}

export default async function Image({
	params,
}: { params: Promise<{ slug: string }> }) {
	const { slug } = await params;
	const posts = await getAllBlogPosts();
	const post = posts.find((p) => p.slug === slug);

	if (!post) {
		return new ImageResponse(
			<div
				style={{
					fontSize: 64,
					background: "linear-gradient(to right, #14b8a6, #f97316, #eab308)",
					width: "100%",
					height: "100%",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					color: "white",
					fontWeight: "bold",
					fontFamily: "system-ui",
				}}
			>
				Post Not Found
			</div>,
			{
				width: 1200,
				height: 630,
			},
		);
	}

	const formattedDate = post.date.toLocaleDateString("en-US", {
		year: "numeric",
		month: "long",
		day: "numeric",
	});

	return new ImageResponse(
		<div
			style={{
				background:
					"linear-gradient(135deg, #14b8a6 0%, #f97316 50%, #eab308 100%)",
				width: "100%",
				height: "100%",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				color: "white",
				fontFamily: "system-ui",
				padding: "60px",
				textAlign: "center",
				fontSize: 48,
				fontWeight: "bold",
				lineHeight: 1.4,
			}}
		>
			{post.title} • {formattedDate} • {post.readingTimeMinutes} min read
		</div>,
		{
			width: 1200,
			height: 630,
		},
	);
}
