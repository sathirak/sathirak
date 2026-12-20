import Link from "next/link";

import { ArrowUpRightIcon, BookOpenIcon, StarIcon } from "@/components/icons/Icons";
import { formatMonthYear } from "@/lib/format";
import type { Project } from "@/lib/github";

const languageColors: Record<string, string> = {
  Rust: "#ce5a34",
  Go: "#0099c4",
  C: "#5c6bc0",
  Lua: "#2c5ea8",
  Shell: "#3c873a",
  TypeScript: "#2f74c0",
  Python: "#3776ab",
};

export function ProjectCard({ project }: { project: Project }) {
  const dotColor = languageColors[project.language] ?? "#64748b";

  return (
    <article className="project-card">
      <div className="project-card-top">
        <div className="project-card-heading">
          <span className="project-category">{project.category}</span>
          <h3>
            <a href={project.url} target="_blank" rel="noopener noreferrer">
              {project.label}
              <ArrowUpRightIcon
                size={16}
                weight="bold"
                className="inline-arrow"
                aria-hidden="true"
              />
            </a>
          </h3>
          <p className="project-repo-slug">{project.name}</p>
        </div>
        {project.stars > 0 ? (
          <span className="project-stars" aria-label={`${project.stars} GitHub stars`}>
            <StarIcon size={13} weight="fill" aria-hidden="true" />
            {project.stars}
          </span>
        ) : null}
      </div>

      <p className="project-description">{project.description}</p>

      <div className="project-tags">
        {project.tags.map((tag) => (
          <span key={tag} className="tag-pill">
            {tag}
          </span>
        ))}
      </div>

      <div className="project-card-footer">
        <div className="project-meta-row">
          {project.language ? (
            <span className="language-badge">
              <span
                className="language-dot"
                style={{ backgroundColor: dotColor }}
                aria-hidden="true"
              />
              {project.language}
            </span>
          ) : null}
          {project.updated ? (
            <time dateTime={project.updated} className="project-updated">
              Updated {formatMonthYear(project.updated)}
            </time>
          ) : null}
        </div>
        {project.relatedPostSlug ? (
          <Link href={`/blog/${project.relatedPostSlug}/`} className="project-writeup-link">
            <BookOpenIcon size={14} weight="regular" aria-hidden="true" />
            Writeup
          </Link>
        ) : null}
      </div>
    </article>
  );
}
