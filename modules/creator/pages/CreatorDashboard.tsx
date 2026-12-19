"use client";

import {
	ArrowDown,
	ArrowUp,
	Eye,
	EyeOff,
	FileText,
	Pencil,
	Plus,
	Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { creatorJson, type CreatorPost } from "@/modules/creator/lib/api";

type Filter = "all" | "published" | "unpublished";

const iconButton =
	"rounded-utility p-2 text-ink-muted transition-colors hover:bg-parchment hover:text-ink disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";

const StatCard = ({ label, value }: { label: string; value: number }) => (
	<div className="rounded-tile border border-hairline bg-surface p-6">
		<p className="text-caption text-ink-muted">{label}</p>
		<p className="mt-1 text-display-md text-ink">{value}</p>
	</div>
);

export const CreatorDashboard = () => {
	const [posts, setPosts] = useState<CreatorPost[] | null>(null);
	const [filter, setFilter] = useState<Filter>("all");
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState<string | null>(null);

	const load = useCallback(async () => {
		try {
			const data = await creatorJson<{ posts: CreatorPost[] }>("/posts");
			setPosts(data.posts);
			setError(null);
		} catch (err) {
			setPosts([]);
			setError((err as Error).message);
		}
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	const run = async (key: string, action: () => Promise<unknown>) => {
		setBusy(key);
		try {
			await action();
			await load();
		} catch (err) {
			setError((err as Error).message);
		} finally {
			setBusy(null);
		}
	};

	const togglePublished = (post: CreatorPost) =>
		run(post.slug, () =>
			creatorJson(`/posts/${post.slug}`, {
				method: "PATCH",
				body: JSON.stringify({ published: !post.published }),
			}),
		);

	const move = (index: number, direction: -1 | 1) => {
		if (!posts) return;
		const target = index + direction;
		if (target < 0 || target >= posts.length) return;
		const next = [...posts];
		[next[index], next[target]] = [next[target], next[index]];
		setPosts(next);
		run("order", () =>
			creatorJson("/reorder", {
				method: "POST",
				body: JSON.stringify({ slugs: next.map((post) => post.slug) }),
			}),
		);
	};

	const remove = (post: CreatorPost) => {
		if (!window.confirm(`Delete "${post.title}" and all of its assets?`))
			return;
		return run(post.slug, () =>
			creatorJson(`/posts/${post.slug}`, { method: "DELETE" }),
		);
	};

	const counts = useMemo(
		() => ({
			total: posts?.length ?? 0,
			published: posts?.filter((post) => post.published).length ?? 0,
			unpublished: posts?.filter((post) => !post.published).length ?? 0,
		}),
		[posts],
	);

	const filtered = useMemo(() => {
		if (!posts) return null;
		if (filter === "published") return posts.filter((post) => post.published);
		if (filter === "unpublished")
			return posts.filter((post) => !post.published);
		return posts;
	}, [posts, filter]);

	return (
		<div className="space-y-12">
			{error && (
				<div className="rounded-tile border border-red-200 bg-red-50 p-4 text-caption text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
					{error}
					<p className="mt-1 text-fine-print">
						The creator API only exists when you run the site with{" "}
						<code className="font-mono">nix run . -- --creator</code> from the
						project checkout.
					</p>
				</div>
			)}

			{/* Overview */}
			<section>
				<h2 className="text-tagline text-ink">Overview</h2>
				<p className="mt-1 text-caption text-ink-muted">
					Changes are written straight to{" "}
					<code className="font-mono">public/content/</code>.
				</p>
				<div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
					<StatCard label="Posts" value={counts.total} />
					<StatCard label="Published" value={counts.published} />
					<StatCard label="Unpublished" value={counts.unpublished} />
				</div>
			</section>

			{/* Posts */}
			<section>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h2 className="text-tagline text-ink">Posts</h2>
					<div className="flex items-center gap-2">
						<div className="flex items-center gap-1 rounded-pill bg-parchment p-1">
							{(["all", "published", "unpublished"] as const).map((value) => (
								<button
									key={value}
									type="button"
									onClick={() => setFilter(value)}
									className={`rounded-pill px-3 py-1 text-fine-print capitalize transition-colors ${
										filter === value
											? "bg-surface font-medium text-ink"
											: "text-ink-muted hover:text-ink"
									}`}
								>
									{value}
								</button>
							))}
						</div>
						<Link
							href="/creator/editor"
							className="flex items-center gap-1.5 rounded-pill bg-brand-primary px-4 py-2 text-caption font-medium text-white transition-[background-color,transform] hover:bg-brand-primary-hover active:scale-95"
						>
							<Plus className="size-4" />
							New
						</Link>
					</div>
				</div>

				{filtered === null ? (
					<p className="mt-5 text-caption text-ink-muted">Loading posts…</p>
				) : filtered.length === 0 ? (
					<p className="mt-5 text-caption text-ink-muted">No posts here yet.</p>
				) : (
					<div className="mt-5 space-y-3">
						{filtered.map((post) => {
							const index =
								posts?.findIndex((item) => item.slug === post.slug) ?? 0;
							return (
								<article
									key={post.slug}
									className="flex flex-wrap items-center gap-4 rounded-tile border border-hairline bg-surface p-4"
								>
									<div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-utility bg-parchment">
										{post.hasImage ? (
											<Image
												src={`/content/${post.slug}/assets/main.jpg`}
												alt=""
												fill
												sizes="64px"
												className="object-cover"
											/>
										) : (
											<FileText className="size-6 text-ink-subtle" />
										)}
									</div>

									<div className="min-w-0 flex-1">
										<div className="flex items-center gap-2">
											<h3 className="truncate text-body-strong text-ink">
												{post.title}
											</h3>
											<span
												className={`shrink-0 rounded-pill px-2 py-0.5 text-fine-print font-medium ${
													post.published
														? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
														: "bg-parchment text-ink-muted"
												}`}
											>
												{post.published ? "Published" : "Unpublished"}
											</span>
										</div>
										<p className="mt-0.5 text-caption text-ink-subtle">
											{post.date} · {post.slug}
										</p>
										{post.excerpt && (
											<p className="mt-1 truncate text-caption text-ink-muted">
												{post.excerpt}
											</p>
										)}
									</div>

									<div className="flex items-center gap-1">
										<button
											type="button"
											className={iconButton}
											disabled={index === 0 || busy !== null}
											onClick={() => move(index, -1)}
											aria-label="Move up"
											title="Move up"
										>
											<ArrowUp className="size-4" />
										</button>
										<button
											type="button"
											className={iconButton}
											disabled={
												index === (posts?.length ?? 0) - 1 || busy !== null
											}
											onClick={() => move(index, 1)}
											aria-label="Move down"
											title="Move down"
										>
											<ArrowDown className="size-4" />
										</button>
										<Link
											href={`/creator/editor?slug=${post.slug}`}
											className={iconButton}
											aria-label="Edit"
											title="Edit"
										>
											<Pencil className="size-4" />
										</Link>
										<button
											type="button"
											className={iconButton}
											disabled={busy !== null}
											onClick={() => togglePublished(post)}
											aria-label={post.published ? "Unpublish" : "Publish"}
											title={post.published ? "Unpublish" : "Publish"}
										>
											{post.published ? (
												<EyeOff className="size-4" />
											) : (
												<Eye className="size-4" />
											)}
										</button>
										<button
											type="button"
											className={`${iconButton} hover:text-red-600`}
											disabled={busy !== null}
											onClick={() => remove(post)}
											aria-label="Delete"
											title="Delete"
										>
											<Trash2 className="size-4" />
										</button>
									</div>
								</article>
							);
						})}
					</div>
				)}
			</section>
		</div>
	);
};
