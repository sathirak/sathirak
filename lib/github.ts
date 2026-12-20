import { cache } from "react";

import { featuredProjects, type ProjectCategory } from "@/lib/profile";

export interface GithubProfile {
  name: string;
  bio: string;
  location: string;
  company: string;
  blog: string;
  publicRepos: number;
}

export interface Project {
  name: string;
  label: string;
  category: ProjectCategory;
  description: string;
  language: string;
  stars: number;
  url: string;
  updated: string;
  tags: readonly string[];
  relatedPostSlug?: string;
}

interface GithubUserResponse {
  name: string | null;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  public_repos: number | null;
}

interface GithubRepoResponse {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  pushed_at: string | null;
  fork: boolean;
}

const githubHeaders = {
  Accept: "application/vnd.github+json",
  "User-Agent": "sathirak-portfolio",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function readNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

async function githubJson(path: string): Promise<unknown> {
  try {
    const response = await fetch(`https://api.github.com${path}`, {
      headers: githubHeaders,
      cache: "force-cache",
    });
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch {
    return null;
  }
}

function readUser(value: unknown): GithubUserResponse | null {
  if (!isRecord(value)) {
    return null;
  }
  return {
    name: readString(value.name),
    bio: readString(value.bio),
    location: readString(value.location),
    company: readString(value.company),
    blog: readString(value.blog),
    public_repos: readNumber(value.public_repos),
  };
}

function readRepo(value: unknown): GithubRepoResponse | null {
  if (!isRecord(value) || typeof value.name !== "string" || typeof value.html_url !== "string") {
    return null;
  }
  return {
    name: value.name,
    description: readString(value.description),
    language: readString(value.language),
    stargazers_count: readNumber(value.stargazers_count) ?? 0,
    html_url: value.html_url,
    pushed_at: readString(value.pushed_at),
    fork: value.fork === true,
  };
}

function cleanDescription(value: string): string {
  return value
    .replace(/^\[[^\]]+\]\s*/u, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/\s+/g, " ")
    .trim();
}

function pickDescription(remote: string | null, fallback: string): string {
  if (remote === null) {
    return fallback;
  }
  const cleaned = cleanDescription(remote);
  if (cleaned.length < 56 || /\bwindows os\b/i.test(cleaned)) {
    return fallback;
  }
  return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
}

export const getGithubProfile = cache(async (): Promise<GithubProfile> => {
  const user = readUser(await githubJson("/users/sathirak"));
  const company = user?.company?.replace(/^@/, "").trim() || "Ren";
  return {
    name: user?.name?.trim() || "Sathira Kulathunga",
    bio: user?.bio?.trim() || "Engineer at Ren",
    location: user?.location?.trim() || "Colombo, Sri Lanka",
    company: /ren/i.test(company) ? "Ren" : company,
    blog: user?.blog?.trim() || "https://sathirak.com",
    publicRepos: user?.public_repos ?? 41,
  };
});

export const getFeaturedProjects = cache(async (): Promise<Project[]> => {
  const payload = await githubJson("/users/sathirak/repos?per_page=100&sort=updated");
  const repos = Array.isArray(payload)
    ? payload.flatMap((item) => {
        const repo = readRepo(item);
        return repo === null || repo.fork ? [] : [repo];
      })
    : [];
  const byName = new Map(repos.map((repo) => [repo.name, repo]));

  return featuredProjects.map((project) => {
    const repo = byName.get(project.name);
    return {
      name: project.name,
      label: project.label,
      category: project.category,
      description: pickDescription(repo?.description ?? null, project.fallbackDescription),
      language: repo?.language ?? "",
      stars: repo?.stargazers_count ?? 0,
      url: repo?.html_url ?? `https://github.com/sathirak/${project.name}`,
      updated: repo?.pushed_at?.slice(0, 10) ?? "",
      tags: project.tags,
      relatedPostSlug: project.relatedPostSlug,
    };
  });
});
