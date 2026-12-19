"use client";

import { FileText, PenLine } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
	{ href: "/creator", label: "Posts", icon: FileText, exact: true },
	{
		href: "/creator/editor",
		label: "New article",
		icon: PenLine,
		exact: false,
	},
];

export const CreatorTabs = () => {
	const pathname = usePathname();

	return (
		<nav className="flex w-fit items-center gap-1 rounded-pill bg-parchment p-1">
			{items.map((item) => {
				const active = item.exact
					? pathname === item.href
					: pathname?.startsWith(item.href);
				const Icon = item.icon;
				return (
					<Link
						key={item.href}
						href={item.href}
						className={`flex items-center gap-1.5 rounded-pill px-4 py-1.5 text-caption transition-colors ${
							active
								? "bg-surface text-ink font-medium"
								: "text-ink-muted hover:text-ink"
						}`}
					>
						<Icon className="size-3.5" />
						{item.label}
					</Link>
				);
			})}
		</nav>
	);
};
