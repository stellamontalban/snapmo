// src/components/shared/footer.tsx
import Link from "next/link";

export default function Footer() {  
    return (
        <footer className="w-full py-10 px-6 md:px-12 relative z-10">
            {/* This inner div is the secret. It must match the max-width 
               of the content in your page.tsx to look aligned.
            */}
            <div className="max-w-4xl mx-auto flex justify-center  pt-8">
                <nav className="flex items-center space-x-10">
                    <FooterLink href="/about">About</FooterLink>
                    <FooterLink href="/privacy">Policy Policy</FooterLink>
                    <FooterLink href="/contact">Contact</FooterLink>
                </nav>
            </div>
        </footer>
    );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link 
      href={href} 
      className="text-[10px] font-mono uppercase tracking-[0.4em] text-gray-500 transition-all duration-500 hover:text-white hover:tracking-[0.5em]"
    >
      {children}
    </Link>
  );
}