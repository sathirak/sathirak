import Link from "next/link";

import { ArrowLeftIcon } from "@/components/icons/Icons";

export default function NotFound() {
  return (
    <div className="not-found">
      <p className="not-found-code">404</p>
      <h1>Page not found</h1>
      <p className="page-lead">The page you are looking for does not exist or has moved.</p>
      <div className="hero-actions">
        <Link href="/" className="btn btn-primary">
          <ArrowLeftIcon size={16} weight="bold" aria-hidden="true" />
          Back to home
        </Link>
        <Link href="/blog/" className="btn btn-secondary">
          Browse writing
        </Link>
      </div>
    </div>
  );
}
