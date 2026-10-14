"use client";

import Link from "next/link"; // Import the Link component
import { Button } from "@/components/ui/button";
import Noise from '@/components/ui/Noise'; 
import { Passion_One, Inter } from "next/font/google"; 
import DarkVeil from '@/components/ui/DarkVeil';
import Footer from "@/components/shared/footer";
import { cn } from "@/lib/utils";

const passionOne = Passion_One({
  subsets: ["latin"],
  weight: ["900"],
});

const inter = Inter({ subsets: ["latin"] });

export default function Home() {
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

<main className="relative z-10 flex-grow flex flex-col items-center justify-center px-4 py-16 md:py-0">

        <section className="flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-1000">
          
          <div className="relative">
          <h1 className={cn(
              passionOne.className,
              "text-[clamp(7rem,18vw,10rem)] md:text-[14rem] leading-[0.85] tracking-tighter text-white drop-shadow-2xl"
            )}
          >
            snapmo
          </h1>
          </div>
          
          <p className="mt-5 text-[10px] md:text-xs font-light text-gray-400 tracking-[0.9em] opacity-60">
            snap your moment
          </p>

          <div className="mt-12">
            {/* Wrap the Button in Link to navigate to /strip */}
            <Link href="/strip">
              <Button 
                className="
                  h-auto
                  bg-white/5 backdrop-blur-md
                  py-2.5 px-6
                  border border-white/10 
                  rounded-full 
                  text-[9px]
                  tracking-[0.4em]
                  font-medium text-white 
                  hover:bg-white hover:text-black
                  transition-all duration-500 
                  cursor-pointer uppercase
                "
              >
                Start
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <div className="absolute bottom-0 w-full">
        <Footer />
      </div>
    </div>
  );
}