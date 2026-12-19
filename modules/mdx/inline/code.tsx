interface Props {
	className?: string;
	children: string;
}

export const Code = (data: Props) => (
	<code className="break-words rounded-utility border border-hairline bg-parchment px-1.5 py-0.5 font-mono text-[0.875em] text-ink">
		{data.children}
	</code>
);
