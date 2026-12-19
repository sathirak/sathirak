import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/modules/shared/utils/blog";

interface Props {
	post: BlogPost;
}

export const FeaturedPost = ({ post }: Props) => {
	const readTime =
		post.readingTimeMinutes === 1
			? "1 min read"
			: `${post.readingTimeMinutes} min read`;

	return (
		<section className="w-full max-w-wide">
			<Link
				href={`/devlog/${post.slug}`}
				className="group grid overflow-hidden rounded-tile border border-hairline bg-surface transition-colors hover:border-ink-subtle md:grid-cols-2"
			>
				<div className="relative aspect-video bg-parchment md:aspect-auto md:min-h-[340px]">
					<Image
						src={`/content/${post.slug}/assets/main.jpg`}
						alt=""
						fill
						sizes="(min-width: 768px) 50vw, 100vw"
						className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
					/>
				</div>
				<div className="flex flex-col justify-center gap-3 p-8 sm:p-12">
					<p className="text-caption uppercase tracking-wide text-ink-subtle">
						Latest
					</p>
					<h2 className="text-display-md text-ink">{post.title}</h2>
					{post.description && (
						<p className="text-body text-ink-muted">{post.description}</p>
					)}
					<p className="text-caption text-ink-subtle">
						{new Date(post.date).toLocaleDateString("en-US", {
							year: "numeric",
							month: "long",
							day: "numeric",
						})}{" "}
						· {readTime}
					</p>
					<span className="press mt-2 flex w-fit items-center gap-1.5 rounded-pill bg-brand-primary px-4 py-2 text-caption font-medium text-white transition-colors group-hover:bg-brand-primary-hover">
						Read the post
						<ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
					</span>
				</div>
			</Link>
		</section>
	);
};
