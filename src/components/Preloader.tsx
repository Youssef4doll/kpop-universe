import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const starRef = useRef<SVGSVGElement>(null); // Changed from logoVRef
  const contentRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null); // Simplified tagline
  const revealPanelRef = useRef<HTMLDivElement>(null);
  const exitPanelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
        // --- THE CHANGE: Split the new, longer title ---
        const brandTitleSplit = new SplitText(h1Ref.current, { type: "words,chars", charsClass: "char-style" });
        const chars = brandTitleSplit.chars;

        const starPath = starRef.current?.querySelector('.star-path'); // Target the new star path

        const tl = gsap.timeline({
            onComplete: () => {
                gsap.to(containerRef.current, { autoAlpha: 0, duration: 0.4, ease: 'power2.in', onComplete });
            }
        });

        tl
            // --- 1. Initial State (Updated) ---
            .set(containerRef.current, { autoAlpha: 1 })
            .set(contentRef.current, { autoAlpha: 0, y: 40 })
            .set(chars, { yPercent: 120, autoAlpha: 0 }) // Use the new 'chars' variable
            .set(taglineRef.current, { autoAlpha: 0, y: 10 })
            .set(starPath, { strokeDashoffset: 500, autoAlpha: 0 }) // Adjusted for star path length
            .set(revealPanelRef.current, { yPercent: 101 })
            .set(exitPanelRef.current, { yPercent: 101 })
            
            // --- 2. Panel Wipe & Star "Ignition" ---
            .to(revealPanelRef.current, { yPercent: -101, duration: 1.2, ease: 'power4.inOut' })
            .to(starPath, { autoAlpha: 1, duration: 0.1 }, "<0.2")
            .to(starPath, {
                strokeDashoffset: 0,
                duration: 1.5,
                ease: 'power3.out',
            }, "<")
            .to(starPath, {
                // THE CHANGE: Updated glow effect to use pink
                filter: 'drop-shadow(0 0 10px #FF85C1) drop-shadow(0 0 20px #FF85C1)',
                duration: 0.6,
                repeat: 1,
                yoyo: true,
            }, "-=1.2")
            
            // --- 3. Morph Star Logo and Reveal Text Content ---
            .to(starRef.current, {
                y: () => -(h1Ref.current!.offsetTop) - 40,
                scale: 0.25,
                duration: 1,
                ease: 'power3.inOut'
            }, "+=0.5")
            .to(contentRef.current, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.inOut'}, "<")
            
            // --- 4. Animate in Text ---
            .to(chars, {
                yPercent: 0,
                autoAlpha: 1,
                stagger: { each: 0.03, from: 'start' },
                duration: 0.8,
                ease: 'back.out(1.2)'
            }, "<0.3")
            .to(taglineRef.current, { autoAlpha: 1, y: 0, duration: 0.5 }, "-=0.5")

            // --- 5. Hold and Exit ---
            .to(starRef.current, { autoAlpha: 0, filter: 'blur(10px)', duration: 0.8, ease: 'power2.in' }, "+=1.2")
            .to(contentRef.current, { autoAlpha: 0, filter: 'blur(10px)', duration: 0.8, ease: 'power2.in' }, "<")
            .to(exitPanelRef.current, { yPercent: 0, duration: 1.2, ease: 'power4.inOut' }, "-=0.5");

    });
    
    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div ref={containerRef} className="fixed inset-0 z-[9999] bg-background"> {/* Light background */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
             {/* --- THE CHANGE: New SVG element for the Star --- */}
             <svg ref={starRef} className="absolute w-24 h-24" viewBox="0 0 100 100" fill="none">
                 <path
                   className="star-path"
                   d="M50 2.5 L61.8 38.2 H98.2 L68.4 59.8 L79.2 95 L50 71.5 L20.8 95 L31.6 59.8 L1.8 38.2 H38.2 Z"
                   stroke="#FF85C1" // K-Pop Pink
                   strokeWidth="5"
                   strokeLinecap="round"
                   strokeLinejoin="round"
                 />
             </svg>
            
             <div ref={contentRef}>
                <div className="relative flex flex-col items-center mt-20 text-text-dark"> {/* Dark text */}
                  <div className="overflow-hidden">
                    {/* --- THE CHANGE: Updated Brand Name --- */}
                    <h1 ref={h1Ref} className="text-4xl sm:text-5xl font-display font-black tracking-tight uppercase text-center">K-Pop Universe</h1>
                  </div>
                  
                  {/* --- THE CHANGE: New Tagline --- */}
                  <p ref={taglineRef} className="mt-8 text-center text-sm sm:text-base uppercase tracking-widest text-text-dark/70">
                    Your Ultimate Fan Experience
                  </p>
                </div>
              </div>
        </div>

        {/* --- THE CHANGE: Panel colors updated to pink and the light background --- */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          <div ref={revealPanelRef} style={{ backgroundColor: '#FF85C1' }} className="fixed inset-0" />
          <div ref={exitPanelRef} className="fixed inset-0 bg-background" />
        </div>
    </div>
  );
};

export default Preloader;