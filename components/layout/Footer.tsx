import Image from "next/image";
import Link from "next/link";

import { SocialLink } from "@/components/layout/SocialLink";

export function Footer() {
  return (
    <footer className="site-footer-wrap">
      <div className="site-footer">
        <div className="footer-identity">
          <Link href="/" className="footer-brand">
            <Image
              src="/assets/icons/logo.png"
              alt=""
              width={28}
              height={28}
              className="footer-mark"
            />
            <span>Sathira Kulathunga</span>
          </Link>
          <p className="footer-note">© 2026 · Colombo, Sri Lanka</p>
        </div>

        <nav className="site-nav footer-nav" aria-label="Footer">
          <Link href="/work/">Work</Link>
          <Link href="/blog/">Writing</Link>
          <Link href="/about/">About</Link>
          <a href="https://www.linkedin.com/in/sathirak" target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <div className="footer-socials">
            <SocialLink network="github" />
            <SocialLink network="x" />
          </div>
        </nav>
      </div>
    </footer>
  );
}
