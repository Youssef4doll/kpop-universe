import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Ticket, Loader2, Mail, CreditCard, User, ArrowLeft, Phone, MapPin, Home } from "lucide-react";
import toast from "react-hot-toast";

// --- GSAP ---
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

import { client } from "../lib/sanity";
import { TicketCartItem } from "../components/Cart";
import { useAuth } from "../context/AuthContext";

// --- Types ---
type PaymentMethod = 'online' | 'door';

// --- Ultra-Modern Input Field ---
const InputField = ({ id, label, icon: Icon, ...props }: any) => (
    <div className="relative group w-full">
        <input 
            id={id} 
            className="w-full bg-white/70 backdrop-blur-sm border-2 border-transparent outline-none focus:bg-white focus:border-pink-300 rounded-xl px-5 pt-7 pb-3 text-text-dark font-medium transition-all shadow-[0_2px_10px_rgba(0,0,0,0.02)] focus:shadow-[0_10px_25px_rgba(236,72,153,0.1)] peer disabled:opacity-50 disabled:bg-gray-100" 
            placeholder=" " 
            {...props} 
        />
        <label 
            htmlFor={id} 
            className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 font-medium transition-all duration-200 pointer-events-none 
                        peer-focus:top-3 peer-focus:text-xs peer-focus:text-pink-500 
                        peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-xs
                        peer-disabled:opacity-50"
        >
            {label}
        </label>
        {Icon && <Icon className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300 peer-focus:text-pink-400 transition-colors" size={20} />}
    </div>
);

// --- Payment Method Card Component ---
const PaymentMethodCard = ({ id, currentSelection, onSelect, title, subtitle, icon: Icon, badges }: any) => {
    const isSelected = currentSelection === id;
    
    return (
        <div 
            onClick={() => onSelect(id)}
            className={`relative overflow-hidden bg-white rounded-2xl border-2 cursor-pointer transition-all duration-300 p-5
                ${isSelected ? 'border-pink-400 shadow-lg shadow-pink-500/10 scale-[1.02] bg-pink-50/20' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`
            }
        >
            <div className={`absolute top-4 right-5 w-5 h-5 rounded-full border-2 transition-colors ${isSelected ? 'border-pink-500 bg-pink-500' : 'border-gray-300'}`}>
                {isSelected && <div className="absolute inset-0 m-auto w-2 h-2 bg-white rounded-full"></div>}
            </div>
            <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full flex justify-center items-center transition-colors ${isSelected ? 'bg-pink-100 text-pink-500' : 'bg-gray-100 text-gray-500'}`}>
                    <Icon size={24} />
                </div>
                <div>
                    <p className={`font-black text-lg uppercase tracking-tight transition-colors ${isSelected ? 'text-text-dark' : 'text-gray-600'}`}>{title}</p>
                    <p className={`font-medium text-xs mt-1 transition-colors ${isSelected ? 'text-pink-600' : 'text-gray-400'}`}>{subtitle}</p>
                </div>
            </div>
            
            {badges && (
                 <div className="flex gap-2 mt-4 ml-16 opacity-70 grayscale contrast-200">
                    <div className="h-6 w-10 bg-gray-200 rounded text-[8px] font-bold flex items-center justify-center border border-gray-300">CIB</div>
                    <div className="h-6 w-12 bg-gray-200 rounded text-[8px] font-bold flex items-center justify-center border border-gray-300">e-Dinar</div>
                    <div className="h-6 w-10 bg-gray-200 rounded text-[8px] font-bold flex items-center justify-center border border-gray-300">Visa</div>
                </div>
            )}
        </div>
    );
};

// --- Order Summary Component ---
const OrderSummaryStub: React.FC<{cart: TicketCartItem[]; total: number; orderNumber: string;}> = ({ cart, total, orderNumber }) => (
    <div className="relative bg-white rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.08)] filter drop-shadow-xl w-full mx-auto flex flex-col overflow-hidden">
        <div className="absolute top-[180px] -left-4 w-8 h-8 bg-[#F8F9FA] rounded-full border-r border-gray-100 z-10" />
        <div className="absolute top-[180px] -right-4 w-8 h-8 bg-[#F8F9FA] rounded-full border-l border-gray-100 z-10" />

        <div className="h-[180px] p-8 flex flex-col justify-between bg-text-dark relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500 rounded-full blur-[60px] opacity-40 mix-blend-screen pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500 rounded-full blur-[60px] opacity-40 mix-blend-screen pointer-events-none" />
            <div className="relative z-10 flex justify-between items-start text-white">
                <div>
                    <h2 className="font-display text-2xl font-black tracking-widest uppercase opacity-90 text-transparent bg-clip-text bg-gradient-to-r from-pink-300 to-purple-300">K-Pop Universe</h2>
                    <p className="text-[10px] font-mono tracking-widest uppercase mt-1 opacity-50">Reservation Form</p>
                </div>
                <Ticket size={28} className="text-white opacity-20 -rotate-12" strokeWidth={1} />
            </div>
            <div className="relative z-10">
                 <p className="text-[10px] font-bold text-white/50 tracking-widest uppercase">Transaction ID</p>
                 <p className="font-mono text-xl font-bold text-white mt-1">{orderNumber}</p>
            </div>
        </div>

        <div className="border-t-2 border-dashed border-gray-200 w-full relative z-0 mx-4 shrink-0" style={{ width: 'calc(100% - 32px)' }} />

        <div className="p-8 flex-grow bg-white flex flex-col gap-6">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100">
                <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">Description</span>
                <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">Amount</span>
            </div>
            <ul className="space-y-5">
                {cart.map((item, index) => (
                    <li key={index} className="flex justify-between items-start gap-4">
                        <div className="w-8 h-8 rounded bg-pink-50 text-pink-600 font-bold flex items-center justify-center shrink-0">{item.quantity}x</div>
                        <div className="flex-grow pt-0.5">
                            <p className="font-bold text-text-dark text-base leading-none">{item.tierName}</p>
                            <p className="text-xs font-medium text-gray-500 mt-1 uppercase tracking-wide">{item.eventName}</p>
                        </div>
                        <span className="text-right shrink-0 font-bold text-text-dark text-lg pt-0.5">{(item.price * item.quantity).toFixed(2)}</span>
                    </li>
                ))}
            </ul>
        </div>

        <div className="p-8 bg-gray-50 mt-auto border-t border-gray-100">
             <div className="flex justify-between items-end">
                 <div><p className="text-xs font-bold text-gray-400 tracking-widest uppercase">Total Payable</p></div>
                 <span className="font-display text-4xl font-black text-pink-500 tracking-tight">{total.toFixed(2)}<span className="text-lg text-pink-400 font-bold tracking-normal ml-1">TND</span></span>
             </div>
        </div>
    </div>
);


const CheckoutPage: React.FC<{ cart: TicketCartItem[]; setCart: React.Dispatch<React.SetStateAction<any[]>> }> = ({ cart, setCart }) => {
    const { isAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    const mainRef = useRef(null);
    const [isGuestCheckout, setIsGuestCheckout] = useState(!isAuthenticated);
    
    const [customerData, setCustomerData] = useState({ 
        name: user?.fullName || "", 
        email: user?.email || "", 
        phone: "",
        address: "" // Added address field
    });

    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('online');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const orderNumber = useMemo(() => `KPU-${String(Date.now()).slice(-6)}`, []);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    useEffect(() => { window.scrollTo(0, 0); }, []);

    useEffect(() => {
        if (!isGuestCheckout && user) {
            setCustomerData(prev => ({ ...prev, name: user.fullName, email: user.email }));
        }
    }, [isGuestCheckout, user]);

    useGSAP(() => {
        gsap.from(".gsap-reveal", { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: "power3.out" });
    }, { scope: mainRef });

    const processOrderTransaction = async () => {
        const finalCustomerName = isGuestCheckout ? customerData.name : user?.fullName;
        const finalCustomerEmail = isGuestCheckout ? customerData.email : user?.email;
        
        const orderDoc = {
            _type: 'ticketOrder', 
            orderNumber,
            customerName: finalCustomerName,
            customerEmail: finalCustomerEmail,
            customerPhone: customerData.phone,
            // Include address only if they selected the door payment method
            customerAddress: paymentMethod === 'door' ? customerData.address : null,
            paymentMethod: paymentMethod, 
            ...(user && !isGuestCheckout && { fanAccount: { _type: 'reference', _ref: user._id } }),
            items: cart.map(item => ({
                _key: Math.random().toString(36).substring(7),
                tierName: item.tierName, eventName: item.eventName, quantity: item.quantity, price: item.price
            })),
            totalAmount: total,
            status: paymentMethod === 'online' ? 'paid' : 'pending_door', 
            orderDate: new Date().toISOString()
        };
        await client.create(orderDoc);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        const loadingMsg = paymentMethod === 'online' ? "Redirecting to secure gateway..." : "Securing reservation...";
        const loadingToast = toast.loading(loadingMsg);
        
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));
            await processOrderTransaction();
            toast.success("Transaction Complete!", { id: loadingToast, icon: '🔒' });
            setCart([]);
            navigate("/order-confirmation", { state: { orderNumber, receiptData: { cart, subtotal: total, deliveryFee: 0, total } } });
        } catch (error) {
            console.error("Order error:", error);
            toast.error("Process failed. Please check your data.", { id: loadingToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (cart.length === 0) {
        return (
            <div className="min-h-[80vh] bg-background text-text-dark flex flex-col items-center justify-center text-center p-4 pt-20">
                <Ticket size={80} className="text-pink-300 mb-6 opacity-50" strokeWidth={1} />
                <h1 className="text-4xl font-black font-display uppercase tracking-tight">Your Cart is Empty</h1>
                <p className="text-lg text-text-dark/60 mt-4 max-w-sm">No passes selected. Return to the box office to secure your spot.</p>
                <Link to="/about" className="btn-primary mt-10 !px-8 shadow-xl shadow-pink-500/20"><ArrowLeft size={18} className="mr-2 inline" /> Return to Event</Link>
            </div>
        );
    }

    return (
        <div ref={mainRef} className="min-h-screen bg-[#F8F9FA] text-text-dark pt-32 pb-20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-100 rounded-full blur-[150px] opacity-40 pointer-events-none -z-10 translate-x-1/3 -translate-y-1/4" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-pink-100 rounded-full blur-[120px] opacity-40 pointer-events-none -z-10 -translate-x-1/2 translate-y-1/3" />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-12 gsap-reveal text-center lg:text-left border-b border-gray-200 pb-8">
                    <h1 className="font-display text-4xl md:text-5xl font-black tracking-tight uppercase leading-[0.9]">Secure Checkout</h1>
                    <p className="mt-4 text-gray-500 font-medium max-w-xl mx-auto lg:mx-0">Complete your details to receive your e-tickets via email.</p>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-[1.2fr,400px] xl:grid-cols-[1.5fr,420px] gap-12 lg:gap-16 items-start">
                    <form onSubmit={handleSubmit} className="space-y-12 gsap-reveal w-full max-w-xl lg:max-w-full mx-auto lg:mx-0">
                        
                        {/* 1. Checkout Type */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-text-dark text-white font-bold">1</span>
                                <h3 className="text-xl font-bold font-display uppercase tracking-wide">Account</h3>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                <button type="button" onClick={() => setIsGuestCheckout(true)} className={`p-5 text-left rounded-2xl border-2 transition-all ${isGuestCheckout ? 'border-pink-400 bg-pink-50/50 shadow-lg shadow-pink-500/10' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                                    <p className="font-black text-lg uppercase tracking-tight">Guest</p>
                                    <p className="text-xs mt-1 text-gray-500">Fast checkout</p>
                                </button>
                                <button type="button" onClick={() => setIsGuestCheckout(false)} disabled={!isAuthenticated} className={`p-5 text-left rounded-2xl border-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${!isGuestCheckout ? 'border-pink-400 bg-pink-50/50 shadow-lg shadow-pink-500/10' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                                    <div className="flex items-center gap-2">
                                        <User size={16} className={!isGuestCheckout ? 'text-pink-500' : 'text-gray-400'} />
                                        <p className="font-black text-lg uppercase tracking-tight">Member</p>
                                    </div>
                                    {isAuthenticated ? (<p className="text-xs mt-1 text-gray-500">Linked to <span className="font-bold text-pink-600">{user?.email}</span></p>) : (<p className="text-xs mt-1 text-gray-500">Login required</p>)}
                                </button>
                            </div>
                        </div>

                        {/* 2. Payment Gateway First */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-text-dark text-white font-bold">2</span>
                                <h3 className="text-xl font-bold font-display uppercase tracking-wide">Payment Method</h3>
                            </div>
                            <div className="space-y-4 pt-2">
                                <PaymentMethodCard 
                                    id="online" 
                                    currentSelection={paymentMethod} 
                                    onSelect={setPaymentMethod} 
                                    title="Pay Online" 
                                    subtitle="Instant Confirmation" 
                                    icon={CreditCard} 
                                    badges={true} 
                                />
                                <PaymentMethodCard 
                                    id="door" 
                                    currentSelection={paymentMethod} 
                                    onSelect={setPaymentMethod} 
                                    title="Pay via Courier" 
                                    subtitle="Cash to Courier upon delivery" 
                                    icon={MapPin} 
                                    badges={false} 
                                />
                            </div>
                        </div>

                        {/* 3. Attendee Identity & Delivery */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-text-dark text-white font-bold">3</span>
                                <h3 className="text-xl font-bold font-display uppercase tracking-wide">Details & Delivery</h3>
                            </div>
                            <AnimatePresence mode="wait">
                                <motion.div key={isGuestCheckout ? 'guest' : 'member'} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 pt-2 overflow-hidden">
                                    <InputField id="name" label="Full Name (for Ticket Name)" type="text" value={customerData.name} onChange={(e: any) => setCustomerData((p: any) => ({...p, name: e.target.value}))} required disabled={!isGuestCheckout && isAuthenticated} icon={User} />
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                                        <div className="sm:col-span-8">
                                            <InputField id="email" label="Email Address (Tickets will be sent here)" type="email" icon={Mail} value={customerData.email} onChange={(e: any) => setCustomerData((p: any) => ({...p, email: e.target.value}))} required disabled={!isGuestCheckout && isAuthenticated} />
                                        </div>
                                        <div className="sm:col-span-4">
                                            <InputField id="phone" label="Phone" type="tel" value={customerData.phone} onChange={(e: any) => setCustomerData((p: any) => ({...p, phone: e.target.value}))} required icon={Phone} />
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            {/* Delivery Address Field - Animates in only when "Pay at Door" is selected */}
                            <AnimatePresence>
                                {paymentMethod === 'door' && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0, y: -10 }}
                                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                                        exit={{ opacity: 0, height: 0, y: -10 }}
                                        transition={{ duration: 0.3, ease: 'easeOut' }}
                                        className="overflow-hidden pt-2"
                                    >
                                        <div className="p-5 bg-blue-50/50 border border-blue-100 rounded-2xl mb-4">
                                            <p className="text-sm font-medium text-blue-600">Please provide your full delivery address. A courier will bring physical tickets to collect cash payment.</p>
                                        </div>
                                        <InputField 
                                            id="address" 
                                            label="Full Delivery Address" 
                                            type="text" 
                                            value={customerData.address} 
                                            onChange={(e: any) => setCustomerData((p: any) => ({...p, address: e.target.value}))} 
                                            required={paymentMethod === 'door'} 
                                            icon={Home} 
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                        
                        <div className="pt-6">
                             <button type="submit" disabled={isSubmitting} className={`w-full !py-6 text-xl font-black tracking-wide rounded-2xl flex justify-center items-center gap-3 transition-all duration-500 disabled:cursor-not-allowed ${paymentMethod === 'online' ? 'bg-text-dark hover:bg-black text-white shadow-2xl shadow-blue-900/30 hover:shadow-blue-900/40 disabled:opacity-50' : 'bg-pink-500 hover:bg-pink-600 text-white shadow-2xl shadow-pink-500/30 hover:shadow-pink-500/40 disabled:opacity-50'}`}>
                                {isSubmitting ? (<Loader2 size={24} className="animate-spin" />) : (<>{paymentMethod === 'online' ? <Lock size={20} className="mb-0.5" /> : <MapPin size={20} className="mb-0.5" /> } {paymentMethod === 'online' ? `PAY ${total.toFixed(2)} TND` : `RESERVE TICKETS`}</>)}
                            </button>
                            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                                <Lock size={14} /> Secure Transaction
                            </div>
                        </div>
                    </form>

                    <div className="lg:sticky lg:top-32 w-full gsap-reveal h-fit">
                        <OrderSummaryStub cart={cart} total={total} orderNumber={orderNumber} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;