import { ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getAllBlogPosts } from "@/modules/shared/utils/blog";

export const metadata = {
	title: "Devlog",
	description: "Read my latest blog posts and devlogs.",
};

export default async function DevlogPage() {
	const posts = await getAllBlogPosts();

	return (
		<main className="flex flex-col items-center px-4 sm:px-6">
			<div className="w-full max-w-content py-16 sm:py-24">
				<h1 className="text-display-lg text-ink">All Stories</h1>
				<p className="mt-2 text-body text-ink-muted">
					Every post and devlog, in reading order.
				</p>

				{posts.length === 0 ? (
					<div className="py-12 text-center text-body text-ink-muted">
						No blog posts yet. Check back soon!
					</div>
				) : (
					<div className="mt-10 border-t border-hairline">
						{posts.map((post) => (
							<Link
								key={post.slug}
								href={`/devlog/${post.slug}`}
								className="group flex items-center gap-6 border-b border-hairline py-6"
							>
								<div className="relative hidden aspect-video w-44 shrink-0 overflow-hidden rounded-utility bg-parchment sm:block">
									<Image
										src={`/content/${post.slug}/assets/main.jpg`}
										alt=""
										fill
										sizes="176px"
										className="object-cover"
									/>
								</div>
								<div className="min-w-0 flex-1">
									<h2 className="text-tagline text-ink transition-colors group-hover:text-brand-primary">
										{post.title}
									</h2>
									{post.description && (
										<p className="mt-1 line-clamp-2 text-body text-ink-muted">
											{post.description}
										</p>
									)}
									<p className="mt-2 text-caption text-ink-subtle">
										{new Date(post.date).toLocaleDateString("en-US", {
											year: "numeric",
											month: "long",
											day: "numeric",
										})}{" "}
										· {post.readingTimeMinutes} min read
									</p>
								</div>
								<ChevronRight className="size-5 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5" />
							</Link>
						))}
					</div>
				)}
			</div>
		</main>
	);
}
