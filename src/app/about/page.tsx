import { cn } from '@/lib/utils';

export default function AboutPage() {
  const fadeIn = "animate-in fade-in duration-1000 fill-mode-both";
  const slideUp = "slide-in-from-bottom-8 duration-700 ease-out";

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-950 selection:bg-black selection:text-white dark:bg-[#050505] dark:text-white dark:selection:bg-white dark:selection:text-black">
      
      <main className="flex-grow flex flex-col items-center justify-center px-6 pt-32 pb-20">
        <div className={cn("max-w-4xl w-full", fadeIn)}>
          
          <section className="mb-24">
            <span className="text-[10px] uppercase tracking-[0.4em] text-gray-500 mb-4 block">
              About the Platform
            </span>
            <h1 className={cn("text-6xl md:text-9xl font-light tracking-tighter leading-none mb-12", slideUp)}>
              Snapmo<span className="text-gray-600 italic">.</span>
            </h1>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 border-t border-black/10 pt-12 dark:border-white/10">
            <aside className="md:col-span-4">
              <p className="text-sm text-gray-500 font-mono italic">/ 01 — Mission</p>
            </aside>
            
            <div className="md:col-span-8 space-y-12 text-zinc-700 dark:text-gray-200">
              <p className="text-2xl md:text-3xl font-extralight leading-tight tracking-tight">
                In a world that moves too fast, we believe in the power of 
                <span className="text-black dark:text-white"> capturing the fleeting</span>, beautiful, and candid moments.
              </p>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
}
