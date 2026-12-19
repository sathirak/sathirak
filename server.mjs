#!/usr/bin/env node
/**
 * Static file server for the exported Grotto site.
 *
 * Normal mode just serves the static export. With `--creator` it also:
 *   - serves /creator pages,
 *   - exposes a small local API for creating/updating/deleting posts,
 *     reordering them, publishing/unpublishing, and uploading images,
 *   - writes into public/content of the project checkout it was started from.
 *
 * The creator API only ever writes inside <project root>/public/content.
 */
import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = new Set(process.argv.slice(2));
const creatorMode = args.has("--creator");
const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 4000);

function findSiteDir() {
	if (process.env.GROTTO_SITE_DIR) return process.env.GROTTO_SITE_DIR;
	const candidates = [
		path.join(here, "docs"),
		path.join(here, "..", "share", "grotto"),
	];
	return (
		candidates.find((dir) => fs.existsSync(path.join(dir, "index.html"))) ||
		candidates[0]
	);
}

const siteDir = findSiteDir();
const projectRoot = process.env.GROTTO_PROJECT_ROOT || process.cwd();
const contentDir = path.join(projectRoot, "public", "content");
const writable = fs.existsSync(contentDir);

const MIME = {
	html: "text/html; charset=utf-8",
	htm: "text/html; charset=utf-8",
	css: "text/css; charset=utf-8",
	js: "text/javascript; charset=utf-8",
	mjs: "text/javascript; charset=utf-8",
	json: "application/json; charset=utf-8",
	map: "application/json",
	txt: "text/plain; charset=utf-8",
	md: "text/plain; charset=utf-8",
	mdx: "text/plain; charset=utf-8",
	xml: "application/xml",
	webmanifest: "application/manifest+json",
	png: "image/png",
	jpg: "image/jpeg",
	jpeg: "image/jpeg",
	gif: "image/gif",
	svg: "image/svg+xml",
	ico: "image/x-icon",
	webp: "image/webp",
	avif: "image/avif",
	woff: "font/woff",
	woff2: "font/woff2",
	ttf: "font/ttf",
	otf: "font/otf",
	mp4: "video/mp4",
	webm: "video/webm",
	pdf: "application/pdf",
};

const IMAGE_EXTENSIONS = new Set([
	".png",
	".jpg",
	".jpeg",
	".gif",
	".webp",
	".avif",
	".svg",
]);

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const json = (res, status, data) => {
	const body = JSON.stringify(data);
	res.writeHead(status, {
		"Content-Type": "application/json; charset=utf-8",
		"Cache-Control": "no-store",
	});
	res.end(body);
};

const fail = (res, status, message) => json(res, status, { error: message });

const readBody = (req, limit = 1024 * 1024) =>
	new Promise((resolve, reject) => {
		const chunks = [];
		let size = 0;
		req.on("data", (chunk) => {
			size += chunk.length;
			if (size > limit) {
				reject(new Error("Request body too large"));
				req.destroy();
				return;
			}
			chunks.push(chunk);
		});
		req.on("end", () => resolve(Buffer.concat(chunks)));
		req.on("error", reject);
	});

const readJson = async (req, limit) => {
	const body = await readBody(req, limit);
	if (body.length === 0) return {};
	return JSON.parse(body.toString("utf-8"));
};

/** Equivalent parser to modules/shared/utils/blog.ts */
function splitPost(source) {
	const marker = "export const metadata = ";
	const start = source.indexOf(marker);
	const end = start === -1 ? -1 : source.indexOf("};", start);
	if (start === -1 || end === -1) {
		return { metadata: {}, body: source.trim() };
	}
	return {
		metadata: new Function(`return ${source.slice(start + marker.length, end + 1)}`)(),
		body: source.slice(end + 2).trim(),
	};
}

function serializePost({ title, description, date, published, order, body }) {
	const lines = [
		"export const metadata = {",
		`    title: ${JSON.stringify(title)},`,
		`    description: ${JSON.stringify(description || "")},`,
		`    date: ${JSON.stringify(date)},`,
	];
	if (published === false) lines.push("    published: false,");
	if (typeof order === "number") lines.push(`    order: ${order},`);
	lines.push("};", "", body ? `${body.trim()}\n` : "");
	return lines.join("\n");
}

const postPath = (slug) => path.join(contentDir, slug, "main.mdx");

async function readPost(slug) {
	const source = await fsp.readFile(postPath(slug), "utf-8");
	return splitPost(source);
}

