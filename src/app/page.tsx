"use client";

import Link from "next/link"; // Import the Link component
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import Noise from '@/components/ui/Noise'; 
import { Passion_One, Inter, Dancing_Script } from "next/font/google";
import DarkVeil from '@/components/ui/DarkVeil';
import SiteNavigation from "@/components/shared/footer";
import { cn } from "@/lib/utils";

const passionOne = Passion_One({
  subsets: ["latin"],
  weight: ["900"],
});

const inter = Inter({ subsets: ["latin"] });

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["700"],
});

const PhotoBooth3D = dynamic(() => import("@/components/PhotoBooth3D"), {
  ssr: false,
  loading: () => <div className="h-[clamp(360px,62vh,640px)] w-full" />,
});

export default function Home() {
  const router = useRouter();

  const textTitle = (
    <h1
      className={cn(
        passionOne.className,
        "text-[clamp(7rem,18vw,10rem)] md:text-[14rem] leading-[0.85] tracking-tighter text-white drop-shadow-2xl"
      )}
    >
      snapmo
    </h1>
  );

  return (
    <div className={cn(
      "relative flex flex-col min-h-dvh bg-[#020202] overflow-hidden selection:bg-white selection:text-black",
      inter.className
    )}>
      
      {/* Background Layers */}
      <div className="absolute inset-0 z-0">
        <DarkVeil />  {/* Use the DarkVeil component here */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/60 z-[1]" />
      </div>
      
      <Noise
        patternSize={250}
        patternScaleX={1}
        patternScaleY={1}
        patternRefreshInterval={2}
        patternAlpha={15}
      />

      <SiteNavigation />

<main className="relative z-10 flex-grow flex flex-col items-center justify-center px-4 py-16 md:py-0">

        <section className="flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-1000">
          
          <h1 className="sr-only">snapmo</h1>
          <div className="relative w-[min(92vw,720px)]">
            <PhotoBooth3D
              onEnter={() => router.push("/strip")}
              displayFont={passionOne.style.fontFamily}
              scriptFont={dancingScript.style.fontFamily}
              fallback={textTitle}
              className="h-[clamp(360px,62vh,640px)] w-full outline-none focus-visible:ring-1 focus-visible:ring-white/30 rounded-3xl"
            />
          </div>



          <div className="mt-8">
            {/* Wrap the Button in Link to navigate to /strip */}
            <Link href="/strip">
              <Button 
                className="px-8"
              >
                Start
              </Button>
            </Link>
          </div>
        </section>
      </main>

    </div>
  );
}
