import { cn } from '@/lib/utils';

export default function ContactPage() {
  const fadeIn = "animate-in fade-in duration-1000 fill-mode-both";
  const slideUp = "slide-in-from-bottom-8 duration-700 ease-out";

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-950 selection:bg-black selection:text-white dark:bg-[#050505] dark:text-white dark:selection:bg-white dark:selection:text-black">
      
      <main className="flex-grow flex flex-col items-center justify-center px-6 pt-32 pb-20">
        <div className={cn("max-w-4xl w-full", fadeIn)}>
          
          {/* Hero Section */}
          <section className="mb-24">
            <span className="text-[10px] uppercase tracking-[0.4em] text-gray-500 mb-4 block">
              Get in Touch
            </span>
            <h1 className={cn("text-6xl md:text-9xl font-light tracking-tighter leading-none mb-12", slideUp)}>
              Contact<span className="text-gray-600 italic">.</span>
            </h1>
          </section>

          {/* Contact Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 border-t border-black/10 pt-12 dark:border-white/10">
            <aside className="md:col-span-4">
              <p className="text-sm text-gray-500 font-mono italic">/ 03 — Reach Out</p>
            </aside>
            
            <div className="md:col-span-8 space-y-16">
              {/* Email Section */}
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">General Inquiries</p>
                <a 
                  href="mailto:hello@snapmo.com" 
                  className="text-3xl md:text-5xl font-extralight tracking-tight text-zinc-700 hover:text-black transition-colors duration-500 underline underline-offset-8 decoration-black/10 hover:decoration-black dark:text-gray-200 dark:hover:text-white dark:decoration-white/10 dark:hover:decoration-white"
                >
                  hello@snapmo.com
                </a>
              </div>

              {/* Socials / Other */}
              <div className="grid grid-cols-2 gap-8 border-t border-black/5 pt-12 dark:border-white/5">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">Social</p>
                  <ul className="space-y-2 text-sm text-gray-400">
                    <li><a href="#" className="hover:text-black transition-colors dark:hover:text-white">Instagram</a></li>
                    <li><a href="#" className="hover:text-black transition-colors dark:hover:text-white">Twitter / X</a></li>
                  </ul>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">Location</p>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    Remote / Global <br />
                    EST Timezone
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
}
