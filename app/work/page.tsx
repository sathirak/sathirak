import type { Metadata } from "next";

import { ArrowUpRightIcon } from "@/components/icons/Icons";
import { ProjectExplorer } from "@/components/work/ProjectExplorer";
import { getFeaturedProjects, getGithubProfile } from "@/lib/github";

export const metadata: Metadata = {
  title: "Work",
  description: "Emulators, systems tools, and infrastructure work by Sathira Kulathunga.",
};

export default async function WorkPage() {
  const [profile, projects] = await Promise.all([getGithubProfile(), getFeaturedProjects()]);

  return (
    <div className="page">
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Work</h1>
            <p className="page-lead">
              CPU emulators in Rust, terminal utilities, and infrastructure tooling from{" "}
              {profile.publicRepos} public repositories on GitHub.
            </p>
          </div>
          <a
            href="https://github.com/sathirak"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            GitHub profile
            <ArrowUpRightIcon size={16} weight="bold" aria-hidden="true" />
          </a>
        </div>
      </header>

      <ProjectExplorer projects={projects} />
    </div>
  );
}
