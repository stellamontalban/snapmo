import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/Accordion';

const sections = [
  {
    title: 'Camera access',
    content:
      'Snapmo asks for camera access only after you select Enable Camera. It uses video without audio to frame and take your photos. Your live camera feed is not uploaded.',
  },
  {
    title: 'Photo storage',
    content:
      'Captured photos are processed on your device and stored temporarily in the current tab’s browser session. They may remain after a page refresh, but are cleared when that browser session ends. Snapmo does not upload your photos to a server.',
  },
  {
    title: 'Offline app data',
    content:
      'Snapmo’s service worker stores app pages and resources in your browser cache so they can load offline. This cache does not include your camera feed or captured photos; photos are kept separately in temporary session storage.',
  },
  {
    title: 'Analytics',
    content:
      'Snapmo uses Vercel Analytics to understand visits and page usage. Analytics does not receive your camera feed or photo content.',
  },
  {
    title: 'Your control',
    content: (
      <>
        You can retake your photos, download the finished strip directly to your device, or remove temporary
        photo data by closing the tab. For privacy questions, contact{' '}
        <a
          href="https://www.tiktok.com/@smdevlog"
          className="text-zinc-950 underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-black"
        >
          @smdevlog on TikTok
        </a>
        .
      </>
    ),
  },
] as const;

export default function PrivacyPage() {
  const fadeIn = "animate-in fade-in duration-1000 fill-mode-both";
  const slideUp = "slide-in-from-bottom-8 duration-700 ease-out";
  
  return (
    <div className="flex flex-col min-h-screen bg-white text-zinc-950 selection:bg-black selection:text-white">
      
      <main className="flex-grow flex flex-col items-center px-6 pt-24 pb-24 sm:pt-28">
        <div className={cn("max-w-4xl w-full", fadeIn)}>
          
          {/* Hero Section */}
          <section className="mb-20">
            <h1 className={cn("text-6xl md:text-8xl font-light tracking-tighter leading-none mb-12", slideUp)}>
              Privacy Policy<span className="text-gray-600 italic">.</span>
            </h1>
          </section>

          <Accordion type="single" collapsible className="border-t border-[#f1f1f1]">
            {sections.map(({ title, content }, index) => (
              <AccordionItem key={title} value={`privacy-${index}`} className="border-[#f1f1f1]">
                <AccordionTrigger className="py-8 text-base hover:no-underline md:text-lg">
                  {title}
                </AccordionTrigger>
                <AccordionContent className="max-w-2xl pb-8 text-pretty text-base font-light leading-relaxed text-zinc-700 md:text-lg">
                  {content}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </main>

    </div>
  );
}
