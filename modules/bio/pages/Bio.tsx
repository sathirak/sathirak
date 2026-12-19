import Image from "next/image";

export const Bio = () => {
	return (
		<main className="flex flex-col items-center px-4 sm:px-6">
			<div className="mt-16 w-full max-w-wide sm:mt-24">
				<div className="flex flex-col gap-12 lg:flex-row lg:gap-16">
					{/* Left column - bio and connect */}
					<div className="max-w-xl flex-1">
						<h1 className="text-display-lg text-ink">Sathira</h1>
						<section className="mt-6 text-body leading-[1.47] text-ink">
							<p className="mb-4">
								I am an Engineer specializing in Systems Engineering and DevOps.
							</p>
							<p className="mb-4">
								Currently pursuing my undergraduate degree at SLIIT, Colombo,
								Sri Lanka, my engineering journey began early with server
								management and programming. This foundation has since evolved
								into a specialization in Computer Architecture and
								Infrastructure.
							</p>
							<p>
								With a particular passion for low-level systems, a Rustacean and
								a Kubestronaut. Also a great cook!
							</p>
						</section>

						<section className="mt-12 border-t border-hairline pt-8">
							<h2 className="text-tagline text-ink">Connect</h2>
							<div className="mt-4 flex flex-col gap-3 text-body">
								<a
									href="https://github.com/sathirak"
									target="_blank"
									rel="noopener noreferrer"
									className="text-brand-primary transition-colors hover:text-brand-secondary"
								>
									GitHub
								</a>
								<a
									href="https://linkedin.com/in/sathirak"
									target="_blank"
									rel="noopener noreferrer"
									className="text-brand-primary transition-colors hover:text-brand-secondary"
								>
									LinkedIn
								</a>
							</div>
						</section>
					</div>

					{/* Right column - profile image */}
					<div className="flex-1 lg:max-w-2xl">
						<div className="sticky top-16 aspect-[3/4] w-full overflow-hidden rounded-tile bg-parchment">
							<Image
								src="/profile.jpg"
								alt="Profile photo"
								width={4284}
								height={5712}
								className="h-full w-full object-cover"
								priority
							/>
						</div>
					</div>
				</div>
			</div>
		</main>
	);
};
