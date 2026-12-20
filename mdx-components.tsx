import type { MDXComponents } from "mdx/types";
import type { AnchorHTMLAttributes } from "react";

import { Abstract } from "@/components/mdx/Abstract";
import { Code } from "@/components/mdx/Code";
import { MdxImage } from "@/components/mdx/MdxImage";
import { Table, TBody, TD, TH, THead, TR } from "@/components/mdx/Table";

function MdxLink({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const external = typeof href === "string" && /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      rel={external ? "noopener noreferrer" : undefined}
      target={external ? "_blank" : undefined}
      {...props}
    >
      {children}
    </a>
  );
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    Abstract,
    Code,
    Table,
    THead,
    TBody,
    TR,
    TH,
    TD,
    table: Table,
    thead: THead,
    tbody: TBody,
    tr: TR,
    th: TH,
    td: TD,
    img: MdxImage,
    a: MdxLink,
    ...components,
  };
}
