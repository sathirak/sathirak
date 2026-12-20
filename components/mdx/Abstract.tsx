import type { ReactNode } from "react";

export function Abstract({ children }: { children: ReactNode }) {
  return (
    <aside className="abstract" aria-label="Abstract">
      <p className="abstract-label">Abstract</p>
      <div className="abstract-body">{children}</div>
    </aside>
  );
}
