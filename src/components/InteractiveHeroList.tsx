import React, { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { X, ArrowRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './InteractiveHeroList.css'; 

gsap.registerPlugin(Flip);

const heroData = {
  DEFINE: {
    key: "DEFINE" as const,
    category: "Design Philosophy",
    imageSrc: "https://images.unsplash.com/photo-1594938384976-321045237469?q=80&w=1887&auto=format&fit=crop",
    description: "Bold, intentional silhouettes that define your presence. Our designs are a statement of structure and purpose, built to empower and endure.",
    features: ["Minimalist Aesthetics", "Architectural Cuts", "Timeless Appeal"],
    stats: { value: "100+", label: "Unique Designs" }
  },
  YOUR: {
    key: "YOUR" as const,
    category: "Material & Craft",
    imageSrc: "https://i.imgur.com/tkKzmzT.png",
    description: "Performance-driven fabrics and meticulous construction. Every piece is engineered for life in motion, offering comfort without compromise.",
    features: ["Premium Materials", "Expert Craftsmanship", "Sustainable Sourcing"],
    stats: { value: "99%", label: "Customer Satisfaction" }
  },
  FORM: {
    key: "FORM" as const,
    category: "Our Vision",
    imageSrc: "https://images.unsplash.com/photo-1521404113575-523192f74170?q=80&w=1887&auto=format&fit=crop",
    description: "Pioneering sustainable practices and timeless style. We create for tomorrow, crafting essentials that transcend trends and define the future of apparel.",
    features: ["Future-Forward", "Eco-Conscious", "Trend-Transcendent"],
    stats: { value: "50+", label: "Countries Shipped" }
  },
};

type HeroKey = keyof typeof heroData;

const FeatureList: React.FC<{ features: string[] }> = ({ features }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.6, stagger: 0.1 }}
    className="space-y-3"
  >
    {features.map((feature, index) => (
      <motion.div
        key={feature}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.7 + index * 0.1 }}
        className="flex items-center gap-3"
      >
        <div className="w-2 h-2 bg-red-500 rounded-full" />
        <span className="text-neutral-300 text-sm">{feature}</span>
      </motion.div>
    ))}
  </motion.div>
);

const StatCard: React.FC<{ stat: { value: string; label: string } }> = ({ stat }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay: 0.8, type: 'spring', stiffness: 300 }}
    className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-lg p-4 text-center"
  >
    <div className="text-2xl font-bold text-red-500 mb-1">{stat.value}</div>
    <div className="text-xs text-neutral-400 uppercase tracking-wider">{stat.label}</div>
  </motion.div>
);

