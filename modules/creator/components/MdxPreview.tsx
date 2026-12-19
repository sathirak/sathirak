"use client";

import { MDXProvider } from "@mdx-js/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState, type ReactNode } from "react";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { useMDXComponents } from "@/mdx-components";
import { PreviewErrorBoundary } from "@/modules/creator/components/PreviewErrorBoundary";

interface Props {
	source: string;
}

/** Imports/exports can't be evaluated in the browser preview. */
const stripModuleSyntax = (source: string) =>
	source.replace(/^\s*import\s.+$/gm, "").replace(/^\s*export\s.+$/gm, "");

/**
 * Compiles the MDX body in the browser and renders it with the same component
 * map as the real site, so the preview matches the published article.
 */
export const MdxPreview = ({ source }: Props) => {
	const components = useMDXComponents({});
	const [content, setContent] = useState<ReactNode>(null);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		const timer = setTimeout(async () => {
			try {
				const { evaluate } = await import("@mdx-js/mdx");
				const mod = await evaluate(stripModuleSyntax(source), {
					Fragment,
					jsx,
					jsxs,
					useMDXComponents: () => components,
					remarkPlugins: [remarkMath],
					rehypePlugins: [rehypeKatex],
					development: false,
				});
				const Content = mod.default;
				if (!cancelled) {
					setContent(<Content />);
					setError(null);
				}
			} catch (err) {
				if (!cancelled) setError((err as Error).message);
			}
		}, 350);

		return () => {
			cancelled = true;
			clearTimeout(timer);
		};
	}, [source]);

	if (error) {
		return (
			<pre className="whitespace-pre-wrap break-words rounded-utility bg-parchment p-3 font-mono text-fine-print text-red-600">
				{error}
			</pre>
		);
	}

	if (!content) {
		return <p className="text-caption text-ink-subtle">Rendering preview…</p>;
	}

	return (
		<MDXProvider components={components}>
			<PreviewErrorBoundary>
				<div className="prose prose-zinc max-w-none">{content}</div>
			</PreviewErrorBoundary>
		</MDXProvider>
	);
};
