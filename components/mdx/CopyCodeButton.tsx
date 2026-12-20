"use client";

import { useEffect, useRef, useState } from "react";

import { CheckIcon, CopyIcon } from "@/components/icons/Icons";

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = () => {
    void navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1800);
      return undefined;
    });
  };

  return (
    <button
      type="button"
      className="code-copy-btn"
      onClick={handleCopy}
      aria-label={copied ? "Copied code to clipboard" : "Copy code to clipboard"}
    >
      {copied ? (
        <>
          <CheckIcon size={14} weight="bold" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <CopyIcon size={14} weight="regular" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
