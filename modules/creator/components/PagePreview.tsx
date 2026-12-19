"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { MdxPreview } from "@/modules/creator/components/MdxPreview";
import { ContentHeader } from "@/modules/devlog/components/ContentHeader";

interface Props {
	slug: string;
	title: string;
	description: string;
	source: string;
	hasImage: boolean;
	onClose: () => void;
}

/**
 * Renders the current editor content inside the real article page layout
 * (header, cover image, prose body) without leaving the creator.
 */
export const PagePreview = ({
	slug,
	title,
	description,
	source,
	hasImage,
	onClose,
}: Props) => {
	const readingTimeMinutes = Math.max(
		1,
		Math.ceil(source.split(/\s+/).filter(Boolean).length / 200),
	);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose();
		};
		document.addEventListener("keydown", onKey);
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = previousOverflow;
		};
	}, [onClose]);

	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Page preview"
			className="fixed inset-0 z-50 overflow-y-auto bg-canvas animate-[page-in_200ms_ease-out]"
		>
			<div className="sticky top-0 z-10 flex items-center justify-between border-b border-hairline bg-canvas/80 px-4 py-2.5 backdrop-blur-md sm:px-6">
				<span className="text-caption text-ink-muted">Page preview</span>
				<button
					type="button"
					onClick={onClose}
					className="press flex items-center gap-1.5 rounded-pill border border-hairline px-3 py-1.5 text-caption text-ink transition-colors hover:bg-parchment"
				>
					<X className="size-4" />
					Close
				</button>
			</div>

			<article className="flex flex-col items-center">
				<ContentHeader
					slug={slug}
					title={title || "Untitled"}
					description={description}
					readingTimeMinutes={readingTimeMinutes}
					showImage={hasImage}
				/>
				<section className="my-10 w-full max-w-3xl px-6 text-body text-ink sm:px-8 lg:px-10">
					<MdxPreview source={source} />
				</section>
			</article>
		</div>
	);
};
