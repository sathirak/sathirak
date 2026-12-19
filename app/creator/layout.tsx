import { notFound } from "next/navigation";
import { CreatorTabs } from "@/modules/creator/components/CreatorTabs";

/**
 * The creator UI needs the creator API, which only exists when the site is
 * served by `nix run . -- --creator`. Outside that mode the route should not
 * be reachable; `next dev` has no creator API, so it 404s there as well
 * (set GROTTO_CREATOR=1 to preview the UI in development).
 */
export default function CreatorLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	if (
		process.env.NODE_ENV === "development" &&
		process.env.GROTTO_CREATOR !== "1"
	) {
		notFound();
	}

	return (
		<main className="flex flex-col items-center px-4 sm:px-6">
			<div className="w-full max-w-content py-10 sm:py-16">
				<div className="mb-8 flex flex-wrap items-end justify-between gap-4">
					<div>
						<h1 className="text-display-lg text-ink">Creator</h1>
						<p className="mt-1 text-body text-ink-muted">
							Write, organize and publish posts.
						</p>
					</div>
					<CreatorTabs />
				</div>
				{children}
			</div>
		</main>
	);
}
