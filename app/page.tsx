import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PostCard } from "@/components/blog/PostCard";
import { ArrowRightIcon, BriefcaseIcon, MapPinIcon } from "@/components/icons/Icons";
import { PortraitCard } from "@/components/shared/PortraitCard";
import { RenLink } from "@/components/shared/RenLink";
import { ProjectCard } from "@/components/work/ProjectCard";
import { getFeaturedProjects, getGithubProfile } from "@/lib/github";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: {
    absolute: "Sathira Kulathunga",
  },
  description: "Systems engineering, HPC, and infrastructure. Student at SLIIT.",
};

export default async function HomePage() {
  const [profile, projects, posts] = await Promise.all([
    getGithubProfile(),
    getFeaturedProjects(),
    getAllPosts(),
  ]);

  const selectedProjects = projects.slice(0, 4);
  const leadPost = posts[0] ?? null;
  const secondaryPosts = posts.slice(1, 3);

  return (
    <div className="home">
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <h1 id="hero-heading" className="home-title">
            Sathira Kulathunga
          </h1>
          <p className="home-subtitle">
            Systems engineering, HPC, and infrastructure. Student at{" "}
            <span className="home-sliit">
              <Image
                src="/assets/sliit-crest.svg"
                alt=""
                width={199}
                height={249}
                loading="eager"
                className="home-sliit-mark"
              />
              <span className="home-sliit-name">SLIIT</span>
            </span>
          </p>

          <p className="home-lede">
            Software engineer at <RenLink />, based in {profile.location}. I build super fast
            running code, control infrastructure, and work in deep computer architecture.
          </p>

          <div className="hero-actions">
            <Link href="/work/" className="btn btn-primary">
              Explore work
              <ArrowRightIcon size={16} weight="bold" aria-hidden="true" />
            </Link>
            <Link href="/blog/" className="btn btn-secondary">
              Read writing
            </Link>
          </div>

          <ul className="hero-facts" aria-label="Quick facts">
            <li>
              <BriefcaseIcon size={15} weight="regular" aria-hidden="true" />
              <span>
                Software Engineer at <RenLink />
              </span>
            </li>
            <li>
              <MapPinIcon size={15} weight="regular" aria-hidden="true" />
              <span>{profile.location}</span>
            </li>
          </ul>
        </div>

        <PortraitCard className="hero-portrait" />
      </section>

      <section className="home-section" aria-labelledby="selected-work">
        <div className="section-head">
          <div>
            <h2 id="selected-work">Selected work</h2>
          </div>
          <Link href="/work/" className="section-more">
            All work
            <ArrowRightIcon size={15} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        <div className="project-grid">
          {selectedProjects.map((project) => (
            <ProjectCard key={project.name} project={project} />
          ))}
        </div>
      </section>

      <section className="home-section" aria-labelledby="recent-writing">
        <div className="section-head">
          <div>
            <h2 id="recent-writing">Writing</h2>
            <p className="section-summary">
              Deep dives on ternary computing, homelab infrastructure, and Linux systems.
            </p>
          </div>
          <Link href="/blog/" className="section-more">
            All writing
            <ArrowRightIcon size={15} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        {leadPost ? (
          <div className="writing-showcase">
            <PostCard post={leadPost} variant="featured" />
            {secondaryPosts.length > 0 ? (
              <div className="post-grid">
                {secondaryPosts.map((post) => (
                  <PostCard key={post.slug} post={post} />
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <p className="empty-state">No posts yet.</p>
        )}
      </section>
    </div>
  );
}
