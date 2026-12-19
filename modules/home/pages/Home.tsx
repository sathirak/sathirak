import { CardGrid } from "@/modules/home/components/CardGrid";
import { FeaturedPost } from "@/modules/home/components/FeaturedPost";
import { getAllBlogPosts } from "@/modules/shared/utils/blog";
import Link from "next/link";

export const Home = async () => {
	const posts = await getAllBlogPosts();
	const [featured, ...rest] = posts;

	return (
		<main className="flex flex-col items-center px-4 sm:px-6">
			<section className="w-full max-w-wide pb-10 pt-16 sm:pt-24">
				<h1 className="max-w-3xl text-hero-display text-ink">
					Stories about life <br />
					and engineering, by{" "}
					<Link href="/bio" className="group inline-block">
						<span className="inline-block whitespace-pre bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-tertiary bg-clip-text text-transparent transition-opacity hover:opacity-80">
							Sathira.
						</span>
					</Link>
				</h1>
				<p className="mt-5 max-w-xl text-body text-ink-muted">
					Notes on systems, infrastructure, and whatever rabbit hole I fell
					into.
				</p>
			</section>
			{featured && <FeaturedPost post={featured} />}
			{rest.length > 0 && <CardGrid posts={rest} />}
		</main>
	);
};
