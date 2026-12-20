import type { Metadata } from "next";
import Image from "next/image";

import { ArrowUpRightIcon, BriefcaseIcon, MapPinIcon } from "@/components/icons/Icons";
import { PortraitCard } from "@/components/shared/PortraitCard";
import { RenLink } from "@/components/shared/RenLink";
import { getGithubProfile } from "@/lib/github";
import { experience, technicalStack } from "@/lib/profile";

export const metadata: Metadata = {
  title: "About",
  description:
    "Sathira Kulathunga — super fast code, infrastructure, and deep computer architecture.",
};

export default async function AboutPage() {
  const profile = await getGithubProfile();

  return (
    <div className="about-layout">
      <div className="about-main">
        <header className="about-header">
          <h1>About</h1>
          <p className="page-lead">
            Systems engineer and infrastructure builder in Colombo, Sri Lanka.
          </p>
        </header>

        <div className="about-prose">
          <p>
            I am {profile.name}, a Software Engineer at <RenLink /> in Port City, Colombo. My
            engineering work started early with server administration and systems programming, and
            grew into a focus on building super fast running code, controlling infrastructure, and
            deep computer architecture.
          </p>
        </div>

        <section className="about-section" aria-labelledby="experience-heading">
          <h2 id="experience-heading">Experience</h2>
          <ol className="timeline">
            {experience.map((item) => (
              <li key={`${item.company}-${item.period}`} className="timeline-item">
                <div className="timeline-head">
                  <div className="timeline-identity">
                    <a
                      href={item.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="timeline-logo"
                      aria-label={`${item.company} website`}
                    >
                      <Image src={item.logo} alt="" width={44} height={44} />
                    </a>
                    <div>
                      <h3>{item.role}</h3>
                      <p className="timeline-company">
                        <a
                          href={item.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="company-link"
                        >
                          {item.company}
                        </a>{" "}
                        · {item.location}
                      </p>
                    </div>
                  </div>
                  <span className="timeline-period">{item.period}</span>
                </div>
                <p className="timeline-detail">{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="about-section" aria-labelledby="stack-heading">
          <h2 id="stack-heading">Core tools &amp; stack</h2>
          <ul className="stack-chips">
            {technicalStack.map((item) => (
              <li key={item} className="stack-chip">
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="about-aside" aria-label="Profile details">
        <PortraitCard className="about-photo-card" />

        <div className="facts-card">
          <dl className="facts-list">
            <div>
              <dt>
                <BriefcaseIcon size={15} weight="regular" aria-hidden="true" />
                Role
              </dt>
              <dd>
                Software Engineer I, <RenLink />
              </dd>
            </div>
            <div>
              <dt>
                <MapPinIcon size={15} weight="regular" aria-hidden="true" />
                Location
              </dt>
              <dd>{profile.location}</dd>
            </div>
          </dl>

          <div className="facts-links">
            <a href="https://github.com/sathirak" target="_blank" rel="noopener noreferrer">
              GitHub
              <ArrowUpRightIcon size={14} weight="bold" aria-hidden="true" />
            </a>
            <a href="https://x.com/sathira_k" target="_blank" rel="noopener noreferrer">
              X
              <ArrowUpRightIcon size={14} weight="bold" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/sathirak"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
              <ArrowUpRightIcon size={14} weight="bold" aria-hidden="true" />
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
