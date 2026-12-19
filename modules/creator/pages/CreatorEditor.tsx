"use client";

import { Eye, EyeOff, ImagePlus, Maximize2, Save } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { MdxPreview } from "@/modules/creator/components/MdxPreview";
import { PagePreview } from "@/modules/creator/components/PagePreview";
import { RichEditor } from "@/modules/creator/components/RichEditor";
import {
	creatorJson,
	creatorUpload,
	type CreatorPostDetail,
} from "@/modules/creator/lib/api";

const inputClass =
	"w-full rounded-capsule border border-hairline bg-canvas px-3.5 py-2.5 text-body text-ink placeholder:text-ink-subtle focus:border-brand-primary focus:outline-none";

const labelClass =
	"mb-1.5 block text-fine-print font-medium uppercase tracking-wide text-ink-subtle";

const slugify = (value: string) =>
	value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");

/**
 * MDX parses the body as JSX, so void HTML elements must be self-closing and
 * braces must be entities. Tiptap emits plain HTML; normalize it on the way
 * out.
 */
const toMdx = (html: string) =>
	html
		.replace(/<(img|br|hr)([^>]*?)\/?>/g, "<$1$2 />")
		.replace(/\{/g, "&#123;")
		.replace(/\}/g, "&#125;");

export const CreatorEditor = () => {
	const [existingSlug, setExistingSlug] = useState<string | null>(null);
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [date, setDate] = useState("");
	const [published, setPublished] = useState(false);
	const [mode, setMode] = useState<"rich" | "raw">("rich");
	const [richSeed, setRichSeed] = useState("");
	const [editorKey, setEditorKey] = useState(0);
	const [html, setHtml] = useState("");
	const [rawBody, setRawBody] = useState("");
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [hasImage, setHasImage] = useState(false);
	const [showPagePreview, setShowPagePreview] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	const rawRef = useRef<HTMLTextAreaElement>(null);
	const rawFileRef = useRef<HTMLInputElement>(null);

	const slug = existingSlug || slugify(title);

	useEffect(() => {
		setDate(new Date().toISOString().slice(0, 10));

		const requestedSlug = new URLSearchParams(window.location.search).get(
			"slug",
		);
		if (!requestedSlug) {
			setLoading(false);
			return;
		}

		creatorJson<CreatorPostDetail>(`/posts/${requestedSlug}`)
			.then((post) => {
				setExistingSlug(post.slug);
				setTitle(post.metadata.title || "");
				setDescription(post.metadata.description || "");
				setDate(post.metadata.date || new Date().toISOString().slice(0, 10));
				setPublished(post.metadata.published !== false);
				setHasImage(post.hasImage);
				setRawBody(post.body);
				setMode("raw");
			})
			.catch((err) => setError((err as Error).message))
			.finally(() => setLoading(false));
	}, []);

	const save = async (publishedOverride?: boolean) => {
		const nextPublished = publishedOverride ?? published;
		setSaving(true);
		setError(null);
		setNotice(null);
		try {
			if (!title.trim()) throw new Error("Give the article a title first.");
			if (!slug)
				throw new Error("Couldn't derive a folder name from the title.");

			const body = mode === "rich" ? toMdx(html) : rawBody;
			await creatorJson(`/posts/${slug}`, {
				method: "PUT",
				body: JSON.stringify({
					title,
					description,
					date: date || new Date().toISOString().slice(0, 10),
					published: nextPublished,
					body,
				}),
			});

			setPublished(nextPublished);
			setExistingSlug(slug);
			window.history.replaceState(null, "", `/creator/editor?slug=${slug}`);
			setNotice(
				nextPublished
					? "Published."
					: publishedOverride === false
						? "Unpublished."
						: "Saved (unpublished).",
			);
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setSaving(false);
		}
	};

	const switchMode = (next: "rich" | "raw") => {
		if (next === mode) return;
		if (next === "rich") {
			setRichSeed(rawBody);
			setHtml(rawBody);
			setEditorKey((key) => key + 1);
		} else {
			setRawBody(toMdx(html));
		}
		setMode(next);
	};

	const uploadIntoRaw = useCallback(
		async (files: File[]) => {
			const images = files.filter((file) => file.type.startsWith("image/"));
			if (images.length === 0) return;
			if (!slug) {
				setError("Add a title first so the post gets a content folder.");
				return;
			}

			setUploading(true);
			try {
				let inserted = "";
				for (const file of images) {
					const { url } = await creatorUpload(slug, file);
					inserted += `\n\n![${file.name}](${url})\n`;
				}
				const cursor = rawRef.current?.selectionStart ?? rawBody.length;
				setRawBody(
					(previous) =>
						previous.slice(0, cursor) + inserted + previous.slice(cursor),
				);
			} catch (err) {
				setError((err as Error).message);
			} finally {
				setUploading(false);
			}
		},
		[slug, rawBody],
	);

	return (
		<div>
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="flex items-center gap-3">
					<h2 className="text-tagline text-ink">
						{existingSlug ? "Edit article" : "New article"}
					</h2>
					<span
						className={`rounded-pill px-2 py-0.5 text-fine-print font-medium ${
							published
								? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
								: "bg-parchment text-ink-muted"
						}`}
					>
						{published ? "Published" : "Unpublished"}
					</span>
				</div>
				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={() => save()}
						disabled={saving}
						className="flex items-center gap-1.5 rounded-pill bg-brand-primary px-4 py-2 text-caption font-medium text-white transition-[background-color,transform] hover:bg-brand-primary-hover active:scale-95 disabled:opacity-50"
					>
						<Save className="size-4" />
						{saving ? "Saving…" : "Save"}
					</button>
					<button
						type="button"
						onClick={() => save(!published)}
						disabled={saving}
						className="flex items-center gap-1.5 rounded-pill border border-hairline px-4 py-2 text-caption font-medium text-ink transition-colors hover:bg-parchment disabled:opacity-50"
					>
						{published ? (
							<EyeOff className="size-4" />
						) : (
							<Eye className="size-4" />
						)}
						{published ? "Unpublish" : "Publish"}
					</button>
				</div>
			</div>

			{error && (
				<div className="mt-4 rounded-tile border border-red-200 bg-red-50 p-3 text-caption text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
					{error}
				</div>
			)}
			{notice && (
				<div className="mt-4 rounded-tile border border-emerald-200 bg-emerald-50 p-3 text-caption text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
					{notice}
				</div>
			)}

			{loading ? (
				<p className="mt-8 text-caption text-ink-muted">Loading…</p>
			) : (
				<div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
					{/* Editor column */}
					<section className="space-y-4">
						<div className="space-y-4 rounded-tile border border-hairline bg-surface p-5">
							<div>
								<label className={labelClass} htmlFor="post-title">
									Title
								</label>
								<input
									id="post-title"
									className={inputClass}
									value={title}
									onChange={(event) => setTitle(event.target.value)}
									placeholder="My new article"
								/>
							</div>
							<div>
								<label className={labelClass} htmlFor="post-description">
									Description
								</label>
								<input
									id="post-description"
									className={inputClass}
									value={description}
									onChange={(event) => setDescription(event.target.value)}
									placeholder="One line shown in lists and search results"
								/>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div>
									<label className={labelClass} htmlFor="post-date">
										Date
									</label>
									<input
										id="post-date"
										type="date"
										className={inputClass}
										value={date}
										onChange={(event) => setDate(event.target.value)}
									/>
								</div>
								<div>
									<span className={labelClass}>Folder</span>
									<p className="truncate rounded-capsule border border-dashed border-hairline px-3.5 py-2.5 text-body text-ink-muted">
										{slug || "derived from the title"}
									</p>
								</div>
							</div>
						</div>

						<div className="flex flex-wrap items-center gap-2">
							<div className="flex items-center gap-1 rounded-pill bg-parchment p-1">
								<button
									type="button"
									onClick={() => switchMode("rich")}
									className={`rounded-pill px-3 py-1 text-fine-print transition-colors ${mode === "rich" ? "bg-surface font-medium text-ink" : "text-ink-muted hover:text-ink"}`}
								>
									Rich text
								</button>
								<button
									type="button"
									onClick={() => switchMode("raw")}
									className={`rounded-pill px-3 py-1 text-fine-print transition-colors ${mode === "raw" ? "bg-surface font-medium text-ink" : "text-ink-muted hover:text-ink"}`}
								>
									MDX
								</button>
							</div>
							<span className="text-fine-print text-ink-subtle">
								{mode === "rich"
									? "Writes MDX-safe HTML."
									: "Keeps the body verbatim."}
							</span>
						</div>

						{mode === "rich" ? (
							<RichEditor
								key={editorKey}
								slug={slug}
								initialContent={richSeed}
								onChange={setHtml}
								onError={setError}
							/>
						) : (
							<div
								className="overflow-hidden rounded-tile border border-hairline bg-surface"
								onDragOver={(event) => event.preventDefault()}
								onDrop={(event) => {
									const files = Array.from(event.dataTransfer.files);
									if (files.length > 0) {
										event.preventDefault();
										uploadIntoRaw(files);
									}
								}}
							>
								<div className="flex items-center justify-between border-b border-hairline px-3 py-1.5">
									<span className="text-fine-print text-ink-subtle">
										Raw MDX body (imports and custom components allowed)
									</span>
									<button
										type="button"
										disabled={uploading}
										onClick={() => rawFileRef.current?.click()}
										className="flex items-center gap-1 rounded-utility p-1.5 text-ink-muted transition-colors hover:bg-parchment hover:text-ink disabled:opacity-40"
										title="Upload image"
									>
										<ImagePlus className="size-4" />
									</button>
									<input
										ref={rawFileRef}
										type="file"
										accept="image/*"
										multiple
										hidden
										onChange={(event) => {
											const files = Array.from(event.target.files ?? []);
											event.target.value = "";
											uploadIntoRaw(files);
										}}
									/>
								</div>
								<textarea
									ref={rawRef}
									value={rawBody}
									onChange={(event) => setRawBody(event.target.value)}
									spellCheck={false}
									placeholder={"Write MDX here…\n\nDrop images to upload them."}
									className="min-h-[420px] w-full resize-y bg-transparent px-4 py-3 font-mono text-caption text-ink focus:outline-none"
								/>
							</div>
						)}
					</section>

					{/* Preview column */}
					<aside className="lg:sticky lg:top-20">
						<div className="overflow-hidden rounded-tile border border-hairline bg-surface">
							<div className="flex items-center justify-between border-b border-hairline px-5 py-2.5">
								<span className="text-fine-print uppercase tracking-wide text-ink-subtle">
									Preview
								</span>
								<button
									type="button"
									onClick={() => setShowPagePreview(true)}
									className="press flex items-center gap-1.5 rounded-pill border border-hairline px-3 py-1 text-fine-print text-ink transition-colors hover:bg-parchment"
								>
									<Maximize2 className="size-3.5" />
									View as page
								</button>
							</div>
							<div className="max-h-[70vh] overflow-auto px-5 py-4">
								<header className="mb-5 border-b border-hairline pb-5">
									<h2 className="text-display-md text-ink">
										{title || "Untitled"}
									</h2>
									{description && (
										<p className="mt-1 text-body text-ink-muted">
											{description}
										</p>
									)}
									<p className="mt-2 text-caption text-ink-subtle">{date}</p>
								</header>
								<MdxPreview source={mode === "rich" ? toMdx(html) : rawBody} />
							</div>
						</div>
					</aside>
				</div>
			)}

			{showPagePreview && (
				<PagePreview
					slug={slug}
					title={title}
					description={description}
					source={mode === "rich" ? toMdx(html) : rawBody}
					hasImage={hasImage}
					onClose={() => setShowPagePreview(false)}
				/>
			)}
		</div>
	);
};
