"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Passion_One } from "next/font/google";

const passionOne = Passion_One({
  subsets: ["latin"],
  weight: "900",
});

const links = [
  ["/about", "About"],
  ["/privacy", "Policy"],
  ["/contact", "Contact"],
] as const;

export default function SiteNavigation() {
  const pathname = usePathname();

  return (
    <header
      className="pointer-events-none fixed inset-x-0 z-[90] flex justify-center px-20"
      style={{ top: "calc(1rem + env(safe-area-inset-top, 0px))" }}
    >
      <nav
        aria-label="Site navigation"
        className="pointer-events-auto flex items-center gap-0 rounded-2xl border border-white/14 bg-[rgb(24_24_27/86%)] p-1 text-white sm:gap-1 sm:p-1.5 dark:border-white/65 dark:bg-white/90 dark:text-zinc-950"
      >
        <Link
          href="/"
          aria-label="Snapmo home"
          className={`${passionOne.className} flex min-h-11 items-center border-r border-white/15 px-2 text-sm leading-none tracking-[-0.03em] sm:px-3 sm:text-base dark:border-black/15`}
        >
          snapmo
        </Link>
        {links.map(([href, label]) => {
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 touch-manipulation select-none items-center rounded-xl px-2 text-[9px] font-bold uppercase tracking-[0.16em] transition-[background-color,transform] active:translate-y-0.5 [-webkit-touch-callout:none] sm:px-4 ${
                active
                  ? "bg-white/15 dark:bg-black/10"
                  : "hover:bg-white/10 dark:hover:bg-black/5"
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
