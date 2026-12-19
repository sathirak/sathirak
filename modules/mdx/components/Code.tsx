"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import type { BundledLanguage } from "shiki";
import { codeToHtml } from "shiki";

interface Props {
	lang: string;
	code: BundledLanguage;
	file: string;
}

export const Code = (props: Props) => {
	const [copied, setCopied] = useState(false);
	const [highlighted, setHighlighted] = useState("");

	useEffect(() => {
		codeToHtml(props.code, {
			lang: props.lang,
			themes: { light: "catppuccin-latte", dark: "catppuccin-mocha" },
			defaultColor: false,
		}).then((html) => setHighlighted(html));
	}, [props.code, props.lang]);

	const setClipboardContent = () => {
		navigator.clipboard.writeText(props.code);
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	return (
		<article>
			<div className="my-6 rounded-tile border border-hairline text-sm">
				<div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
					<h6 className="font-mono text-fine-print text-ink-muted">
						{props.file?.trim()}
					</h6>
					<button
						type="button"
						onClick={setClipboardContent}
						className="rounded-utility p-1.5 text-ink-muted transition-colors hover:bg-parchment hover:text-ink"
						title="Copy to clipboard"
					>
						{copied ? (
							<Check className="size-4 text-emerald-500" />
						) : (
							<Copy className="size-4" />
						)}
					</button>
				</div>
				<div className="overflow-x-auto p-4">
					<code
						// biome-ignore lint/security/noDangerouslySetInnerHtml: shiki output is trusted
						dangerouslySetInnerHTML={{ __html: highlighted }}
					/>
				</div>
			</div>
		</article>
	);
};
