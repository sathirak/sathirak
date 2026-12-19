"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * "Creator" nav entry, shown only when the site is served in creator mode
 * (`nix run . -- --creator`). The static export doesn't know the serving mode,
 * so this asks the server's creator API at runtime. It is hidden inside the
 * creator area itself.
 */
export const CreatorNavLink = () => {
	const pathname = usePathname();
	const [enabled, setEnabled] = useState(false);

	useEffect(() => {
		let cancelled = false;
		fetch("/creator/api/status")
			.then((res) => (res.ok ? res.json() : null))
			.then((status) => {
				if (!cancelled) setEnabled(status?.creator === true);
			})
			.catch(() => {
				// Creator API not available (normal mode or plain static hosting)
			});
		return () => {
			cancelled = true;
		};
	}, []);

	if (!enabled || pathname?.startsWith("/creator")) return null;

	return (
		<Link
			href="/creator"
			className="rounded-pill bg-brand-primary px-4 py-1.5 text-caption font-medium text-white transition-[background-color,transform] hover:bg-brand-primary-hover active:scale-95"
		>
			Creator
		</Link>
	);
};
