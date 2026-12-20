"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/work/", label: "Work" },
  { href: "/blog/", label: "Writing" },
  { href: "/about/", label: "About" },
] as const;

export function SiteNav() {
  const pathname = usePathname();

  return (
    <nav className="site-nav primary-nav" aria-label="Primary">
      {links.map((link) => {
        const current = pathname === link.href || pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={current ? "nav-pill nav-pill-active" : "nav-pill"}
            aria-current={current ? "page" : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
