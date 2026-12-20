import type { ImgHTMLAttributes } from "react";

export function MdxImage({ alt = "", src, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  if (!src) {
    return null;
  }

  return (
    // oxlint-disable-next-line nextjs/no-img-element -- MDX markdown images have dynamic intrinsic sizes on a static export
    <img src={src} alt={alt} loading="lazy" decoding="async" className="mdx-image" {...props} />
  );
}
