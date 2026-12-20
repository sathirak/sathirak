export type ProjectCategory = "Architecture" | "Systems" | "Infrastructure" | "Environment";

export interface FeaturedProjectConfig {
  name: string;
  label: string;
  category: ProjectCategory;
  tags: readonly string[];
  fallbackDescription: string;
  relatedPostSlug?: string;
}

export const featuredProjects: readonly FeaturedProjectConfig[] = [
  {
    name: "eris-bst-27i-emu",
    label: "Eris BST-27i",
    category: "Architecture",
    tags: ["Balanced Ternary", "27-trit ISA", "Emulator"],
    fallbackDescription:
      "Experimental balanced ternary (base-3) CPU emulator in Rust implementing a 27-trit RISC-inspired architecture, tryte-addressable memory, and trit-level ALU circuits.",
    relatedPostSlug: "trits-instead-of-bits",
  },
  {
    name: "risc-v-emu",
    label: "RISC-V RV32I Emulator",
    category: "Architecture",
    tags: ["RV32I", "Gate-level ALU", "CPU"],
    fallbackDescription:
      "Modern RISC-V RV32I instruction set emulator written in Rust, modeled close to hardware ALU circuits and gate-level binary logic.",
  },
  {
    name: "mos-6502-emu",
    label: "MOS 6502 Emulator",
    category: "Architecture",
    tags: ["8-bit", "6502", "Microprocessor"],
    fallbackDescription:
      "Rust emulator of the classic MOS 6502 8-bit microprocessor architecture that powered the Apple II and NES.",
  },
  {
    name: "recall",
    label: "Recall",
    category: "Systems",
    tags: ["CLI", "TUI", "Shell History"],
    fallbackDescription:
      "Session-aware shell history manager and TUI searcher for Bash, Zsh, and Fish, built in Rust as a modern replacement for the classic history command.",
  },
  {
    name: "homelab",
    label: "Homelab Infrastructure",
    category: "Infrastructure",
    tags: ["Terraform", "Kubernetes", "ArgoCD"],
    fallbackDescription:
      "Reproducible single-command homelab infrastructure with Terraform provisioning, K3s cluster bootstrapping, and ArgoCD GitOps delivery.",
    relatedPostSlug: "homelab-part-1-terraform",
  },
  {
    name: "container-registry-cleaner",
    label: "Container Registry Cleaner",
    category: "Infrastructure",
    tags: ["Go", "Containers", "Automation"],
    fallbackDescription:
      "Go utility for pruning stale container images and keeping self-hosted and CI registries lean.",
  },
  {
    name: "nvim",
    label: "Modular Neovim Setup",
    category: "Environment",
    tags: ["Lua", "vim.pack", "Editor"],
    fallbackDescription:
      "Lean Lua Neovim configuration built on Neovim’s native vim.pack loader with directory-driven modules and minimal startup overhead.",
  },
  {
    name: "config",
    label: "Unix Dotfiles System",
    category: "Environment",
    tags: ["Unix", "Nix", "Shell"],
    fallbackDescription:
      "Modular Unix configuration system for repeatable terminal, shell, and workstation environments across Linux and macOS.",
  },
  {
    name: "subtacs",
    label: "Subtacs",
    category: "Systems",
    tags: ["C", "Windows", "Clipboard"],
    fallbackDescription:
      "Lightweight C clipboard manager for Windows that automatically saves copied snippets and preserves their source context.",
  },
];

export const experience = [
  {
    role: "Software Engineer I",
    company: "Ren",
    website: "https://xyz.ren",
    logo: "/assets/companies/ren.png",
    location: "Port City, Colombo",
    period: "Sep 2025 – Present",
    detail:
      "Designing and operating the high-performance computing infrastructure that AI models run on, with a focus on fast execution and reliable control of the underlying systems.",
  },
  {
    role: "Software Engineer",
    company: "WaveZync",
    website: "https://wavezync.com",
    logo: "/assets/companies/wavezync.png",
    location: "Colombo, Sri Lanka",
    period: "Aug 2024 – Sep 2025",
    detail:
      "Engineered backend services, database health-checking tooling (PulseBridge), and infrastructure automation across production workloads.",
  },
  {
    role: "Information Technology Associate",
    company: "Register.lk",
    website: "https://register.lk",
    logo: "/assets/companies/register-lk.png",
    location: "Colombo, Sri Lanka",
    period: "Jul 2023 – Apr 2024",
    detail:
      "Maintained servers, registrar systems, and operational infrastructure for Sri Lanka’s domain registration platform.",
  },
] as const;

export const technicalStack = [
  "Rust",
  "Go",
  "C",
  "TypeScript",
  "Python",
  "Linux",
  "Nix",
  "Kubernetes",
  "Terraform",
  "ArgoCD",
  "Docker",
  "PostgreSQL",
  "Neovim",
] as const;
