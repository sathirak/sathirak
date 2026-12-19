"use client";

import { ContentHeader } from "@/modules/devlog/components/ContentHeader";
import { ScrollGuide } from "@/modules/devlog/components/ScrollGuide";

interface Props {
	children: React.ReactNode;
	slug: string;
	title: string;
	description: string;
	readingTimeMinutes: number;
}

export const Devlog = (props: Props) => {
	return (
		<main className="relative flex flex-col items-center">
			<ScrollGuide />
			<ContentHeader
				slug={props.slug}
				title={props.title}
				description={props.description}
				readingTimeMinutes={props.readingTimeMinutes}
			/>
			<section className="my-10 w-full max-w-3xl px-6 text-body text-ink sm:px-8 lg:px-10">
				{props.children}
			</section>
		</main>
	);
};