async function listPosts() {
	const entries = await fsp.readdir(contentDir, { withFileTypes: true });
	const posts = [];
	for (const entry of entries) {
		if (!entry.isDirectory() || !SLUG_RE.test(entry.name)) continue;
		try {
			const { metadata, body } = await readPost(entry.name);
			const stat = await fsp.stat(postPath(entry.name));
			posts.push({
				slug: entry.name,
				title: metadata.title || entry.name,
				description: metadata.description || "",
				date: metadata.date || stat.mtime.toISOString().slice(0, 10),
				published: metadata.published !== false,
				order: typeof metadata.order === "number" ? metadata.order : null,
				hasImage: fs.existsSync(
					path.join(contentDir, entry.name, "assets", "main.jpg"),
				),
				excerpt: body.replace(/[#*_[\]()>`]/g, "").slice(0, 140),
			});
		} catch {
			// Ignore folders without a readable main.mdx
		}
	}
	posts.sort((a, b) => {
		if (a.order != null && b.order != null) return a.order - b.order;
		if (a.order != null) return -1;
		if (b.order != null) return 1;
		return new Date(b.date).getTime() - new Date(a.date).getTime();
	});
	return posts;
}

async function writePost(slug, data) {
	const dir = path.join(contentDir, slug);
	await fsp.mkdir(dir, { recursive: true });
	await fsp.writeFile(postPath(slug), serializePost(data), "utf-8");
}

async function updateMetadata(slug, patch) {
	const { metadata, body } = await readPost(slug);
	const stat = await fsp.stat(postPath(slug));
	await writePost(slug, {
		title: metadata.title || slug,
		description: metadata.description || "",
		date: metadata.date || stat.mtime.toISOString().slice(0, 10),
		published: metadata.published !== false,
		order: typeof metadata.order === "number" ? metadata.order : undefined,
		body,
		...patch,
	});
}

async function handleApi(req, res, url) {
	if (!creatorMode) return fail(res, 404, "Creator mode is not enabled");
	if (!writable) {
		return fail(
			res,
			503,
			`Creator mode needs a project checkout (no public/content in ${projectRoot})`,
		);
	}

	const segments = url.pathname
		.replace(/^\/creator\/api\/?/, "")
		.split("/")
		.filter(Boolean);

	// GET /creator/api/status
	if (segments.length === 0 || (segments.length === 1 && segments[0] === "status")) {
		return json(res, 200, { creator: true, writable, root: projectRoot });
	}

	// GET /creator/api/posts
	if (segments.length === 1 && segments[0] === "posts" && req.method === "GET") {
		return json(res, 200, { posts: await listPosts() });
	}

	// POST /creator/api/reorder
	if (segments.length === 1 && segments[0] === "reorder" && req.method === "POST") {
		const { slugs } = await readJson(req);
		if (!Array.isArray(slugs) || slugs.some((slug) => !SLUG_RE.test(slug))) {
			return fail(res, 400, "Expected { slugs: string[] }");
		}
		for (const [index, slug] of slugs.entries()) {
			await updateMetadata(slug, { order: index });
		}
		return json(res, 200, { ok: true });
	}

	// POST /creator/api/upload?slug=<slug>&name=<file>
	if (segments.length === 1 && segments[0] === "upload" && req.method === "POST") {
		const slug = url.searchParams.get("slug") || "";
		if (!SLUG_RE.test(slug)) return fail(res, 400, "Invalid slug");

		const rawName = path.basename(url.searchParams.get("name") || "image.png");
		const ext = path.extname(rawName).toLowerCase();
		const base = rawName
			.slice(0, rawName.length - ext.length)
			.replace(/[^a-zA-Z0-9._-]+/g, "-")
			.replace(/^-+|-+$/g, "") || "image";
		if (!IMAGE_EXTENSIONS.has(ext)) {
			return fail(res, 400, `Unsupported image type: ${ext || "(none)"}`);
		}
		if (!(req.headers["content-type"] || "").startsWith("image/")) {
			return fail(res, 400, "Expected an image body");
		}

		const assetsDir = path.join(contentDir, slug, "assets");
		await fsp.mkdir(assetsDir, { recursive: true });

		let name = `${base}${ext}`;
		for (let i = 1; fs.existsSync(path.join(assetsDir, name)); i++) {
			name = `${base}-${i}${ext}`;
		}

		const data = await readBody(req, 25 * 1024 * 1024);
		await fsp.writeFile(path.join(assetsDir, name), data);
		return json(res, 200, { url: `/content/${slug}/assets/${name}` });
	}

	// /creator/api/posts/<slug>
	if (segments.length === 2 && segments[0] === "posts") {
		const slug = segments[1];
		if (!SLUG_RE.test(slug)) return fail(res, 400, "Invalid slug");

		if (req.method === "GET") {
			try {
				const { metadata, body } = await readPost(slug);
				return json(res, 200, {
					slug,
					metadata,
					body,
					hasImage: fs.existsSync(
						path.join(contentDir, slug, "assets", "main.jpg"),
					),
				});
			} catch {
				return fail(res, 404, "Post not found");
			}
		}

		if (req.method === "PUT") {
			const data = await readJson(req);
			if (!data.title || typeof data.title !== "string") {
				return fail(res, 400, "Title is required");
			}
			await writePost(slug, {
				title: data.title,
				description: data.description || "",
				date: data.date || new Date().toISOString().slice(0, 10),
				published: data.published !== false,
				order: typeof data.order === "number" ? data.order : undefined,
				body: typeof data.body === "string" ? data.body : "",
			});
			return json(res, 200, { ok: true, slug });
		}

		if (req.method === "PATCH") {
			const patch = await readJson(req);
			const allowed = {};
			if (typeof patch.title === "string") allowed.title = patch.title;
			if (typeof patch.description === "string")
				allowed.description = patch.description;
			if (typeof patch.date === "string") allowed.date = patch.date;
			if (typeof patch.published === "boolean")
				allowed.published = patch.published;
			if (typeof patch.order === "number") allowed.order = patch.order;
			await updateMetadata(slug, allowed);
			return json(res, 200, { ok: true });
		}

		if (req.method === "DELETE") {
			await fsp.rm(path.join(contentDir, slug), { recursive: true, force: true });
			return json(res, 200, { ok: true });
		}
	}

	return fail(res, 404, "Unknown creator API route");
}

function resolveStatic(pathname) {
	let decoded;
	try {
		decoded = decodeURIComponent(pathname);
	} catch {
		return null;
	}

	const relative = decoded.replace(/^\/+/, "");
	let filePath = path.join(siteDir, relative);
	if (filePath !== siteDir && !filePath.startsWith(siteDir + path.sep)) {
		return null;
	}

	// In creator mode newly uploaded images only exist in the checkout.
	if (creatorMode && (relative === "content" || relative.startsWith("content/"))) {
		const repoFile = path.join(projectRoot, "public", relative);
		if (fs.existsSync(repoFile) && fs.statSync(repoFile).isFile()) {
			return repoFile;
		}
	}

	if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
		filePath = path.join(filePath, "index.html");
	} else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
		if (fs.existsSync(`${filePath}.html`)) filePath = `${filePath}.html`;
		else if (fs.existsSync(path.join(filePath, "index.html"))) {
			filePath = path.join(filePath, "index.html");
		}
	}

	return filePath;
}

