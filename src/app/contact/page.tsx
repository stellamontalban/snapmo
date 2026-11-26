import { ArrowUpRight } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-950 selection:bg-black selection:text-white">
      <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-6 pb-24 pt-24 sm:pt-28">
        <h1 className="max-w-3xl text-6xl font-light leading-none tracking-tighter md:text-8xl">
          Contact<span className="italic text-zinc-600">.</span>
        </h1>

        <p className="mt-10 max-w-2xl text-pretty text-xl font-light leading-relaxed text-zinc-600 md:text-2xl">
          Questions, feedback, or an idea for Snapmo? Send a message on TikTok.
        </p>

        <a
          href="https://www.tiktok.com/@smdevlog"
          className="group mt-16 flex min-h-28 items-center justify-between gap-6 border-y border-[#f1f1f1] py-8 outline-none transition-colors hover:bg-black hover:text-white focus-visible:bg-black focus-visible:text-white focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4"
        >
          <span>
            <span className="block text-sm font-medium">TikTok</span>
            <span className="mt-2 block text-2xl font-light tracking-tight md:text-4xl">@smdevlog</span>
          </span>
          <ArrowUpRight
            aria-hidden
            className="size-6 shrink-0 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1"
          />
        </a>

        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-zinc-500">
          For bug reports, include your device and browser. For feature requests, describe what you would like
          Snapmo to help you do.
        </p>
      </main>
    </div>
  );
}
