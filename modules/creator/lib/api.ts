export interface CreatorPost {
	slug: string;
	title: string;
	description: string;
	date: string;
	published: boolean;
	order: number | null;
	hasImage: boolean;
	excerpt: string;
}

export interface CreatorPostDetail {
	slug: string;
	metadata: {
		title?: string;
		description?: string;
		date?: string;
		published?: boolean;
		order?: number;
	};
	body: string;
	hasImage: boolean;
}

async function parseError(res: Response): Promise<Error> {
	let message = `${res.status} ${res.statusText}`;
	try {
		const data = await res.json();
		if (data?.error) message = data.error;
	} catch {
		// Not a JSON error payload
	}
	return new Error(message);
}

export async function creatorJson<T>(
	path: string,
	init?: RequestInit,
): Promise<T> {
	const res = await fetch(`/creator/api${path}`, {
		...init,
		headers: {
			...(init?.body ? { "Content-Type": "application/json" } : {}),
			...init?.headers,
		},
	});
	if (!res.ok) throw await parseError(res);
	return (await res.json()) as T;
}

export async function creatorUpload(
	slug: string,
	file: File,
): Promise<{ url: string }> {
	const res = await fetch(
		`/creator/api/upload?slug=${encodeURIComponent(slug)}&name=${encodeURIComponent(file.name)}`,
		{
			method: "POST",
			headers: { "Content-Type": file.type || "application/octet-stream" },
			body: file,
		},
	);
	if (!res.ok) throw await parseError(res);
	return (await res.json()) as { url: string };
}
