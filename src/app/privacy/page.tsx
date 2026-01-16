import Link from 'next/link';
import { cn } from '@/lib/utils';
import Footer from "@/components/shared/footer";

export default function PrivacyPage() {
  const fadeIn = "animate-in fade-in duration-1000 fill-mode-both";
  
  return (
    <div className="flex flex-col min-h-screen bg-[#050505] text-white selection:bg-white selection:text-black">
      
      {/* Persistent Header */}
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

      <main className="flex-grow flex flex-col items-center px-6 pt-40 pb-24">
        <div className={cn("max-w-4xl w-full", fadeIn)}>
          
          {/* Hero Section */}
          <section className="mb-20">
            <span className="text-[10px] uppercase tracking-[0.4em] text-gray-500 mb-4 block">
              Legal Framework
            </span>
            <h1 className="text-6xl md:text-8xl font-light tracking-tighter leading-none mb-12">
              Privacy<span className="text-gray-600 italic">.</span>
            </h1>
          </section>

          {/* Policy Content - Editorial Grid */}
          <div className="space-y-24 border-t border-white/10 pt-12">
            
            {/* Section 01 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <aside className="md:col-span-4">
                <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">/ 01 — Collection</p>
              </aside>
              <div className="md:col-span-8">
                <p className="text-xl md:text-2xl font-extralight text-gray-300 leading-relaxed">
                  We believe in minimal data footprints. Snapmo only collects information essential to 
                  <span className="text-white"> preserving your moments</span>. We do not track your movement 
                  outside of the application.
                </p>
              </div>
            </div>

            {/* Section 02 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <aside className="md:col-span-4">
                <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">/ 02 — Usage</p>
              </aside>
              <div className="md:col-span-8 space-y-6 text-gray-400 text-sm leading-relaxed tracking-wide">
                <p>
                  Your data is yours. We use the information we collect to operate, maintain, and provide 
                  the features of the Service. We do not sell your personal data to third parties.
                </p>
                <p>
                  Encryption is applied to all sensitive data at rest and in transit, ensuring that 
                  your memories remain private and secure.
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Shared Footer Component */}
      <Footer />
    </div>
  );
}