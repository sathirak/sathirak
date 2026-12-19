import type { HTMLAttributes } from "react";

export const Pre = (props: HTMLAttributes<HTMLPreElement>) => (
	<pre className="my-6 block overflow-x-auto" {...props} />
);
