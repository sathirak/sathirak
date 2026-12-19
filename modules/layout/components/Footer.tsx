const linkClass = "text-ink-muted transition-colors hover:text-ink";

export const Footer = () => {
	return (
		<footer className="mt-16 w-full border-t border-hairline bg-parchment">
			<div className="mx-auto flex w-full max-w-wide flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
				<div className="flex items-center gap-3 text-fine-print text-ink-muted">
					<span>© 2026 Sathira</span>
					<span aria-hidden="true">•</span>
					<a
						href="https://github.com/sathirak/sathirak/releases/tag/v1.0.0"
						target="_blank"
						rel="noopener noreferrer"
						className="font-mono hover:text-ink transition-colors"
					>
						v1.0.0
					</a>
				</div>
				<div className="flex gap-6 text-fine-print">
					<a
						href="https://github.com/sathirak"
						target="_blank"
						rel="noopener noreferrer"
						className={linkClass}
					>
						GitHub
					</a>
					<a
						href="https://linkedin.com/in/sathirak"
						target="_blank"
						rel="noopener noreferrer"
						className={linkClass}
					>
						LinkedIn
					</a>
					<a href="/feed.xml" className={linkClass}>
						RSS
					</a>
				</div>
			</div>
		</footer>
	);
};
