"use client";

import { UseAnimations } from "react-useanimations";
import github from "react-useanimations/lib/github";
import twitterX from "react-useanimations/lib/twitterX";

const socialIcons = {
  github: {
    animation: github,
    href: "https://github.com/sathirak",
    label: "GitHub",
    fallback:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>',
  },
  x: {
    animation: twitterX,
    href: "https://x.com/sathira_k",
    label: "X",
    fallback:
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h4.27L20 20h-4.27z"/><path d="M13.23 10.77 20 4"/><path d="M4 20l6.77-6.77"/></svg>',
  },
} as const;

export function SocialLink({ network }: { network: keyof typeof socialIcons }) {
  const icon = socialIcons[network];

  return (
    <UseAnimations
      animation={icon.animation}
      size="1.4rem"
      render={(eventProps, animationProps) => (
        <a
          className="social-link"
          href={icon.href}
          aria-label={icon.label}
          rel="noopener noreferrer"
          {...eventProps}
        >
          <span {...animationProps}>
            <span
              className="social-icon-fallback"
              dangerouslySetInnerHTML={{ __html: icon.fallback }}
            />
          </span>
        </a>
      )}
    />
  );
}
