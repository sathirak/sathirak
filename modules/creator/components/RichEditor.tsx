"use client";

import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
	Bold,
	Code2,
	Heading2,
	Heading3,
	ImagePlus,
	Italic,
	Link2,
	List,
	ListOrdered,
	Quote,
	Redo2,
	Strikethrough,
	Undo2,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { creatorUpload } from "@/modules/creator/lib/api";

interface Props {
	slug: string;
	initialContent: string;
	onChange: (html: string) => void;
	onError: (message: string) => void;
}

interface ToolbarButtonProps {
	active?: boolean;
	disabled?: boolean;
	title: string;
	onClick: () => void;
	children: React.ReactNode;
}

const ToolbarButton = ({
	active,
	disabled,
	title,
	onClick,
	children,
}: ToolbarButtonProps) => (
	<button
		type="button"
		title={title}
		aria-label={title}
		disabled={disabled}
		onClick={onClick}
		className={`rounded-utility p-1.5 transition-colors disabled:opacity-30 ${
			active
				? "bg-parchment text-ink"
				: "text-ink-muted hover:bg-parchment hover:text-ink"
		}`}
	>
		{children}
	</button>
);

const Divider = () => <span className="mx-1 h-5 w-px bg-hairline" />;

export const RichEditor = ({
	slug,
	initialContent,
	onChange,
	onError,
}: Props) => {
	const [uploading, setUploading] = useState(false);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const uploadRef = useRef<(files: File[]) => void>(() => {});

	const editor = useEditor({
		extensions: [
			StarterKit.configure({
				heading: { levels: [2, 3, 4] },
				link: { openOnClick: false, autolink: true },
			}),
			Image,
			Placeholder.configure({ placeholder: "Start writing…" }),
		],
		content: initialContent,
		immediatelyRender: false,
		shouldRerenderOnTransaction: true,
		editorProps: {
			attributes: {
				class:
					"prose prose-zinc max-w-none min-h-[420px] px-4 py-3 focus:outline-none",
			},
			handleDrop: (view, event, _slice, moved) => {
				const files = Array.from(event.dataTransfer?.files ?? []);
				if (moved || files.length === 0) return false;
				event.preventDefault();
				uploadRef.current(files);
				return true;
			},
			handlePaste: (_view, event) => {
				const files = Array.from(event.clipboardData?.files ?? []);
				if (files.length === 0) return false;
				event.preventDefault();
				uploadRef.current(files);
				return true;
			},
		},
		onCreate: ({ editor }) => onChange(editor.getHTML()),
		onUpdate: ({ editor }) => onChange(editor.getHTML()),
	});

	const uploadFiles = useCallback(
		async (files: File[]) => {
			const images = files.filter((file) => file.type.startsWith("image/"));
			if (images.length === 0) return;
			if (!slug) {
				onError("Add a title first so the post gets a content folder.");
				return;
			}

			setUploading(true);
			try {
				for (const file of images) {
					const { url } = await creatorUpload(slug, file);
					editor?.chain().focus().setImage({ src: url, alt: file.name }).run();
				}
			} catch (err) {
				onError((err as Error).message);
			} finally {
				setUploading(false);
			}
		},
		[editor, slug, onError],
	);

	uploadRef.current = uploadFiles;

	if (!editor) {
		return <p className="p-4 text-caption text-ink-muted">Loading editor…</p>;
	}

	const setLink = () => {
		const previous = editor.getAttributes("link").href as string | undefined;
		const url = window.prompt("Link URL", previous || "https://");
		if (url === null) return;
		if (url === "") {
			editor.chain().focus().extendMarkRange("link").unsetLink().run();
			return;
		}
		editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
	};

	return (
		<div
			className="overflow-hidden rounded-tile border border-hairline bg-surface"
			onDragOver={(event) => event.preventDefault()}
		>
			<div className="flex flex-wrap items-center gap-0.5 border-b border-hairline px-2 py-1.5">
				<ToolbarButton
					title="Bold"
					active={editor.isActive("bold")}
					onClick={() => editor.chain().focus().toggleBold().run()}
				>
					<Bold className="size-4" />
				</ToolbarButton>
				<ToolbarButton
					title="Italic"
					active={editor.isActive("italic")}
					onClick={() => editor.chain().focus().toggleItalic().run()}
				>
					<Italic className="size-4" />
				</ToolbarButton>
				<ToolbarButton
					title="Strikethrough"
					active={editor.isActive("strike")}
					onClick={() => editor.chain().focus().toggleStrike().run()}
				>
					<Strikethrough className="size-4" />
				</ToolbarButton>
				<Divider />
				<ToolbarButton
					title="Heading 2"
					active={editor.isActive("heading", { level: 2 })}
					onClick={() =>
						editor.chain().focus().toggleHeading({ level: 2 }).run()
					}
				>
					<Heading2 className="size-4" />
				</ToolbarButton>
				<ToolbarButton
					title="Heading 3"
					active={editor.isActive("heading", { level: 3 })}
					onClick={() =>
						editor.chain().focus().toggleHeading({ level: 3 }).run()
					}
				>
					<Heading3 className="size-4" />
				</ToolbarButton>
				<Divider />
				<ToolbarButton
					title="Bullet list"
					active={editor.isActive("bulletList")}
					onClick={() => editor.chain().focus().toggleBulletList().run()}
				>
					<List className="size-4" />
				</ToolbarButton>
				<ToolbarButton
					title="Numbered list"
					active={editor.isActive("orderedList")}
					onClick={() => editor.chain().focus().toggleOrderedList().run()}
				>
					<ListOrdered className="size-4" />
				</ToolbarButton>
				<ToolbarButton
					title="Quote"
					active={editor.isActive("blockquote")}
					onClick={() => editor.chain().focus().toggleBlockquote().run()}
				>
					<Quote className="size-4" />
				</ToolbarButton>
				<ToolbarButton
					title="Code block"
					active={editor.isActive("codeBlock")}
					onClick={() => editor.chain().focus().toggleCodeBlock().run()}
				>
					<Code2 className="size-4" />
				</ToolbarButton>
				<Divider />
				<ToolbarButton
					title="Link"
					active={editor.isActive("link")}
					onClick={setLink}
				>
					<Link2 className="size-4" />
				</ToolbarButton>
				<ToolbarButton
					title="Insert image"
					disabled={uploading}
					onClick={() => fileInputRef.current?.click()}
				>
					<ImagePlus className="size-4" />
				</ToolbarButton>
				<Divider />
				<ToolbarButton
					title="Undo"
					disabled={!editor.can().undo()}
					onClick={() => editor.chain().focus().undo().run()}
				>
					<Undo2 className="size-4" />
				</ToolbarButton>
				<ToolbarButton
					title="Redo"
					disabled={!editor.can().redo()}
					onClick={() => editor.chain().focus().redo().run()}
				>
					<Redo2 className="size-4" />
				</ToolbarButton>
				<input
					ref={fileInputRef}
					type="file"
					accept="image/*"
					multiple
					hidden
					onChange={(event) => {
						const files = Array.from(event.target.files ?? []);
						event.target.value = "";
						uploadFiles(files);
					}}
				/>
			</div>

			<EditorContent editor={editor} />

			<p className="border-t border-hairline px-4 py-2 text-fine-print text-ink-subtle">
				{uploading
					? "Uploading image…"
					: "Drop or paste images to upload them into this post's assets."}
			</p>
		</div>
	);
};
