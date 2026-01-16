import Link from 'next/link';
import { cn } from '@/lib/utils';
import Footer from "@/components/shared/footer"; // Import your footer here

export default function AboutPage() {
  const fadeIn = "animate-in fade-in duration-1000 fill-mode-both";
  const slideUp = "slide-in-from-bottom-8 duration-700 ease-out";

  return (
    <div className="flex flex-col min-h-screen bg-[#050505] text-white selection:bg-white selection:text-black">
      
      {/* Header */}
      <header className="fixed top-0 w-full z-50 px-6 py-8 md:px-12 flex justify-between items-center mix-blend-difference">
        <Link href="/" className="group flex items-center gap-2 overflow-hidden">
          <span className="text-sm font-medium tracking-tighter transition-transform duration-500 group-hover:-translate-y-full inline-block">
            &larr; Back
          </span>
          <span className="absolute text-sm font-medium tracking-tighter transition-transform duration-500 translate-y-full group-hover:translate-y-0 inline-block">
            Home?
          </span>
        </Link>
        <div className="h-[1px] w-12 bg-white/20 hidden md:block" />
      </header>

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

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 border-t border-white/10 pt-12">
            <aside className="md:col-span-4">
              <p className="text-sm text-gray-500 font-mono italic">/ 01 — Mission</p>
            </aside>
            
            <div className="md:col-span-8 space-y-12 text-gray-200">
              <p className="text-2xl md:text-3xl font-extralight leading-tight tracking-tight">
                In a world that moves too fast, we believe in the power of 
                <span className="text-white"> capturing the fleeting</span>, beautiful, and candid moments.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Your Footer is now a single component */}
      <Footer />
    </div>
  );
}