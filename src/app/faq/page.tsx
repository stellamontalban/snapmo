import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";

const questions = [
  {
    question: "How do I enable my camera?",
    answer:
      "Choose a frame, enter the booth, then select Enable Camera and allow access in your browser. If you previously blocked access, update the camera permission in your browser settings and reload the page.",
  },
  {
    question: "Are my photos uploaded?",
    answer:
      "No. Your camera feed and captured photos are processed on your device and stored temporarily in the current browser tab. Snapmo does not upload your photos to a server.",
  },
  {
    question: "Why can the final filter look slightly different?",
    answer:
      "The live preview uses a lightweight filter so the camera stays smooth across devices. When a photo is captured, Snapmo applies the full-quality effect to the saved image.",
  },
  {
    question: "Can I retake my photos?",
    answer:
      "Yes. Choose Retake after collecting your strip to return to the booth and start a new photo sequence.",
  },
  {
    question: "Can I request a new feature?",
    answer: (
      <>
        Yes. Send your idea to{" "}
        <a
          href="https://www.tiktok.com/@smdevlog"
          className="text-zinc-950 underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-black"
        >
          @smdevlog on TikTok
        </a>
        . Feature requests and feedback are always welcome.
      </>
    ),
  },
  {
    question: "Where is my photo strip saved?",
    answer:
      "Select Download after collecting your strip. Your browser will save the PNG to its usual downloads location or ask you where to save it, depending on your device settings.",
  },
  {
    question: "Can I install Snapmo or use it offline?",
    answer:
      "If your browser supports installation, use its Install app or Add to Home Screen option to add Snapmo to your device. Snapmo can load cached pages while you’re offline, but some features may still need an internet connection. If a page isn’t available, reconnect and try again.",
  },
] as const;

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-950 selection:bg-black selection:text-white">
      <main className="mx-auto w-full max-w-4xl px-6 pb-24 pt-24 sm:pt-28">
        <h1 className="mb-12 text-6xl font-light leading-none tracking-tighter md:text-8xl">
          FAQ<span className="italic text-zinc-600">.</span>
        </h1>

        <Accordion type="single" collapsible className="border-t border-[#f1f1f1]">
          {questions.map(({ question, answer }, index) => (
            <AccordionItem key={question} value={`question-${index}`} className="border-[#f1f1f1]">
              <AccordionTrigger className="py-8 text-base hover:no-underline md:text-lg">
                {question}
              </AccordionTrigger>
              <AccordionContent className="max-w-2xl pb-8 text-pretty text-base font-light leading-relaxed text-zinc-700 md:text-lg">
                {answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </main>
    </div>
  );
}
