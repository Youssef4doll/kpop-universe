import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './WavyTextEffect.css';

export const WavyTextEffect: React.FC = () => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const filterRef = useRef<SVGFEDisplacementMapElement>(null);
    const solidTextRef = useRef<HTMLParagraphElement>(null);

    // The animation logic is theme-agnostic and remains the same.
    useEffect(() => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        const tl = gsap.timeline({
            paused: true,
            defaults: {
                duration: 0.8,
                ease: 'power3.inOut'
            }
        });

        tl
          .to(filterRef.current, { attr: { scale: 50 } }, 0)
          .to(solidTextRef.current, { opacity: 0.15, duration: 0.6 }, 0);

        const handleMouseEnter = () => tl.play();
        const handleMouseLeave = () => tl.reverse();

        wrapper.addEventListener('mouseenter', handleMouseEnter);
        wrapper.addEventListener('mouseleave', handleMouseLeave);

        return () => {
            wrapper.removeEventListener('mouseenter', handleMouseEnter);
            wrapper.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, []);

    // --- THEME FIX: Updated text content ---
    const textContent = "FEEL\nTHE\nRHYTHM";

    return (
        <div ref={wrapperRef} className="distortion-reveal-wrapper">
            
            {/* The stable, pink outline layer */}
            <p className="distortion-reveal-text is--outline">
              {textContent}
            </p> 
            
            {/* The solid blue layer that gets distorted */}
            <p ref={solidTextRef} className="distortion-reveal-text is--solid">
              {textContent}
            </p>

            {/* SVG Filters (unchanged) */}
            <svg className="distortion-reveal-svg-filters">
                <defs>
                    <filter id="interactive-distortion">
                        <feTurbulence 
                            type="fractalNoise" 
                            baseFrequency="0.008" 
                            numOctaves="1" 
                            result="noise"
                        />
                        <feDisplacementMap 
                            ref={filterRef}
                            in="SourceGraphic" 
                            in2="noise" 
                            scale="0"
                        />
                    </filter>   
                </defs>
            </svg>
        </div>
    );
};