const InteractiveHeroList: React.FC = () => {
    const componentRef = useRef<HTMLDivElement>(null);
    const overlayRef = useRef<HTMLDivElement>(null);
    const [activeKey, setActiveKey] = useState<HeroKey | null>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    const activeElementsRef = useRef<{ wordButton: HTMLElement; title: Element; imageContainer: Element; } | null>(null);

    useLayoutEffect(() => {
        const overlayEl = overlayRef.current;
        const mainEl = componentRef.current;
        if (!overlayEl || !mainEl) return;
        
        gsap.defaults({ ease: "power2.inOut", duration: 0.7 });
        const allWords = Array.from(mainEl.querySelectorAll('.hero-word-button')) as HTMLElement[];

        if (activeKey && !activeElementsRef.current && !isAnimating) {
            setIsAnimating(true);
            const wordButton = mainEl.querySelector(`[data-key="${activeKey}"]`) as HTMLElement;
            if (!wordButton) return;
            
            const data = heroData[activeKey];
            const title = wordButton.querySelector('.hero-title-span');
            const imageContainer = mainEl.querySelector(`[data-image-for="${activeKey}"] .hero-list-image-container`);

            if(!title || !imageContainer) return;
            
            activeElementsRef.current = { wordButton, title, imageContainer };
            
            const backButton = overlayEl.querySelector('.overlay-back-button');
            const titleTarget = overlayEl.querySelector('.overlay-title-target');
            const imageTarget = overlayEl.querySelector('.overlay-image-target');
            const categoryEl = overlayEl.querySelector('.overlay-category') as HTMLElement;
            const descriptionEl = overlayEl.querySelector('.overlay-description') as HTMLElement;
            const overlayContent = [categoryEl, descriptionEl];

            categoryEl.textContent = data.category;
            descriptionEl.textContent = data.description;
            
            const initialState = Flip.getState([title, imageContainer], { props: "fontSize, lineHeight" });
            
            gsap.set(overlayEl, { pointerEvents: 'auto' });
            titleTarget!.appendChild(title!);
            imageTarget!.appendChild(imageContainer!);
            
            Flip.from(initialState, { 
                absolute: true,
                onStart: () => {
                    gsap.to(allWords.filter(w => w !== wordButton), { opacity: 0.1 });
                },
                onComplete: () => setIsAnimating(false)
            });

            gsap.to(overlayEl, { opacity: 1 });
            gsap.fromTo([backButton, ...overlayContent], { opacity: 0, y: 10 }, {
                opacity: 1, y: 0, delay: 0.4, stagger: 0.1
            });
        } 
        else if (!activeKey && activeElementsRef.current && !isAnimating) {
            setIsAnimating(true);
            const { wordButton, title, imageContainer } = activeElementsRef.current;

            const backButton = overlayEl.querySelector('.overlay-back-button');
            const overlayContent = overlayEl.querySelectorAll('.overlay-content > *');

            const finalState = Flip.getState([title, imageContainer], { props: "fontSize, lineHeight" });
            
            wordButton.appendChild(title);
            mainEl.querySelector(`[data-image-for="${wordButton.dataset.key}"]`)!.appendChild(imageContainer);

            gsap.to([backButton, overlayContent], { opacity: 0, y: 10, stagger: -0.05, duration: 0.4 });
            gsap.to(overlayEl, { 
                opacity: 0,
                delay: 0.2,
                onComplete: () => {
                    gsap.set(overlayEl, { pointerEvents: 'none' });
                    activeElementsRef.current = null;
                    setIsAnimating(false);
                }
            });

            Flip.from(finalState, { 
                absolute: true,
            });

            gsap.to(allWords, { opacity: 1, stagger: 0.05, delay: 0.3 });
        }
    }, [activeKey, isAnimating]);

    const handleWordClick = (key: HeroKey) => {
        if (!isAnimating) {
            setActiveKey(key);
        }
    };

    const handleClose = () => {
        if (!isAnimating) {
            setActiveKey(null);
        }
    };

    return (
        <section ref={componentRef} className="interactive-hero-section">
           

            <div className="hero-hidden-images">
              {Object.values(heroData).map(item => (
                  <div key={item.key} data-image-for={item.key}>
                      <div className="hero-list-image-container">
                          <img src={item.imageSrc} alt={item.description} className="hero-list-image"/>
                      </div>
                  </div>
              ))}
            </div>
            
            <div className="hero-main-stack">
                {Object.values(heroData).map(({ key }) => (
                  <button 
                    key={key} 
                    className="hero-word-button" 
                    data-key={key}
                    onClick={() => handleWordClick(key)}
                    disabled={isAnimating}
                  >
                      <span className={`hero-title-span ${key === 'YOUR' ? 'is-red' : ''}`}>{key}</span>
                  </button>
                ))}
            </div>

            <div ref={overlayRef} className="hero-overlay">
                <div className="overlay-header">
                    <button className="overlay-back-button" onClick={handleClose}>
                        <X size={24} />
                        <span>Close</span>
                    </button>
                </div>
                <div className="overlay-main-content">
                    <div className="overlay-image-target"></div>
                    <div className="overlay-text-content">
                        <div className="overlay-title-target"></div>
                        <div className="overlay-content">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="flex items-center gap-2 mb-4"
                            >
                                <Sparkles className="w-4 h-4 text-red-500" />
                                <p className="overlay-category"></p>
                            </motion.div>
                            <p className="overlay-description"></p>
                            
                            {activeKey && (
                                <div className="mt-8 space-y-6">
                                    <FeatureList features={heroData[activeKey].features} />
                                    <StatCard stat={heroData[activeKey].stats} />
                                    
                                    <motion.button
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 1 }}
                                        className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors group"
                                        onClick={() => window.location.href = '/collection'}
                                    >
                                        Explore Collection
                                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                    </motion.button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

        </section>
    );
};

export default InteractiveHeroList;