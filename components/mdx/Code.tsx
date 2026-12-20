import { bundledLanguages, codeToHtml } from "shiki";

import { CopyCodeButton } from "@/components/mdx/CopyCodeButton";

interface CodeProps {
  lang?: string;
  code: string;
  file?: string;
}

const languageAliases: Record<string, string> = {
  yml: "yaml",
  sh: "bash",
  shell: "bash",
  tf: "terraform",
  ts: "typescript",
  js: "javascript",
};

function resolveLanguage(rawLang: string | undefined): { shikiLang: string; displayLang: string } {
  const normalized = (rawLang ?? "text").trim().toLowerCase();
  const mapped = languageAliases[normalized] ?? normalized;
  if (mapped in bundledLanguages) {
    return { shikiLang: mapped, displayLang: normalized || "text" };
  }
  return { shikiLang: "text", displayLang: normalized || "text" };
}

function normalizeCode(raw: string): string {
  return raw.replace(/^\r?\n/, "").replace(/\r?\n\s*$/, "");
}

export async function Code({ lang, code, file }: CodeProps) {
  const trimmedCode = normalizeCode(code);
  const { shikiLang, displayLang } = resolveLanguage(lang);

  const html = await codeToHtml(trimmedCode, {
    lang: shikiLang,
    theme: "catppuccin-latte",
  });

  const fileName = file?.trim();

  return (
    <figure className="code-block">
      <figcaption className="code-header">
        <div className="code-header-meta">
          <span className="code-lang">{displayLang}</span>
          {fileName ? <span className="code-file">{fileName}</span> : null}
        </div>
        <CopyCodeButton code={trimmedCode} />
      </figcaption>
      <div className="code-content" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
