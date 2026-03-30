import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CustomEase } from 'gsap/CustomEase';
import { useAuth } from '../context/AuthContext';

gsap.registerPlugin(useGSAP, CustomEase);

// The exact custom eases from your provided editorial design
if (!CustomEase.get("easeOutFast")) {
    CustomEase.create("easeOutFast", "M0,0 C0.25,0.1 0.25,1 1,1");
    CustomEase.create("easeInFast", "M0,0 C0.5,0 0.75,0.2 1,1");
}

interface KpopUniverseNavProps {
  isOpen: boolean;
  onClose: () => void;
  buttonTextRef: React.RefObject<HTMLDivElement>;
  buttonIconRef: React.RefObject<HTMLDivElement>;
  onLoginClick: () => void;
}

export const KpopUniverseNav: React.FC<KpopUniverseNavProps> = ({ isOpen, onClose, buttonTextRef, buttonIconRef, onLoginClick }) => {
  const { isAuthenticated, logout } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => { onClose(); setTimeout(logout, 400); };
  const handleLogin = () => { onClose(); setTimeout(onLoginClick, 400); };

  useGSAP(() => {
    const dropdown = dropdownRef.current;
    const buttons = gsap.utils.toArray('.dropdown__button');
    const image = imageRef.current;
    
    // Target the root div to apply the "shrink" depth effect safely
    const allContent = document.getElementById('root') || document.body;

    if (isOpen) {
        // Reset states for entry
        gsap.set(dropdown, { visibility: 'visible', opacity: 1 });
        gsap.set(buttons, { opacity: 0, y: 30, filter: "blur(12px)" });
        gsap.set(image, { opacity: 0, y: 20 });

        // Add the dark noise background globally
        document.body.style.backgroundColor = '#111111'; // Darker for more contrast
        document.body.classList.add('nav-noise-bg');

        const tl = gsap.timeline();

        // 1. Shrink the main app content to reveal the dark background
        tl.to(allContent, {
            scale: 0.96, // Slightly deeper scale
            borderRadius: "40px", // Match the K-Pop Universe roundness (2.5rem)
            duration: 0.4,
            ease: "easeOutFast",
            transformOrigin: "center top"
        })
        // 2. Dropdown expands downwards
        .fromTo(dropdown,
            { scaleY: 0, maxHeight: 0 },
            { scaleY: 1, maxHeight: "70vh", duration: 0.4, ease: "easeOutFast", transformOrigin: "top center" },
            "<0.1"
        )
        // 3. Animate the 'Menu' to 'X' in the header
        .to(buttonIconRef.current, { rotation: 45, duration: 0.3, ease: "easeOutFast" }, "<")
        .to(buttonTextRef.current, { yPercent: -50, duration: 0.3, ease: "easeOutFast" }, "<")
        
        // 4. Staggered menu items (fade in & unblur)
        .to(buttons, {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            stagger: 0.05,
            duration: 0.4,
            ease: "easeOutFast"
        }, "-=0.2")
        
        // 5. Fade in the abstract image
        .to(image, {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: "easeOutFast"
        }, "-=0.2");

    } else {
        const reversedButtons = buttons.slice().reverse();
        const tl = gsap.timeline({
            onComplete: () => {
                gsap.set(dropdown, { visibility: 'hidden' });
                document.body.style.backgroundColor = '';
                document.body.classList.remove('nav-noise-bg');
                gsap.set(allContent, { clearProps: "all" }); 
            }
        });

        // 1. Fade image out
        tl.to(image, { opacity: 0, y: 10, duration: 0.2, ease: "easeInFast" })
          
          // 2. Re-blur and fade out links
          .to(reversedButtons, {
              opacity: 0,
              y: 20,
              filter: "blur(10px)",
              stagger: 0.02,
              duration: 0.2,
              ease: "easeInFast"
          }, "+=0.05")
          
          // 3. Reset Menu Icon
          .to(buttonIconRef.current, { rotation: 0, duration: 0.3, ease: "easeInFast" }, "<")
          .to(buttonTextRef.current, { yPercent: 0, duration: 0.3, ease: "easeInFast" }, "<")
          
          // 4. Collapse Dropdown
          .to(dropdown, {
              scaleY: 0,
              maxHeight: 0,
              duration: 0.3,
              ease: "easeInFast"
          }, "+=0.1")
          
          // 5. Restore the main app content size
          .to(allContent, {
              scale: 1,
              borderRadius: "0px",
              duration: 0.4,
              ease: "easeInFast"
          }, "-=0.2");
    }
  }, [isOpen]);

  return (
    <>
        <style>
        {`
          .nav-noise-bg {
             transition: background-color 0.4s ease;
          }
          .nav-noise-bg::before {
             content: ""; position: fixed; top: -50%; left: -50%; width: 200%; height: 200%;
             background: transparent url("http://assets.iceable.com/img/noise-transparent.png") repeat 0 0;
             animation: noise-animation 0.3s steps(5) infinite; opacity: 0.3; pointer-events: none; z-index: -1;
          }
          @keyframes noise-animation {
             0% { transform: translate(0, 0); }
             10% { transform: translate(-2%, -3%); }
             20% { transform: translate(-4%, 2%); }
             30% { transform: translate(2%, -4%); }
             40% { transform: translate(-2%, 5%); }
             50% { transform: translate(-4%, 2%); }
             60% { transform: translate(3%, 0); }
             70% { transform: translate(0, 3%); }
             80% { transform: translate(-3%, 0); }
             90% { transform: translate(2%, 2%); }
             100% { transform: translate(1%, 0); }
          }
          /* Custom underline hover effect matching K-Pop Universe */
          .dropdown__button {
             position: relative; display: inline-block; width: fit-content;
             transition: color 0.3s ease;
          }
          .dropdown__button::after {
             content: ""; position: absolute; width: 0; height: 6px; bottom: 2px; left: 0;
             background-color: #ec4899; /* Tailwind pink-500 */
             transition: width 0.4s cubic-bezier(0.25, 0.1, 0.25, 1);
             border-radius: 4px;
             z-index: -1;
             opacity: 0.4;
          }
          .dropdown__button:hover::after { width: 100%; }
          .dropdown__button:hover { color: #ec4899; }
        `}
        </style>
        
        {/* Invisible overlay to catch outside clicks */}
        <div 
            onClick={onClose} 
            className={`fixed inset-0 z-[190] ${isOpen ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none'}`} 
        />

        {/* The Centered Dropdown Container - Now using K-Pop Universe styling */}
        <div 
            ref={dropdownRef} 
            className="fixed top-[100px] left-1/2 -translate-x-1/2 w-[92vw] max-w-5xl bg-white rounded-[2.5rem] shadow-2xl shadow-blue-900/20 z-[200] overflow-hidden flex flex-col md:flex-row pointer-events-auto border border-gray-100"
            style={{ visibility: 'hidden' }}
        >
            {/* Left Side: Massive Typography Links */}
            <div className="flex flex-col p-10 md:p-14 gap-6 w-full md:w-[55%] justify-center">
                <Link to="/" onClick={onClose} className="dropdown__button font-display text-4xl md:text-5xl font-black uppercase tracking-tighter text-text-dark">HOME</Link>
                <Link to="/about" onClick={onClose} className="dropdown__button font-display text-4xl md:text-5xl font-black uppercase tracking-tighter text-text-dark">BOX OFFICE</Link>
                <Link to="/contact" onClick={onClose} className="dropdown__button font-display text-4xl md:text-5xl font-black uppercase tracking-tighter text-text-dark">SUPPORT</Link>
                
                {isAuthenticated && (
                    <Link to="/profile" onClick={onClose} className="dropdown__button font-display text-4xl md:text-5xl font-black uppercase tracking-tighter text-text-dark mt-4 pt-4 border-t border-gray-100 w-full">DASHBOARD</Link>
                )}

                <button onClick={isAuthenticated ? handleLogout : handleLogin} className="dropdown__button font-display text-4xl md:text-5xl font-black uppercase tracking-tighter text-text-dark text-left w-full">
                    {isAuthenticated ? 'LOGOUT' : 'LOGIN'}
                </button>
            </div>

            {/* Right Side: Image matching the brand's roundness */}
            <div ref={imageRef} className="hidden md:block md:w-[45%] p-6">
                <div className="w-full h-full rounded-[2rem] overflow-hidden relative shadow-inner">
                    <img 
                        src="/kpop.png" 
                        alt="Concert Crowd" 
                        className="absolute inset-3 w-full h-full object-cover"
                    />
                    {/* Pink/Blue gradient overlay to tie into the brand */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/20 to-blue-500/20 mix-blend-overlay" />
                </div>
            </div>
        </div>
    </>
  );
};