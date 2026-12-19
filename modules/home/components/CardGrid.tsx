import { Card } from "@/modules/home/components/Card";
import type { BlogPost } from "@/modules/shared/utils/blog";

interface Props {
	posts: BlogPost[];
}

export const CardGrid = ({ posts }: Props) => {
	const cardData = posts.map((post) => {
		const readTime =
			post.readingTimeMinutes === 1
				? "1 min read"
				: `${post.readingTimeMinutes} min read`;

		return {
			title: post.title,
			date: post.date,
			readTime,
			slug: post.slug,
			description: post.description,
			image: {
				alt: `${post.title} cover image`,
			},
		};
	});

	return (
		<section className="my-8 grid w-full max-w-wide grid-cols-1 gap-5 pb-8 sm:my-12 sm:grid-cols-2 xl:grid-cols-3">
			{cardData.map((card) => (
				<Card key={card.slug} {...card} />
			))}
		</section>
	);
};
