import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { motion } from 'framer-motion';
import { Ticket, ArrowRight, Download, Copy, Mail, Calendar, MapPin, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import { TicketCartItem } from '../components/Cart';
import { SEOHead } from '../components/SEOHead';

gsap.registerPlugin(SplitText, CustomEase);

// --- 1. Prop Interfaces ---
interface AnimatedCheckmarkProps {
  circleRef: React.RefObject<SVGCircleElement>;
  checkRef: React.RefObject<SVGPathElement>;
  glowRef: React.RefObject<HTMLDivElement>;
}

interface ActionButtonsProps {
  orderNumber?: string;
  onDownloadReceipt: () => void;
}

interface OrderReceiptProps {
    cart: TicketCartItem[];
    total: number;
    orderNumber: string;
}

// --- 2. Sub-Components ---

const AnimatedCheckmarkSVG: React.FC<AnimatedCheckmarkProps> = ({ circleRef, checkRef, glowRef }) => (
  <div className="relative mb-8">
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="w-40 h-40 bg-gradient-to-tr from-pink-500 to-blue-500 rounded-full blur-[40px] opacity-0" ref={glowRef as any} />
    </div>
    <svg className="w-28 h-28 mx-auto text-text-dark relative z-10" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle ref={circleRef} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1" />
      <path ref={checkRef} d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

// --- UPGRADED: Premium PDF Receipt Design ---
const OrderReceipt: React.FC<OrderReceiptProps> = ({ cart, total, orderNumber }) => (
    <div className="bg-white border-[8px] border-white shadow-2xl rounded-[2.5rem] overflow-hidden flex flex-col" style={{ width: '600px', margin: '20px' }}>
        {/* Dark Header */}
        <div className="bg-[#111] text-white p-10 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-pink-500 rounded-full blur-[60px] opacity-40" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500 rounded-full blur-[60px] opacity-40" />
            
            <div className="relative z-10 flex justify-between items-start">
                <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-pink-400 mb-2">Official Entry Pass</p>
                    <h2 className="font-display text-4xl font-black uppercase tracking-tight leading-none">Summer Fest '26</h2>
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50 mb-1">Order No.</p>
                    <p className="font-mono text-2xl font-bold">{orderNumber}</p>
                </div>
            </div>
        </div>

        {/* Event Info */}
        <div className="bg-gray-50 p-6 flex justify-between items-center border-b border-gray-200">
            <div className="flex items-center gap-3">
                <Calendar size={18} className="text-blue-500" />
                <span className="font-bold text-sm text-[#111]">Mar 31, 2026 • 01:15 AM</span>
            </div>
            <div className="flex items-center gap-3">
                <MapPin size={18} className="text-pink-500" />
                <span className="font-bold text-sm text-[#111]">Tunis, Tunisia</span>
            </div>
        </div>

        {/* Ticket Details */}
        <div className="p-10 flex-grow bg-white">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-6">Pass Breakdown</p>
            <ul className="space-y-6">
                {cart.map((item, index) => (
                    <li key={index} className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <span className="w-10 h-10 bg-pink-50 text-pink-500 font-black rounded-xl flex items-center justify-center">{item.quantity}x</span>
                            <span className="font-bold text-xl uppercase text-[#111]">{item.tierName}</span>
                        </div>
                        <span className="font-mono font-bold text-gray-500 text-lg">{(item.price * item.quantity).toFixed(2)} TND</span>
                    </li>
                ))}
            </ul>
        </div>

        {/* Footer & Totals */}
        <div className="p-10 bg-white border-t-2 border-dashed border-gray-200 flex justify-between items-end">
            <div className="flex items-center gap-4">
                <div className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center p-2">
                    <QrCode className="w-full h-full text-[#111] opacity-80" strokeWidth={1} />
                </div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest max-w-[150px]">
                    Present this QR code at the VIP entrance.
                </p>
            </div>
            <div className="text-right">
                <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Total Authorized</span>
                <span className="font-display text-4xl font-black text-[#111] tracking-tighter">
                    {total.toFixed(2)} <span className="text-lg text-pink-500">TND</span>
                </span>
            </div>
        </div>
    </div>
);

const ActionButtons: React.FC<ActionButtonsProps> = ({ orderNumber, onDownloadReceipt }) => {
  const handleCopyOrderNumber = () => {
    if (orderNumber) {
      navigator.clipboard.writeText(orderNumber);
      toast.success('Reservation ID copied to clipboard!', { icon: '📋' });
    }
  };
  
  return (
    <div className="flex flex-col sm:flex-row gap-4 mt-10">
      <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.5 }}
        onClick={handleCopyOrderNumber} className="flex-1 flex items-center justify-center gap-2 py-4 bg-white hover:bg-gray-50 text-gray-500 hover:text-text-dark rounded-2xl font-bold uppercase text-[10px] tracking-[0.2em] transition-all border-2 border-gray-100">
        <Copy size={16} /> Copy ID
      </motion.button>
      <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.7 }}
        onClick={onDownloadReceipt} className="flex-1 flex items-center justify-center gap-2 py-4 bg-text-dark hover:bg-black text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all shadow-xl shadow-blue-900/10">
        <Download size={16} /> Download E-Ticket
      </motion.button>
    </div>
  );
};

