import type { HTMLAttributes } from "react";

export const P = (props: HTMLAttributes<HTMLParagraphElement>) => (
	<p className="my-5 text-body leading-[1.47] text-ink" {...props} />
);
