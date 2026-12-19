import Image from "next/image";
import Link from "next/link";
import { CreatorNavLink } from "@/modules/creator/components/CreatorNavLink";
import OrangeImage from "@/public/assets/icons/orange.png";

export const Header = () => {
	return (
		<header className="sticky top-0 z-20 w-full border-b border-hairline bg-canvas/80 backdrop-blur-md">
			<div className="mx-auto flex h-[52px] w-full max-w-wide items-center justify-between px-4 sm:px-6">
				<Link
					href="/"
					className="press flex select-none items-center gap-2.5"
					aria-label="Sathira's Grotto home"
				>
					<Image
						src={OrangeImage}
						className="size-7"
						alt=""
						width={100}
						height={100}
					/>
					<span className="text-[15px] font-semibold tracking-[-0.2px]">
						Sathira&apos;s Grotto
					</span>
				</Link>
				<nav className="flex items-center gap-5">
					<Link
						href="/devlog"
						className="hidden text-caption text-ink-muted transition-colors hover:text-ink sm:block"
					>
						Devlog
					</Link>
					<Link
						href="/bio"
						className="hidden text-caption text-ink-muted transition-colors hover:text-ink sm:block"
					>
						Bio
					</Link>
					<CreatorNavLink />
				</nav>
			</div>
		</header>
	);
};
