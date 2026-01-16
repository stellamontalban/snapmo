import Link from 'next/link';
import { cn } from '@/lib/utils';
import Footer from "@/components/shared/footer"; // Using the correct semantic name

export default function ContactPage() {
  const fadeIn = "animate-in fade-in duration-1000 fill-mode-both";
  const slideUp = "slide-in-from-bottom-8 duration-700 ease-out";

  return (
    <div className="flex flex-col min-h-screen bg-[#050505] text-white selection:bg-white selection:text-black">
      
      {/* Header with Back Button */}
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
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 border-t border-white/10 pt-12">
            <aside className="md:col-span-4">
              <p className="text-sm text-gray-500 font-mono italic">/ 03 — Reach Out</p>
            </aside>
            
            <div className="md:col-span-8 space-y-16">
              {/* Email Section */}
              <div>
                <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">General Inquiries</p>
                <a 
                  href="mailto:hello@snapmo.com" 
                  className="text-3xl md:text-5xl font-extralight tracking-tight text-gray-200 hover:text-white transition-colors duration-500 underline underline-offset-8 decoration-white/10 hover:decoration-white"
                >
                  hello@snapmo.com
                </a>
              </div>

              {/* Socials / Other */}
              <div className="grid grid-cols-2 gap-8 border-t border-white/5 pt-12">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-gray-500 mb-4">Social</p>
                  <ul className="space-y-2 text-sm text-gray-400">
                    <li><a href="#" className="hover:text-white transition-colors">Instagram</a></li>
                    <li><a href="#" className="hover:text-white transition-colors">Twitter / X</a></li>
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

      {/* Shared Footer */}
      <Footer />
    </div>
  );
}