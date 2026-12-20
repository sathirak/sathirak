"use client";

import { useState } from "react";

import { ProjectCard } from "@/components/work/ProjectCard";
import type { Project } from "@/lib/github";
import type { ProjectCategory } from "@/lib/profile";

type FilterValue = "All" | ProjectCategory;

const categories: readonly FilterValue[] = [
  "All",
  "Architecture",
  "Systems",
  "Infrastructure",
  "Environment",
];

export function ProjectExplorer({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<FilterValue>("All");

  const visibleProjects =
    selected === "All" ? projects : projects.filter((project) => project.category === selected);

  return (
    <div className="project-explorer">
      <fieldset className="filter-bar">
        <legend className="sr-only">Filter projects by area</legend>
        {categories.map((category) => {
          const count =
            category === "All"
              ? projects.length
              : projects.filter((project) => project.category === category).length;
          const active = selected === category;

          return (
            <button
              key={category}
              type="button"
              className={active ? "filter-pill filter-pill-active" : "filter-pill"}
              aria-pressed={active}
              onClick={() => setSelected(category)}
            >
              <span>{category}</span>
              <span className="filter-count">{count}</span>
            </button>
          );
        })}
      </fieldset>

      {visibleProjects.length === 0 ? (
        <p className="empty-state">No projects match this category yet.</p>
      ) : (
        <div className="project-grid">
          {visibleProjects.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
