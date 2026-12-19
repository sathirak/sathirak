import type { HTMLAttributes } from "react";

const slugify = (text?: string): string => {
	if (!text) return "";
	return text
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/(^-|-$)/g, "");
};

const headingBase =
	"font-semibold tracking-[-0.02em] text-ink mt-10 mb-4 transition-colors hover:text-ink-muted";

export const H1 = (props: HTMLAttributes<HTMLHeadingElement>) => {
	const id = slugify(props.children?.toString());
	return (
		<h1 className={`text-display-lg ${headingBase}`} {...props} id={id}>
			<a href={`#${id}`}>{props.children}</a>
		</h1>
	);
};

export const H2 = (props: HTMLAttributes<HTMLHeadingElement>) => {
	const id = slugify(props.children?.toString());
	return (
		<h2 className={`text-display-md ${headingBase}`} {...props} id={id}>
			<a href={`#${id}`}>{props.children}</a>
		</h2>
	);
};

export const H3 = (props: HTMLAttributes<HTMLHeadingElement>) => {
	const id = slugify(props.children?.toString());
	return (
		<h3 className={`text-tagline ${headingBase}`} {...props} id={id}>
			<a href={`#${id}`}>{props.children}</a>
		</h3>
	);
};

export const H4 = (props: HTMLAttributes<HTMLHeadingElement>) => {
	const id = slugify(props.children?.toString());
	return (
		<h4 className={`text-body-strong ${headingBase}`} {...props} id={id}>
			<a href={`#${id}`}>{props.children}</a>
		</h4>
	);
};

export const H5 = (props: HTMLAttributes<HTMLHeadingElement>) => {
	const id = slugify(props.children?.toString());
	return (
		<h5 className={`text-caption-strong ${headingBase}`} {...props} id={id}>
			<a href={`#${id}`}>{props.children}</a>
		</h5>
	);
};

export const H6 = (props: HTMLAttributes<HTMLHeadingElement>) => {
	const id = slugify(props.children?.toString());
	return (
		<h6 className={`text-caption-strong ${headingBase}`} {...props} id={id}>
			<a href={`#${id}`}>{props.children}</a>
		</h6>
	);
};
