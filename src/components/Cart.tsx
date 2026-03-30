import React, { useCallback, useMemo, useRef, useLayoutEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, ArrowRight, ArrowLeft, Ticket, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { CustomEase } from 'gsap/CustomEase';

// --- TICKET INTERFACE ---
export interface TicketCartItem {
  cartItemId: string;   
  tierName: string;     
  eventName: string;    
  price: number;        
  quantity: number;     
  image?: string;       
}

gsap.registerPlugin(CustomEase, useGSAP);

// The "Osmo" secret sauce: A highly dramatic, buttery smooth ease curve
if (!CustomEase.get("osmoEase")) {
    CustomEase.create("osmoEase", "0.85, 0, 0.15, 1");
}

const listItemVariants = { 
    initial: { opacity: 0, scale: 0.95, y: 20 }, 
    animate: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 25, stiffness: 200 } }, 
    exit: { opacity: 0, scale: 0.95, x: 50, transition: { duration: 0.2, ease: 'easeIn' } }
};

interface CartProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  cart: TicketCartItem[]; 
  setCart: React.Dispatch<React.SetStateAction<any[]>>;
}

export function Cart({ isOpen, setIsOpen, cart, setCart }: CartProps) {
    const navigate = useNavigate();
    const containerRef = useRef<HTMLDivElement>(null);
    const tl = useRef<gsap.core.Timeline>();

    // GSAP Entrance/Exit Animations (Osmo Style)
    useGSAP(() => {
        tl.current = gsap.timeline({
            paused: true,
            onStart: () => { if(containerRef.current) containerRef.current.style.display = 'block'; },
            onReverseComplete: () => { if(containerRef.current) containerRef.current.style.display = 'none'; },
        })
        .fromTo('.cart-backdrop', 
            { autoAlpha: 0 }, 
            { autoAlpha: 1, duration: 0.6, ease: 'power2.inOut' }, 0)
        .fromTo('.cart-panel', 
            { xPercent: 100 }, 
            { xPercent: 0, duration: 0.8, ease: 'osmoEase' }, 0)
        .fromTo('.cart-content-item', 
            { autoAlpha: 0, y: 20 }, 
            { autoAlpha: 1, y: 0, stagger: 0.05, duration: 0.8, ease: 'expo.out' }, 0.3);
    }, { scope: containerRef });

    useLayoutEffect(() => {
        if (isOpen) tl.current?.play();
        else tl.current?.reverse();
    }, [isOpen]);
    
    // Updates ticket quantity
    const updateQuantity = useCallback((cartItemId: string, newQuantity: number) => {
      setCart(currentCart => {
        if (newQuantity < 1) {
          return currentCart.filter(item => item.cartItemId !== cartItemId);
        }
        return currentCart.map(item =>
          item.cartItemId === cartItemId ? { ...item, quantity: newQuantity } : item
        );
      });
    }, [setCart]);
    
    const handleCheckout = useCallback(() => { 
        setIsOpen(false); 
        navigate('/checkout'); 
    }, [setIsOpen, navigate]);

    // Calculate subtotal
    const subtotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0), [cart]);
    
    const goToEvent = () => { 
        setIsOpen(false); 
        navigate("/about");
    };

    return (
        <div ref={containerRef} className="fixed inset-0 z-[200]" aria-live="polite" style={{ display: 'none' }}>
            {/* Backdrop */}
            <div className="cart-backdrop absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setIsOpen(false)} role="button" />
            
            {/* Cart Drawer */}
            <aside className="cart-panel absolute right-0 top-0 h-full w-full max-w-md bg-[#F8F9FA] flex flex-col shadow-2xl sm:rounded-l-[2rem] overflow-hidden">
                
                {/* HEADER */}
                <header className="cart-content-item flex-shrink-0 flex items-center justify-between p-8 bg-white border-b border-gray-100 z-10">
                    <div className="flex items-center gap-3">
                        <ShoppingBag size={20} className="text-text-dark" />
                        <h2 id="cart-heading" className="font-display text-2xl font-black tracking-tight text-text-dark uppercase">Box Office</h2>
                        <span className="bg-pink-50 text-pink-500 text-[10px] font-black tracking-widest px-3 py-1 uppercase rounded-full border border-pink-100">
                            {cart.reduce((total, item) => total + item.quantity, 0)} Items
                        </span>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-text-dark transition-colors bg-gray-50 hover:bg-gray-100 rounded-full p-2" aria-label="Close cart">
                        <X size={20} />
                    </button>
                </header>

                {/* CONTENT AREA */}
                <div className="flex-grow p-6 overflow-y-auto relative scrollbar-hide">
                    {cart.length === 0 ? (
                        <div className="cart-content-item text-center h-full flex flex-col justify-center items-center pb-12 relative">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-pink-500 rounded-full blur-[80px] opacity-10" />
                            <motion.div initial={{ rotate: -10, y: -10 }} animate={{ rotate: 10, y: 0 }} transition={{ yoyo: Infinity, duration: 3, ease: 'easeInOut' }} className="relative z-10">
                                <Ticket size={64} className="text-gray-300 mb-6" strokeWidth={1}/>
                            </motion.div>
                            <h3 className="font-display text-3xl font-black uppercase text-text-dark tracking-tight relative z-10">Cart is Empty</h3>
                            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-gray-400 relative z-10">Secure your spot before they sell out.</p>
                            <button onClick={goToEvent} className="btn-primary mt-8 shadow-xl shadow-pink-500/20 relative z-10 !px-10">Browse Tickets</button>
                        </div>
                    ) : (
                        <motion.ul role="list" className="space-y-4">
                            <AnimatePresence mode="popLayout">
                                {cart.map((item) => (
                                    <motion.li 
                                        key={item.cartItemId} 
                                        variants={listItemVariants} 
                                        initial="initial" 
                                        animate="animate" 
                                        exit="exit" 
                                        layout 
                                        className="cart-content-item group flex rounded-2xl bg-white border border-gray-100 list-none shadow-sm hover:shadow-md transition-shadow overflow-hidden relative"
                                    >
                                        {/* Ticket Image Left Side */}
                                        <div className="w-24 flex-shrink-0 bg-gray-50 relative border-r-2 border-dashed border-gray-200">
                                            {item.image ? (
                                                <img src={item.image} alt={item.eventName} className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-pink-300 bg-pink-50">
                                                    <Ticket size={24} className="-rotate-45" />
                                                </div>
                                            )}
                                            {/* Top/Bottom cutouts for the ticket look */}
                                            <div className="absolute -right-2 -top-2 w-4 h-4 bg-[#F8F9FA] rounded-full border border-gray-100" />
                                            <div className="absolute -right-2 -bottom-2 w-4 h-4 bg-[#F8F9FA] rounded-full border border-gray-100" />
                                        </div>

                                        {/* Ticket Details Right Side */}
                                        <div className="flex flex-1 flex-col p-4 relative">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">{item.eventName}</p>
                                                    <h3 className="text-lg font-black text-text-dark uppercase leading-none tracking-tight">{item.tierName}</h3>
                                                </div>
                                                <button onClick={() => updateQuantity(item.cartItemId, 0)} className="text-gray-300 hover:text-red-500 transition-colors p-1" aria-label={`Remove ${item.tierName}`}>
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                            
                                            <div className="flex items-end justify-between mt-auto pt-4">
                                                <div className="flex items-center bg-[#F8F9FA] border border-gray-100 rounded-lg p-0.5">
                                                    <button onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center text-text-dark hover:bg-white rounded-md transition-colors font-medium">-</button>
                                                    <span className="w-6 text-center text-text-dark tabular-nums text-xs font-bold">{item.quantity}</span>
                                                    <button onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)} className="w-7 h-7 flex items-center justify-center text-text-dark hover:bg-white rounded-md transition-colors font-medium" disabled={item.quantity >= 10}>+</button>
                                                </div>
                                                <p className="font-black text-text-dark text-lg tracking-tight">{(item.price * item.quantity).toFixed(2)} <span className="text-[10px] text-gray-400">TND</span></p>
                                            </div>
                                        </div>
                                    </motion.li>
                                ))}
                            </AnimatePresence>
                        </motion.ul>
                    )}
                </div>

                {/* FOOTER */}
                {cart.length > 0 && (
                    <footer className="cart-content-item flex-shrink-0 p-8 bg-white border-t border-gray-100 z-10 relative">
                        <div className="flex justify-between items-end mb-6">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Total Authorized</p>
                            <p className="text-4xl font-display font-black tracking-tighter text-text-dark leading-none">
                                {subtotal.toFixed(2)} <span className="text-sm text-pink-500 tracking-widest">TND</span>
                            </p>
                        </div>
                        <div className="flex flex-col gap-3">
                            <button onClick={handleCheckout} className="btn-primary w-full group !py-5 shadow-xl shadow-pink-500/20 active:scale-[0.98]">
                                <span className="tracking-[0.2em] text-[10px]">Secure Checkout</span>
                                <ArrowRight size={18} className="ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                            </button>
                            <button onClick={goToEvent} className="w-full py-4 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 hover:text-text-dark transition-colors flex items-center justify-center gap-2">
                                <ArrowLeft size={14} /> Add More Passes
                            </button>
                        </div>
                    </footer>
                )}
            </aside>
        </div>
    );
}