const OrderConfirmationPage: React.FC = () => {
  const location = useLocation();
  const { orderNumber, receiptData } = location.state || {};
  const receiptRef = useRef<HTMLDivElement>(null);
  
  // Animation refs
  const mainRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<SVGCircleElement>(null);
  const checkRef = useRef<SVGPathElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const orderNumberRef = useRef<HTMLDivElement>(null);
  const pRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  useGSAP(() => {
    // Ultra-smooth Osmo-style ease for the pop
    CustomEase.create("confirmationEase", "0.25, 1, 0.5, 1");
    const splitH1 = new SplitText(h1Ref.current, { type: "words,chars", charsClass: "char-style" });
    const chars = splitH1.chars;
    const brandColors = ["#FF85C1", "#60A5FA", "#93C5FD", "#F472B6"];
    const circlePathLength = circleRef.current?.getTotalLength() ?? 0;
    const checkPathLength = checkRef.current?.getTotalLength() ?? 0;
    
    gsap.set(mainRef.current, { autoAlpha: 1 });
    gsap.set(".reveal-container", { autoAlpha: 0, scale: 0.95, y: 40 });
    gsap.set(chars, { yPercent: 100, autoAlpha: 0 });
    gsap.set([pRef.current, ctaRef.current, orderNumberRef.current, actionsRef.current], { y: 20, autoAlpha: 0 });
    gsap.set(circleRef.current, { strokeDasharray: circlePathLength, strokeDashoffset: circlePathLength });
    gsap.set(checkRef.current, { strokeDasharray: checkPathLength, strokeDashoffset: checkPathLength });
    gsap.set(particlesRef.current, { autoAlpha: 0, scale: 0 });

    const tl = gsap.timeline({ defaults: { ease: 'confirmationEase' } });
    tl.to(".reveal-container", { autoAlpha: 1, scale: 1, y: 0, duration: 1.2, ease: "expo.out" })
      .to(glowRef.current, { autoAlpha: 0.8, scale: 1.2, duration: 1, ease: "power2.out" }, "-=0.8")
      .to(circleRef.current, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" }, "-=0.6")
      .to(checkRef.current, { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, "-=0.2")
      .to(particlesRef.current, { 
          duration: 2.5, 
          x: () => gsap.utils.random(-300, 300), 
          y: () => gsap.utils.random(-300, 300), 
          rotation: () => gsap.utils.random(-720, 720), 
          scale: () => gsap.utils.random(0.3, 1.5), 
          backgroundColor: () => gsap.utils.random(brandColors), 
          autoAlpha: 1, 
          stagger: { each: 0.015, from: 'center' }, 
          ease: "expo.out",
          onComplete() { gsap.to(this.targets(), { autoAlpha: 0, y: "+=50", duration: 1.5 }); } 
      }, "-=0.4")
      .to(chars, { yPercent: 0, autoAlpha: 1, stagger: 0.03, duration: 1, ease: 'expo.out' }, "-=2")
      .to(orderNumberRef.current, { autoAlpha: 1, y: 0, duration: 1 }, "-=1.8")
      .to(pRef.current, { autoAlpha: 1, y: 0, duration: 1 }, "-=1.6")
      .to(actionsRef.current, { autoAlpha: 1, y: 0, duration: 1 }, "-=1.4")
      .to(ctaRef.current, { autoAlpha: 1, y: 0, duration: 1 }, "-=1.2");
  }, { scope: mainRef });

  const handleDownloadReceipt = () => {
    const input = receiptRef.current;
    if (!input) { toast.error("Could not generate receipt."); return; }
    
    const downloadToast = toast.loading("Minting your E-Ticket...", { icon: '🖨️' });
    
    // Briefly make the element visible to html2canvas, then hide it again
    input.style.left = '0';
    input.style.top = '0';
    input.style.zIndex = '-9999';

    html2canvas(input, { scale: 3, backgroundColor: null })
      .then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const ratio = canvasWidth / canvasHeight;
        
        let newCanvasWidth = pdfWidth - 80; // Add margins
        let newCanvasHeight = newCanvasWidth / ratio;
        
        if(newCanvasHeight > pdfHeight - 80) {
            newCanvasHeight = pdfHeight - 80;
            newCanvasWidth = newCanvasHeight * ratio;
        }
        
        const x = (pdfWidth - newCanvasWidth) / 2;
        const y = 40;
        
        pdf.addImage(imgData, 'PNG', x, y, newCanvasWidth, newCanvasHeight);
        pdf.save(`KPU_Ticket_${orderNumber}.pdf`);
        
        toast.success("E-Ticket secured!", { id: downloadToast, icon: '🎫' });
      })
      .catch(() => { 
          toast.error("Network error during minting.", { id: downloadToast }); 
      })
      .finally(() => {
          // Send it back off-screen
          input.style.left = '-9999px';
      });
  };

  if (!receiptData) {
    return (
        <div className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center">
            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No active transaction found.</p>
            <Link to="/about" className="mt-4 text-pink-500 hover:underline text-sm font-bold">Return to Box Office</Link>
        </div>
    );
  }
  
  const numParticles = 80;

  return (
    <>
      <SEOHead title="Payment Successful | K-Pop Universe" />
      
      <div ref={mainRef} className="min-h-screen bg-[#F8F9FA] text-text-dark flex items-center justify-center p-4 relative overflow-hidden invisible pt-24 pb-12">
          
          {/* Aesthetic Orbs */}
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-pink-100 rounded-full blur-[150px] opacity-40 -z-10 translate-x-1/3 -translate-y-1/4" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-100 rounded-full blur-[120px] opacity-40 -z-10 -translate-x-1/2 translate-y-1/3" />
          
          <div className="reveal-container max-w-2xl w-full text-center bg-white border border-gray-100 p-8 md:p-14 rounded-[3rem] shadow-2xl shadow-blue-900/5 relative">
            <div className="absolute inset-0 overflow-hidden rounded-[3rem] flex items-center justify-center pointer-events-none">
              {Array.from({ length: numParticles }).map((_, i) => ( <div key={i} ref={el => particlesRef.current[i] = el} className="absolute w-2 h-2 rounded-full"/> ))}
            </div>

            <div className="relative z-10">
              <AnimatedCheckmarkSVG circleRef={circleRef} checkRef={checkRef} glowRef={glowRef} />
              
              <div className="overflow-hidden mb-6">
                <h1 ref={h1Ref} className="font-display text-4xl md:text-6xl font-black uppercase tracking-tight text-text-dark">Access Granted</h1>
              </div>

              {orderNumber && (
                <div ref={orderNumberRef} className="mb-8 flex justify-center">
                    <div className="inline-flex items-center gap-3 px-6 py-2 bg-gray-50 border border-gray-100 rounded-full">
                        <Ticket size={18} className="text-gray-400 -rotate-12" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Order ID:</span>
                        <span className="font-bold text-text-dark tracking-widest text-base font-mono">{orderNumber}</span>
                    </div>
                </div>
              )}
              
              <div ref={pRef} className="bg-pink-50/50 border border-pink-100/50 p-6 rounded-3xl max-w-lg mx-auto">
                <p className="text-text-dark/70 font-medium leading-relaxed text-sm">
                    Your spot is secured. The official E-Tickets have been added to your dashboard and emailed to your address. Please have the QR codes ready at the venue entrance.
                </p>
              </div>
              
              <div ref={actionsRef}>
                <ActionButtons orderNumber={orderNumber} onDownloadReceipt={handleDownloadReceipt} />
              </div>
              
              <div ref={ctaRef} className="mt-12 pt-8 border-t border-gray-100">
                <Link to="/profile" className="inline-flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-pink-500 hover:text-pink-600 transition-colors group">
                  View My Dashboard <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
      </div>
      
      {/* Hidden Div used for PDF generation - Needs to be rendered outside the hidden area briefly to capture */}
      <div style={{ position: 'fixed', left: '-9999px', top: '-9999px' }}>
          <div ref={receiptRef}>
            <OrderReceipt 
                orderNumber={orderNumber}
                cart={receiptData.cart}
                total={receiptData.total}
            />
          </div>
      </div>
    </>
  );
};

export default OrderConfirmationPage;