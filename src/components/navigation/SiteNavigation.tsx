"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/faq", "FAQ"],
  ["/privacy", "Privacy"],
  ["/contact", "Contact"],
] as const;

export default function SiteNavigation() {
  const pathname = usePathname();

  return (
    <header
      className="pointer-events-none fixed inset-x-0 z-[90] flex justify-center px-4"
      style={{ top: "calc(1rem + env(safe-area-inset-top, 0px))" }}
    >
      <nav
        aria-label="Site navigation"
        className="pointer-events-auto flex items-center gap-0 rounded-full border border-white/15 bg-zinc-950 p-1 text-white shadow-sm sm:gap-1 sm:p-1.5"
      >
        {links.map(([href, label]) => {
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 touch-manipulation select-none items-center rounded-full px-3 text-xs font-semibold tracking-[-0.01em] transition-[background-color,transform] active:translate-y-0.5 [-webkit-touch-callout:none] sm:px-4 ${
                active
                  ? "bg-white/15"
                  : "hover:bg-white/10"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
