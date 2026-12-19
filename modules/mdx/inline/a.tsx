import type { AnchorHTMLAttributes } from "react";

export const A = (props: AnchorHTMLAttributes<HTMLAnchorElement>) => (
	<a
		className="text-brand-primary underline decoration-brand-primary/40 underline-offset-2 transition-colors hover:text-brand-secondary hover:decoration-brand-secondary/40"
		target={props.href?.startsWith("http") ? "_blank" : undefined}
		rel={props.href?.startsWith("http") ? "noopener noreferrer" : undefined}
		{...props}
	/>
);