function serveStatic(res, filePath) {
	if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
		res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
		res.end("404 Not Found");
		return;
	}

	const ext = path.extname(filePath).slice(1).toLowerCase();
	res.writeHead(200, {
		"Content-Type": MIME[ext] || "application/octet-stream",
		"Cache-Control": "no-cache",
	});
	fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
	try {
		const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
		const pathname = url.pathname;

		if (pathname.startsWith("/creator/api")) {
			return await handleApi(req, res, url);
		}

		// Gate the creator pages on the decoded path, so /creator%2Findex.html
		// can't slip past the check.
		let decodedPath = pathname;
		try {
			decodedPath = decodeURIComponent(pathname);
		} catch {
			// Keep the raw path; resolveStatic rejects malformed encodings too
		}
		if (
			(decodedPath === "/creator" || decodedPath.startsWith("/creator/")) &&
			!creatorMode
		) {
			return serveStatic(res, null);
		}

		if (req.method !== "GET" && req.method !== "HEAD") {
			res.writeHead(405, { Allow: "GET, HEAD" });
			res.end("405 Method Not Allowed");
			return;
		}

		serveStatic(res, resolveStatic(pathname));
	} catch (error) {
		console.error(error);
		if (!res.headersSent) fail(res, 500, error.message || "Internal error");
		else res.end();
	}
});

server.listen(port, host, () => {
	console.log(`Sathira's Grotto on http://${host}:${port}`);
	console.log(`  site:    ${siteDir}`);
	console.log(`  creator: ${creatorMode ? `enabled (writing to ${contentDir})` : "disabled"}`);
	if (creatorMode && !writable) {
		console.warn("  warning: no public/content found - creator saves are disabled");
	}
});
