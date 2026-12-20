import Image from "next/image";
import Link from "next/link";

import { SiteNav } from "@/components/layout/SiteNav";
import { SocialLink } from "@/components/layout/SocialLink";

export function Header() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          <Image
            src="/assets/icons/logo.png"
            alt=""
            width={48}
            height={48}
            loading="eager"
            className="brand-mark"
          />
          <span>Sathira</span>
        </Link>

        <div className="site-header-end">
          <SiteNav />
          <div className="header-divider" aria-hidden="true" />
          <nav className="site-nav social-nav" aria-label="Social">
            <SocialLink network="github" />
            <SocialLink network="x" />
          </nav>
        </div>
      </div>
    </header>
  );
}
