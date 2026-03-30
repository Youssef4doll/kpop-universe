import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Ticket, MapPin, PlayCircle, X, Loader2, AlertCircle, ArrowRight, ShoppingBag, Star, Diamond } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { KpopBackground } from '../components/KpopBackground';
import { TicketCartItem } from '../components/Cart'; 
import { client } from '../lib/sanity';
import toast from 'react-hot-toast';

// --- TICKET MODAL (Interactive Cart Version) ---
const TicketModal = ({ 
    isOpen, 
    onClose, 
    addToCart, 
    ticketTiers, 
    eventData 
}: { 
    isOpen: boolean; 
    onClose: () => void; 
    addToCart: (payload: TicketCartItem) => void;
    ticketTiers: any[];
    eventData: any;
}) => {
    const [quantities, setQuantities] = useState<Record<string, number>>({});
    const totalAmount = ticketTiers.reduce((sum, tier) => sum + (tier.price * (quantities[tier._id] || 0)), 0);
    const totalTickets = Object.values(quantities).reduce((a, b) => a + b, 0);

    const updateQuantity = (id: string, delta: number) => {
        setQuantities(prev => {
            const current = prev[id] || 0;
            return { ...prev, [id]: Math.max(0, Math.min(10, current + delta)) };
        });
    };

    const handleAddToCart = () => {
        if (totalTickets === 0) {
            toast.error("Please select at least one ticket.");
            return;
        }
        ticketTiers.forEach(tier => {
            const qty = quantities[tier._id] || 0;
            if (qty > 0) {
                addToCart({
                    cartItemId: tier._id,
                    tierName: tier.name,
                    eventName: eventData?.title || 'Summer Fest 2026',
                    price: tier.price,
                    quantity: qty,
                    image: eventData?.posterUrl || 'https://i.imgur.com/ifWO6Ac.png' 
                });
            }
        });
        setQuantities({});
        onClose();
    };

    const renderIcon = (iconType: string) => {
        switch (iconType) {
            case 'star': return <Star size={16} className="text-yellow-500" />;
            case 'diamond': return <Diamond size={16} className="text-blue-400" />;
            default: return <Ticket size={16} className="text-pink-500" />;
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div 
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={onClose}
                >
                    <motion.div 
                        initial={{ scale: 0.9, y: 20, opacity: 0 }} 
                        animate={{ scale: 1, y: 0, opacity: 1 }} 
                        exit={{ scale: 0.9, y: 20, opacity: 0 }}
                        className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-gradient-to-r from-blue-50 to-pink-50 p-8 flex justify-between items-center border-b border-blue-100">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-pink-500 mb-1">Box Office</p>
                                <h3 className="font-display text-2xl font-bold uppercase text-text-dark">Select Tickets</h3>
                            </div>
                            <button onClick={onClose} className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors shadow-sm">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4 max-h-[50vh] overflow-y-auto">
                            {ticketTiers.map((tier) => {
                                const qty = quantities[tier._id] || 0;
                                return (
                                    <div key={tier._id} className={`flex items-center justify-between p-4 rounded-xl border-2 transition-colors ${qty > 0 ? 'border-pink-500 bg-pink-50/50' : 'border-gray-100 bg-white'}`}>
                                        <div className="flex-1 pr-4">
                                            <div className="flex items-center gap-2">
                                                {renderIcon(tier.iconType)}
                                                <h4 className="font-bold text-text-dark text-lg">{tier.name}</h4>
                                            </div>
                                            <p className="text-xs text-text-dark/60 mt-1">{tier.description}</p>
                                            <p className="font-semibold text-pink-500 mt-2">{tier.price.toFixed(2)} TND</p>
                                        </div>
                                        
                                        <div className="flex items-center bg-gray-100 rounded-lg p-1">
                                            <button onClick={() => updateQuantity(tier._id, -1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-600 hover:text-pink-500 disabled:opacity-50" disabled={qty === 0}>-</button>
                                            <span className="w-8 text-center font-bold text-sm">{qty}</span>
                                            <button onClick={() => updateQuantity(tier._id, 1)} className="w-8 h-8 flex items-center justify-center bg-white rounded-md shadow-sm text-gray-600 hover:text-pink-500 disabled:opacity-50" disabled={qty >= 10}>+</button>
                                        </div>
                                    </div>
                                )
                            })}
                            
                            {ticketTiers.length === 0 && (
                                <p className="text-center text-gray-500 py-4 font-medium uppercase tracking-widest text-xs">Loading available tiers...</p>
                            )}
                        </div>

                        <div className="p-6 bg-gray-50 border-t border-gray-100">
                            <div className="flex justify-between items-center mb-6">
                                <span className="text-gray-600 font-bold uppercase text-xs tracking-widest">Total ({totalTickets})</span>
                                <span className="font-display text-3xl font-black text-text-dark">{totalAmount.toFixed(2)} <span className="text-sm">TND</span></span>
                            </div>
                            <button 
                                onClick={handleAddToCart} 
                                disabled={totalTickets === 0}
                                className="btn-primary w-full !py-4 text-lg flex justify-center items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-pink-500/20"
                            >
                                <ShoppingBag size={20} />
                                <span>Add to Cart</span>
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

// --- UPCOMING EVENT (DYNAMIC DATA) ---
const UpcomingEvent = ({ addToCart }: { addToCart: (payload: TicketCartItem) => void }) => {
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [eventData, setEventData] = useState<any>(null);
    const [ticketTiers, setTicketTiers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchSanityData = async () => {
            try {
                // Fetch the event and check if it's marked as sold out
                const eventQuery = `*[_type == "event"][0]{
                    title, eyebrowText, statusText, eventDate, locationName, description, isSoldOut,
                    "posterUrl": posterImage.asset->url
                }`;
                const tierQuery = `*[_type == "ticketTier"] | order(sortOrder asc)`;

                const [eventRes, tierRes] = await Promise.all([
                    client.fetch(eventQuery),
                    client.fetch(tierQuery)
                ]);

                setEventData(eventRes);
                setTicketTiers(tierRes);
            } catch (error) {
                console.error("Error fetching event data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSanityData();
    }, []);

    if (isLoading) {
        return (
            <div className="py-20 flex flex-col items-center justify-center">
                <Loader2 className="w-10 h-10 text-pink-500 animate-spin mb-4" />
                <p className="text-text-dark/60 font-bold uppercase tracking-widest">Loading Event Stats...</p>
            </div>
        );
    }

    // Determine if sold out based on Sanity boolean, or fallback to checking the status text
    const isSoldOut = eventData?.isSoldOut === true || eventData?.statusText?.toLowerCase().includes('sold out');
    
    const formattedDate = eventData?.eventDate 
        ? new Date(eventData.eventDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) 
        : 'Tuesday, March 31, 2026 • 01:15 AM';

    return (
        <section className="py-20 bg-white/50 relative">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-16 items-center">
                <motion.div initial={{ opacity: 0, x: -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
                    
                    {/* DYNAMIC PILL */}
                    {isSoldOut ? (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> Final Status: Sold Out
                        </div>
                    ) : (
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-500 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" /> {eventData?.statusText || 'Tickets Available'}
                        </div>
                    )}
                    
                    {/* DYNAMIC TITLE */}
                    <h2 className="font-display text-5xl md:text-7xl font-black uppercase text-text-dark leading-[0.85] tracking-tight">
                        {eventData?.title || 'Summer Fest'}<br/>
                        {isSoldOut ? (
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">Full House</span>
                        ) : (
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-pink-500">2026</span>
                        )}
                    </h2>
                    
                    <div className="mt-10 space-y-4">
                        <div className="flex items-center gap-5 bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
                            <div className="w-12 h-12 bg-pink-50 rounded-2xl flex items-center justify-center text-pink-500">
                                <Calendar size={24}/>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Event Date</p>
                                <p className="text-base font-bold text-text-dark">{formattedDate}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-5 bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
                            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-500">
                                <MapPin size={24}/>
                            </div>
                            <div>
                                <p className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">Location</p>
                                <p className="text-base font-bold text-text-dark">{eventData?.locationName || 'Tunis, Tunisia'}</p>
                            </div>
                        </div>
                    </div>
                    
                    <p className="text-text-dark/60 mt-10 mb-10 leading-relaxed max-w-md font-medium text-lg italic">
                        "{eventData?.description || 'Join hundreds of fans for a night of incredible music, dance performances, and community. Secure your spot before they sell out!'}"
                    </p>
                    
                    {/* DYNAMIC CALL TO ACTION BUTTONS */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        {isSoldOut ? (
                            <>
                                <button disabled className="bg-neutral-100 text-neutral-400 px-10 py-5 rounded-[1.5rem] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-not-allowed border-2 border-dashed border-neutral-200">
                                    Registration Closed
                                </button>
                                <button onClick={() => navigate('/contact')} className="bg-text-dark text-white px-10 py-5 rounded-[1.5rem] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-black transition-all active:scale-95 shadow-xl shadow-blue-900/10">
                                    Join Waitlist <ArrowRight size={20} />
                                </button>
                            </>
                        ) : (
                            <button onClick={() => setIsModalOpen(true)} className="btn-primary group !text-lg !px-10 !py-5 shadow-xl shadow-pink-500/30 hover:scale-105 transition-transform flex items-center justify-center gap-3">
                                <span>Get Tickets Now</span>
                                <Ticket className="transition-transform group-hover:rotate-12" size={24} />
                            </button>
                        )}
                    </div>
                </motion.div>

                {/* DYNAMIC POSTER IMAGE */}
                <motion.div initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}>
                    <div className="relative group">
                        <div className={`absolute inset-0 rounded-[3rem] blur-[100px] opacity-10 group-hover:opacity-20 transition-opacity ${isSoldOut ? 'bg-pink-500' : 'bg-blue-500'}`} />
                        
                        <div className={`relative rounded-[3rem] overflow-hidden shadow-2xl border-[12px] border-white transition-all duration-1000 ${isSoldOut ? 'grayscale group-hover:grayscale-0' : ''}`}>
                            <img 
                                src={eventData?.posterUrl || "https://i.imgur.com/ifWO6Ac.png"} 
                                alt="Event Poster" 
                                className="w-full h-auto object-cover scale-110 group-hover:scale-100 transition-transform duration-1000" 
                            />
                            
                            {/* ONLY RENDER FULL HOUSE STAMP IF SOLD OUT */}
                            {isSoldOut && (
                                <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-8">
                                    <motion.div 
                                        initial={{ scale: 2, opacity: 0 }}
                                        whileInView={{ scale: 1, opacity: 1 }}
                                        transition={{ type: 'spring', damping: 15, delay: 0.5 }}
                                        className="border-[6px] border-white px-8 py-4 rounded-xl -rotate-12 flex flex-col items-center"
                                    >
                                        <span className="font-display text-5xl text-white font-black uppercase tracking-tighter">Full House</span>
                                        <div className="w-full h-1 bg-white mt-1 mb-1" />
                                        <span className="text-white text-xs font-black uppercase tracking-[0.4em]">Capacity Reached</span>
                                    </motion.div>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>

            <TicketModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                addToCart={addToCart}
                ticketTiers={ticketTiers}
                eventData={eventData}
            />
        </section>
    );
};

// --- VIDEO GALLERY ---
const PastEventsVideoGallery = () => {
    const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
    const videos = [
        { title: "Summer Splash 2024", thumbnail: "/4.jpeg", src: "/4.mp4" },
        { title: "Fan Fest", thumbnail: "/3.jpeg", src: "/3.mp4" },
        { title: "Winter Gala", thumbnail: "/1.jpeg", src: "/2.mp4" },
        { title: "Debut Celebration", thumbnail: "/2.jpeg", src: "/1.mp4" },
    ];

    return (
        <section className="py-24 relative">
             <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="font-display text-5xl font-black uppercase tracking-tight text-text-dark">The Archives</h2>
                    <p className="text-lg text-text-dark/40 max-w-2xl mx-auto mt-4 font-medium">Relive the moments that defined our universe.</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {videos.map((video, i) => (
                        <motion.div key={i} className="group relative rounded-[2rem] overflow-hidden shadow-xl cursor-pointer aspect-video border border-gray-100"
                                    onClick={() => setSelectedVideo(video.src)}
                                    whileHover={{ y: -10 }}
                                    transition={{ duration: 0.3 }}>
                            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center p-4">
                                <PlayCircle className="text-white w-12 h-12 mb-2 scale-50 group-hover:scale-100 transition-transform duration-500"/>
                                <span className="font-bold text-white text-[10px] uppercase tracking-widest">{video.title}</span>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <AnimatePresence>
                    {selectedVideo && (
                        <motion.div 
                            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setSelectedVideo(null)}
                        >
                            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="relative w-full max-w-5xl">
                                <button onClick={() => setSelectedVideo(null)} className="absolute -top-16 right-0 text-white/60 hover:text-white transition-colors bg-white/10 p-3 rounded-full"><X size={24}/></button>
                                <video src={selectedVideo} controls autoPlay className="w-full h-full rounded-[2.5rem] border border-white/10 shadow-2xl shadow-pink-500/10" />
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
             </div>
        </section>
    );
};

// --- MAIN PAGE ---
const AboutPage: React.FC<{ addToCart: (payload: TicketCartItem) => void }> = ({ addToCart }) => {
    return (
        <div className="relative min-h-screen bg-[#F8F9FA] text-text-dark overflow-x-hidden">
            <SEOHead title="Event Access | K-Pop Universe" />
            <KpopBackground />
            
            <div className="relative z-10 pt-24">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    className="text-center px-4 pt-20 pb-24"
                >
                    <div className="inline-flex items-center gap-3 px-6 py-2 bg-white rounded-full shadow-lg border border-gray-100 mb-10">
                        <Ticket size={20} className="text-blue-500 -rotate-12" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Tunis Hub • 2026</span>
                        <Ticket size={20} className="text-pink-500 rotate-12" />
                    </div>
                    <h1 className="font-display text-6xl md:text-9xl font-black uppercase tracking-tighter leading-[0.8] mb-8">
                       The Main <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-pink-500">Stage</span>
                    </h1>
                    <p className="text-lg text-text-dark/40 max-w-xl mx-auto leading-relaxed font-bold uppercase tracking-widest">
                        Check live event status and upcoming access availability.
                    </p>
                </motion.div>

                <UpcomingEvent addToCart={addToCart} />
                <PastEventsVideoGallery />
            </div>
        </div>
    );
};

export default AboutPage;