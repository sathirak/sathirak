"use client";

import { useEffect, useRef } from "react";
import { animate, stagger, text } from "animejs";
import { prefersReducedMotion } from "@/modules/shared/utils/motion";

interface Props {
	slug: string;
	title: string;
	description: string;
	readingTimeMinutes: number;
	showImage?: boolean;
}

export const ContentHeader = (props: Props) => {
	const titleRef = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		if (prefersReducedMotion()) return;
		if (titleRef.current) {
			text
				.split(titleRef.current, {
					lines: { wrap: "clip" },
				})
				.addEffect(({ lines }) =>
					animate(lines, {
						y: { to: ["100%", "0%"] },
						duration: 750,
						ease: "out(3)",
						delay: stagger(200),
					}),
				);
		}
	}, []);

	const readTimeText =
		props.readingTimeMinutes === 1
			? "1 min read"
			: `${props.readingTimeMinutes} min read`;

	return (
		<section className="w-full max-w-content px-6 pb-8 pt-16 sm:px-8 sm:pt-24">
			<p className="text-caption text-ink-subtle">{readTimeText}</p>
			<h1 ref={titleRef} className="mt-3 text-hero-display text-ink">
				{props.title}
			</h1>
			<p className="mt-5 max-w-2xl text-lead text-ink-muted">
				{props.description}
			</p>
			{props.showImage !== false && (
				<div className="relative mt-10 aspect-video w-full overflow-hidden rounded-tile bg-parchment">
					{/* biome-ignore lint/performance/noImgElement: static export of arbitrary content assets */}
					<img
						className="h-full w-full select-none object-cover"
						src={`/content/${props.slug}/assets/main.jpg`}
						alt={props.title}
					/>
				</div>
			)}
		</section>
	);
};
