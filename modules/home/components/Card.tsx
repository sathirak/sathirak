"use client";
import { formatDistanceToNow } from "date-fns";
import Image from "next/image";
import { useState } from "react";

interface Props {
	title: string;
	date: Date;
	readTime: string;
	slug: string;
	description: string;
	image: {
		alt: string;
	};
}

export const Card = (data: Props) => {
	const [isLoading, setIsLoading] = useState(true);
	const relativeDate = formatDistanceToNow(data.date, { addSuffix: true });

	return (
		<a href={`/devlog/${data.slug}`} className="group block h-full">
			<article
				className="flex h-full flex-col overflow-hidden rounded-tile border border-hairline bg-surface transition-colors duration-200 hover:border-ink-subtle"
				id={data.slug}
			>
				<div className="relative aspect-video w-full overflow-hidden bg-parchment">
					{isLoading && (
						<div className="absolute inset-0 animate-pulse bg-parchment" />
					)}
					<Image
						className={`h-full w-full select-none object-cover transition-opacity duration-300 ${
							isLoading ? "opacity-0" : "opacity-100"
						}`}
						loading="eager"
						onLoad={() => setIsLoading(false)}
						src={`/content/${data.slug}/assets/main.jpg`}
						alt={data.image.alt}
						width={900}
						height={400}
					/>
				</div>
				<div className="flex flex-1 flex-col gap-1.5 p-5">
					<h2 className="text-body-strong text-ink transition-colors group-hover:text-brand-primary">
						{data.title}
					</h2>
					{data.description && (
						<p className="line-clamp-2 text-caption text-ink-muted">
							{data.description}
						</p>
					)}
					<p className="mt-auto pt-2 text-fine-print text-ink-subtle">
						{relativeDate} · {data.readTime}
					</p>
				</div>
			</article>
		</a>
	);
};
