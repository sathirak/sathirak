import type {
	TableHTMLAttributes,
	TdHTMLAttributes,
	ThHTMLAttributes,
} from "react";

export const Table = ({
	children,
	...props
}: TableHTMLAttributes<HTMLTableElement>) => (
	<div className="my-6 w-full min-w-0 max-w-[calc(100vw-3rem)] overflow-hidden">
		<div className="w-full min-w-0 max-w-full overflow-x-auto overflow-y-hidden [overflow-scrolling:touch]">
			<table
				className="w-max min-w-full max-w-full table-auto border-collapse text-[0.88rem]"
				{...props}
			>
				{children}
			</table>
		</div>
	</div>
);

export const THead = (props: TableHTMLAttributes<HTMLTableSectionElement>) => (
	<thead {...props} />
);

export const TBody = (props: TableHTMLAttributes<HTMLTableSectionElement>) => (
	<tbody {...props} />
);

export const TR = (props: TableHTMLAttributes<HTMLTableRowElement>) => (
	<tr {...props} />
);

export const TH = (props: ThHTMLAttributes<HTMLTableHeaderCellElement>) => (
	<th
		className="box-border whitespace-normal break-words border border-hairline bg-parchment p-2 px-2.5 text-left align-top font-semibold text-ink"
		{...props}
	/>
);

export const TD = (props: TdHTMLAttributes<HTMLTableCellElement>) => (
	<td
		className="box-border whitespace-normal break-words border border-hairline p-2 px-2.5 text-left align-top text-ink"
		{...props}
	/>
);
