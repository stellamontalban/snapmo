import { cn } from '@/lib/utils';

export default function PrivacyPage() {
  const fadeIn = "animate-in fade-in duration-1000 fill-mode-both";
  
  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-950 selection:bg-black selection:text-white dark:bg-[#050505] dark:text-white dark:selection:bg-white dark:selection:text-black">
      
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
          <div className="space-y-24 border-t border-black/10 pt-12 dark:border-white/10">
            
            {/* Section 01 */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <aside className="md:col-span-4">
                <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">/ 01 — Collection</p>
              </aside>
              <div className="md:col-span-8">
                <p className="text-xl md:text-2xl font-extralight text-zinc-700 leading-relaxed dark:text-gray-300">
                  We believe in minimal data footprints. Snapmo only collects information essential to 
                  <span className="text-black dark:text-white"> preserving your moments</span>. We do not track your movement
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

    </div>
  );
}
