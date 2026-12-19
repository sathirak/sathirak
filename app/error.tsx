"use client";

export default function Error({
	error,
	reset,
}: {
	error: Error & { digest?: string };
	reset: () => void;
}) {
	return (
		<main className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-6 text-center">
			<h1 className="bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-tertiary bg-clip-text text-9xl font-bold text-transparent">
				500
			</h1>
			<p className="max-w-xl text-body text-ink-muted">{error.message}</p>
			<button
				type="button"
				onClick={reset}
				className="rounded-pill bg-brand-primary px-5 py-2 text-caption font-medium text-white transition-[background-color,transform] hover:bg-brand-primary-hover active:scale-95"
			>
				Try again
			</button>
		</main>
	);
}
