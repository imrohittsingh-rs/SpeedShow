import { PikaIcon } from "@pikaicons/react";
import { GithubIcon } from "@pikaicons/core-free";

export default function Footer() {
  return (
    <footer className="fixed inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-[#2c2e31] via-[#2c2e31]/90 to-transparent px-4 py-5 text-center text-xs text-[#777a7c] sm:text-sm">
      <span>Â© 2026 Type Master Â· Developed by</span>
      <PikaIcon icon={GithubIcon} size={18} aria-label="GitHub" />
      <span className="text-[#c59a00]">@imrohittsingh-rs</span>
    </footer>
  );
}
