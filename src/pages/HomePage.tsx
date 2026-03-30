import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useSpring, useMotionValue, AnimatePresence } from 'framer-motion';
import { MapPin, Instagram, Mail, Ticket as TicketIcon, Music, Users, Sparkles, PlayCircle, X, ArrowRight, Calendar } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { KpopBackground } from '../components/KpopBackground';
import '../styles/EventTicket.css';

// --- Reusable Section Wrapper ---
const Section: React.FC<{ children: React.ReactNode; className?: string; }> = ({ children, className }) => (
    <motion.section
        className={className}
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
        {children}
    </motion.section>
);

// --- NEW: Event Countdown Timer ---
const CountdownTimer = () => {
    // Set this to your actual event date!
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

    useEffect(() => {
        const targetDate = new Date("July 27, 2024 18:00:00").getTime(); // Update year as needed
        
        const interval = setInterval(() => {
            const now = new Date().getTime();
            const distance = targetDate - now;

            if (distance < 0) {
                clearInterval(interval);
                return;
            }

            setTimeLeft({
                days: Math.floor(distance / (1000 * 60 * 60 * 24)),
                hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((distance % (1000 * 60)) / 1000)
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex gap-4 mt-8 justify-center lg:justify-start">
            {Object.entries(timeLeft).map(([unit, value]) => (
                <div key={unit} className="flex flex-col items-center">
                    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-lg w-16 h-16 flex items-center justify-center shadow-lg shadow-pink-500/10">
                        <span className="text-2xl font-black font-mono text-white tracking-tighter">
                            {value.toString().padStart(2, '0')}
                        </span>
                    </div>
                    <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest mt-2">{unit}</span>
                </div>
            ))}
        </div>
    );
};

// --- NEW: Infinite Scrolling Marquee ---
const InfiniteMarquee = () => {
    return (
        <div className="relative w-full overflow-hidden bg-pink-500 py-3 flex whitespace-nowrap border-y-2 border-white/20 z-20 shadow-[0_0_30px_rgba(236,72,153,0.3)]">
            <motion.div 
                className="flex text-white font-display font-black text-2xl tracking-widest uppercase items-center gap-8"
                animate={{ x: [0, -1035] }}
                transition={{ repeat: Infinity, ease: "linear", duration: 15 }}
            >
                {/* Repeat the text enough times to fill the screen seamlessly */}
                {[...Array(8)].map((_, i) => (
                    <React.Fragment key={i}>
                        <span>K-Pop Universe Tunis</span>
                        <Sparkles size={20} className="text-pink-200" />
                        <span>Summer 2024</span>
                        <TicketIcon size={20} className="text-pink-200 -rotate-45" />
                    </React.Fragment>
                ))}
            </motion.div>
        </div>
    );
};

// --- The Ticket ---
const EventTicketCTA = () => {
    const navigate = useNavigate();
    const ticketRef = useRef<HTMLDivElement>(null);
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springConfig = { damping: 25, stiffness: 200 };
    const springX = useSpring(mouseX, springConfig);
    const springY = useSpring(mouseY, springConfig);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ticketRef.current) return;
        const { left, top, width, height } = ticketRef.current.getBoundingClientRect();
        const x = e.clientX - (left + width / 2);
        const y = e.clientY - (top + height / 2);
        mouseX.set(x * 0.1); 
        mouseY.set(y * 0.1);
    };

    return (
        <div 
            ref={ticketRef} 
            className="ticket-container cursor-pointer transform scale-75 sm:scale-90 lg:scale-100 origin-center group relative"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => { mouseX.set(0); mouseY.set(0); }}
            onClick={() => navigate('/about')}
        >
            {/* Ticket Glow Effect */}
            <div className="absolute inset-0 bg-pink-500 rounded-3xl blur-[60px] opacity-20 group-hover:opacity-60 transition-opacity duration-500" />
            
            <motion.div style={{ x: springX, y: springY }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative z-10">
                <div className="event-ticket-wrapper shadow-2xl">
                    <article className="ticket-main">
                        <div className="ticket-content">
                            <header className="ticket-header">
                                <span className="eyebrow text-pink-500">Summer Fest 2024</span>
                                <span className="serial flex items-center gap-1"><TicketIcon size={12}/> ENTER HUB</span>
                            </header>
                            <div className="ticket-body">
                                <h1 className="title">K-POP<br />UNIVERSE</h1>
                                <p className="subtitle">The Ultimate Fan Gathering</p>
                            </div>
                            <footer className="ticket-footer">
                                <div className="info-block"><span className="label">Date</span><span className="value">TBA</span></div>
                                <div className="info-block"><span className="label">Location</span><span className="value">TUNIS</span></div>
                            </footer>
                        </div>
                        <div className="perforation-line"></div>
                    </article>
                    <aside className="ticket-stub bg-pink-500 text-white">
                        <div className="foil-seal border-white"></div>
                        <div className="barcode opacity-50 border-white"></div>
                        <p className="stub-text font-black">GET TICKETS</p>
                    </aside>
                </div>
            </motion.div>
        </div>
    );
};

// --- Hype Reel Video Gallery ---
const HypeReel = () => {
    const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
    const videos = [
        { title: "Summer Splash", thumbnail: "/4.jpeg", src: "/4.mp4" },
        { title: "Fan Fest Recap", thumbnail: "/3.jpeg", src: "/3.mp4" },
        { title: "Winter Gala", thumbnail: "/1.jpeg", src: "/2.mp4" },
        { title: "Debut Celebration", thumbnail: "/2.jpeg", src: "/1.mp4" },
    ];

    return (
        <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {videos.map((video, i) => (
                    <motion.div 
                        key={i} 
                        className="group relative rounded-2xl overflow-hidden shadow-lg cursor-pointer aspect-[4/5] md:aspect-video"
                        onClick={() => setSelectedVideo(video.src)}
                        whileHover={{ scale: 1.02, y: -5 }}
                        transition={{ duration: 0.3 }}
                    >
                        <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-4 group-hover:translate-y-0">
                            <PlayCircle className="text-pink-400 w-16 h-16 mb-3 drop-shadow-[0_0_15px_rgba(236,72,153,0.8)]"/>
                            <span className="font-bold text-white text-lg tracking-wide">{video.title}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            <AnimatePresence>
                {selectedVideo && (
                    <motion.div 
                        className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        onClick={() => setSelectedVideo(null)}
                    >
                        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-5xl">
                            <button onClick={() => setSelectedVideo(null)} className="absolute -top-16 right-0 text-white/60 hover:text-pink-400 transition-colors bg-white/10 p-3 rounded-full backdrop-blur-md">
                                <X size={24}/>
                            </button>
                            <video src={selectedVideo} controls autoPlay className="w-full rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] aspect-video outline-none border border-white/10 bg-black" />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

// --- MAIN HOMEPAGE COMPONENT ---
const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-background text-text-dark relative overflow-hidden">
      <SEOHead title="K-Pop Universe | The Ultimate Fan Event" description="Join us for the most anticipated K-Pop event in Tunis. Music, community, and unforgettable memories await." />
      <KpopBackground />
      
      {/* --- 1. CINEMATIC HERO --- */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-text-dark z-0" /> {/* Fallback color */}
        <video src="/kk.mp4" autoPlay loop muted playsInline className="absolute top-1/2 left-1/2 w-full h-full min-w-full min-h-full object-cover transform -translate-x-1/2 -translate-y-1/2 z-0 opacity-70 mix-blend-screen" />
        
        {/* Gradients to blend video smoothly into the next section */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-background z-10"></div>
        
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-8 pt-24 pb-12">
            
            {/* Left: Text Announcement */}
            <motion.div 
                className="text-center lg:text-left flex-1"
                initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
            >
                <div className="inline-flex items-center gap-2 py-1.5 px-4 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold tracking-widest mb-6 uppercase shadow-lg shadow-white/5">
                    <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" /> Official Event
                </div>
                <h1 className="font-display text-6xl md:text-8xl lg:text-[7rem] font-extrabold uppercase text-white leading-[0.85]" style={{ textShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                    The Universe <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">Collides</span>
                </h1>
                <p className="mt-8 text-lg md:text-xl text-neutral-300 max-w-xl mx-auto lg:mx-0 font-medium">
                    Prepare for the biggest K-Pop gathering in North Africa. Experience the music, the energy, and the community like never before.
                </p>
                
                {/* Replaced static text with interactive countdown */}
                <CountdownTimer />
            </motion.div>

            {/* Right: Interactive Ticket CTA */}
            <motion.div 
                className="flex-1 flex justify-center lg:justify-end"
                initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.4 }}
            >
                <div className="flex flex-col items-center">
                    <EventTicketCTA />
                    <motion.div 
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }}
                        className="mt-8 text-white/50 text-sm tracking-widest flex items-center gap-2 font-bold uppercase"
                    >
                        <ArrowRight size={16} className="text-pink-400 animate-pulse"/> Click ticket to reserve
                    </motion.div>
                </div>
            </motion.div>
        </div>
      </section>

      {/* --- NEW: Infinite Marquee Banner --- */}
      <InfiniteMarquee />

      {/* --- 2. THE EXPERIENCE (FEATURES) --- */}
      <div className="relative z-10 bg-background">
          <Section className="py-24 max-w-7xl mx-auto px-6">
              <div className="text-center mb-16 flex flex-col items-center">
                  <span className="text-pink-500 font-bold tracking-widest uppercase text-sm mb-3">The Experience</span>
                  <h2 className="font-display text-4xl md:text-6xl font-black uppercase tracking-tight text-text-dark">What to Expect</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Upgraded Cards with better hover states */}
                  <div className="group bg-white rounded-3xl p-8 shadow-xl shadow-blue-900/5 hover:shadow-2xl hover:shadow-pink-500/10 transition-all duration-300 border border-transparent hover:border-pink-100 hover:-translate-y-2">
                      <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center mb-6 text-pink-500 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                          <Music strokeWidth={1.5} size={32} />
                      </div>
                      <h3 className="text-2xl font-black uppercase font-display mb-3 text-text-dark">Live DJ Sets</h3>
                      <p className="text-text-dark/60 font-medium leading-relaxed">Feel the bass. We're bringing top DJs to spin the biggest hits, plus special dance cover performances.</p>
                  </div>

                  <div className="group bg-white rounded-3xl p-8 shadow-xl shadow-blue-900/5 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 border border-transparent hover:border-blue-100 hover:-translate-y-2">
                      <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 text-blue-500 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300">
                          <Users strokeWidth={1.5} size={32} />
                      </div>
                      <h3 className="text-2xl font-black uppercase font-display mb-3 text-text-dark">Random Dance</h3>
                      <p className="text-text-dark/60 font-medium leading-relaxed">Step into the center circle. The ultimate Random Dance Play challenge awaits. Do you know the choreo?</p>
                  </div>

                  <div className="group bg-white rounded-3xl p-8 shadow-xl shadow-blue-900/5 hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-300 border border-transparent hover:border-purple-100 hover:-translate-y-2">
                      <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center mb-6 text-purple-500 group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                          <Sparkles strokeWidth={1.5} size={32} />
                      </div>
                      <h3 className="text-2xl font-black uppercase font-display mb-3 text-text-dark">Fan Market</h3>
                      <p className="text-text-dark/60 font-medium leading-relaxed">Shop exclusive fan-made merch, official albums, and grab free cup-sleeves at our vendor village.</p>
                  </div>
              </div>
          </Section>

          {/* --- 3. HYPE REEL (GALLERY) --- */}
          <Section className="py-24 bg-gradient-to-b from-white to-background border-t border-blue-100/50">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div>
                        <h2 className="font-display text-4xl md:text-6xl font-black uppercase tracking-tight text-text-dark">The Energy</h2>
                        <p className="mt-4 text-lg text-text-dark/60 font-medium">Look back at the moments that define our universe.</p>
                    </div>
                    <button onClick={() => navigate('/about')} className="btn-secondary whitespace-nowrap !py-4 group shadow-md shadow-pink-500/10 hover:shadow-pink-500/20">
                        View Details <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
                
                <HypeReel />
            </div>
          </Section>
          
          {/* --- 4. FOOTER / STAY UPDATED --- */}
          <footer className="pt-24 pb-12 text-center bg-white border-t border-gray-100">
            <div className="max-w-3xl mx-auto px-6">
                <div className="w-20 h-20 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner border border-pink-100">
                    <Calendar className="text-pink-500" size={32} strokeWidth={1.5} />
                </div>
                <h2 className="font-display text-4xl md:text-6xl font-black uppercase tracking-tight">Stay Updated</h2>
                <p className="mt-6 text-lg text-text-dark/60 font-medium max-w-xl mx-auto">
                    Venue details and official ticket drops are announced exclusively on our social channels. Turn your notifications on.
                </p>
                <div className="flex justify-center items-center gap-6 mt-10">
                    <motion.a whileHover={{ scale: 1.1, y: -5 }} href="https://www.instagram.com/kpopuniverse.events/?hl=en" target="_blank" rel="noopener noreferrer" className="p-4 bg-white shadow-xl shadow-pink-500/10 rounded-2xl border border-gray-100 text-pink-500 hover:bg-pink-50 hover:border-pink-200 transition-all">
                        <Instagram size={28} />
                    </motion.a>
                    <motion.a whileHover={{ scale: 1.1, y: -5 }} href="mailto:kpopuniverse.events@gmail.com" className="p-4 bg-white shadow-xl shadow-blue-500/10 rounded-2xl border border-gray-100 text-blue-500 hover:bg-blue-50 hover:border-blue-200 transition-all">
                        <Mail size={28} />
                    </motion.a>
                </div>
            </div>
             
             <div className="mt-32 pt-8 border-t border-gray-100 max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
                  <img src="/kpop.png" alt="K-Pop Universe Logo" className="h-10 w-auto grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-500" />
                  <p className="text-sm font-bold tracking-widest text-text-dark/40 uppercase">© {new Date().getFullYear()} K-POP UNIVERSE</p>
                  <p className="text-sm font-bold text-text-dark/40 uppercase tracking-widest">
                    Designed by <a target="_blank" rel="noopener noreferrer" href="https://www.instagram.com/youssef.jaou/" className="text-text-dark/60 hover:text-pink-500 transition-colors underline">Youssef</a>
                  </p>
             </div>
          </footer>
      </div>
    </div>
  );
};

export default HomePage;