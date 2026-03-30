import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Loader2, MessageSquare, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { client } from '../lib/sanity'; 
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export const ContactPage: React.FC = () => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false); 
    const [contactInfo, setContactInfo] = useState({ email: '', phone: '', address: '' });

    useEffect(() => {
        if (isAuthenticated && user) {
            setFormData(prev => ({
                ...prev,
                name: user.fullName || '',
                email: user.email || ''
            }));
        }
    }, [isAuthenticated, user]);

    useEffect(() => {
        const fetchContactData = async () => {
            try {
                const data = await client.fetch(`*[_type == "contactInfo"][0]`);
                if (data) {
                    setContactInfo({ email: data.email || '', phone: data.phone || '', address: data.address || '' });
                }
            } catch (error) {
                console.error("Failed to fetch contact info:", error);
            }
        };
        fetchContactData();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        const loadingToast = toast.loading("Encrypting message...");

        try {
            const ticketDoc = {
                _type: 'supportTicket',
                name: formData.name,
                email: formData.email,
                subject: formData.subject,
                message: formData.message,
                createdAt: new Date().toISOString(),
                status: 'new',
                ...(user && user._id ? { fanAccount: { _type: 'reference', _ref: user._id } } : {})
            };

            await client.create(ticketDoc);
            
            toast.success("Message Sent!", { id: loadingToast });
            setIsSuccess(true); 
            setFormData(prev => ({ ...prev, subject: '', message: '' }));
        } catch (error: any) {
            console.error("Contact form submission error:", error);
            toast.error("Submission failed. Check your connection.", { id: loadingToast });
        } finally {
            setIsSubmitting(false);
        }
    };

    const displayEmail = contactInfo.email || "kpopuniverse.events@gmail.com";
    const displayPhone = contactInfo.phone || "(+216) XX XXX XXX";
    const displayAddress = contactInfo.address || "Tunis, Tunisia";

    return (
        <div className="bg-[#F8F9FA] min-h-screen pt-24 pb-12 relative overflow-hidden text-text-dark">
            <SEOHead title="Contact Us | K-Pop Universe Support" />
            
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-100 rounded-full blur-[120px] opacity-40 -z-10 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-100 rounded-full blur-[120px] opacity-40 -z-10 -translate-x-1/4" />

            <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
                
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-500 text-[10px] font-black uppercase tracking-widest mb-4 shadow-sm">
                        <MessageSquare size={12} /> Support Inquiries
                    </div>
                    <h1 className="font-display text-5xl md:text-7xl font-black uppercase tracking-tight leading-[0.9]">
                        Get In <span className="text-pink-500">Touch</span>
                    </h1>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                    
                    {/* --- FORM / SUCCESS BOX --- */}
                    <motion.div 
                        initial={{opacity: 0, x:-20}} 
                        animate={{opacity: 1, x:0}} 
                        transition={{delay: 0.2}} 
                        className="lg:col-span-2 bg-white p-8 md:p-10 rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-white min-h-[550px] flex flex-col justify-center relative overflow-hidden"
                    >
                        <AnimatePresence mode="wait">
                            {!isSuccess ? (
                                <motion.form 
                                    key="contact-form"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
                                    transition={{ duration: 0.4, ease: "circOut" }}
                                    onSubmit={handleSubmit} 
                                    className="space-y-6 w-full"
                                >
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Your Name</label>
                                            <input type="text" name="name" value={formData.name} onChange={handleChange} required disabled={isAuthenticated} className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white rounded-2xl px-5 py-4 font-bold transition-all outline-none disabled:opacity-50" placeholder="Name" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                            <input type="email" name="email" value={formData.email} onChange={handleChange} required disabled={isAuthenticated} className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white rounded-2xl px-5 py-4 font-bold transition-all outline-none disabled:opacity-50" placeholder="Email" />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Subject</label>
                                        <input type="text" name="subject" value={formData.subject} onChange={handleChange} placeholder="What is this regarding?" required className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white rounded-2xl px-5 py-4 font-bold transition-all outline-none" />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Message</label>
                                        <textarea name="message" value={formData.message} onChange={handleChange} placeholder="Write your message here..." required rows={5} className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white rounded-2xl px-5 py-4 font-medium transition-all outline-none resize-none"></textarea>
                                    </div>
                                    
                                    <button 
                                        type="submit" 
                                        disabled={isSubmitting} 
                                        className="btn-primary w-full !py-6 text-lg flex items-center justify-center gap-3 relative overflow-hidden group shadow-xl shadow-pink-500/20 active:scale-[0.98] transition-all"
                                    >
                                        {isSubmitting ? (
                                            <Loader2 className="animate-spin" />
                                        ) : (
                                            <><Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> Send Message</>
                                        )}
                                        {isSubmitting && <motion.div animate={{ x: ['-100%', '100%'] }} transition={{ repeat: Infinity, duration: 1 }} className="absolute inset-0 bg-white/20 skew-x-12" />}
                                    </button>
                                </motion.form>
                            ) : (
                                /* --- SUCCESS ANIMATION UI --- */
                                <motion.div 
                                    key="success-content"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-center w-full"
                                >
                                    <motion.div 
                                        initial={{ scale: 0.5, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ type: "spring", damping: 12, stiffness: 200 }}
                                        className="w-24 h-24 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-green-500/40"
                                    >
                                        <motion.div
                                            initial={{ pathLength: 0 }}
                                            animate={{ pathLength: 1 }}
                                            transition={{ duration: 0.6, delay: 0.2 }}
                                        >
                                            <CheckCircle2 size={56} strokeWidth={2.5} />
                                        </motion.div>
                                    </motion.div>

                                    <motion.h2 
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.3 }}
                                        className="font-display text-4xl md:text-5xl font-black uppercase tracking-tight mb-4"
                                    >
                                        Message Sent!
                                    </motion.h2>

                                    <motion.p 
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.4 }}
                                        className="text-gray-500 text-lg font-medium mb-12 max-w-sm mx-auto leading-relaxed"
                                    >
                                        We have received your request. Our team will contact you shortly.
                                    </motion.p>
                                    
                                    <motion.div 
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                        className="flex flex-col sm:flex-row gap-4 justify-center px-4"
                                    >
                                        <button onClick={() => navigate('/profile')} className="btn-primary !px-10 flex items-center justify-center gap-2">
                                            Dashboard <ArrowRight size={18} />
                                        </button>
                                        <button onClick={() => setIsSuccess(false)} className="bg-gray-100 hover:bg-gray-200 text-text-dark px-10 py-4 rounded-2xl font-bold uppercase text-xs tracking-widest transition-all">
                                            Send Another
                                        </button>
                                    </motion.div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </motion.div>

                    {/* --- STATIC INFO SIDE --- */}
                    <motion.div initial={{opacity: 0, x:20}} animate={{opacity: 1, x:0}} transition={{delay: 0.4}} className="space-y-6">
                        <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-blue-900/5 border border-white">
                            <h3 className="font-display text-xl font-black uppercase tracking-tight mb-6">Contact Info</h3>
                            <div className="space-y-6">
                                <a href={`mailto:${displayEmail}`} className="flex items-center gap-4 group">
                                    <div className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-500 group-hover:bg-pink-500 group-hover:text-white transition-all">
                                        <Mail size={18} />
                                    </div>
                                    <span className="text-sm font-bold text-text-dark/70 group-hover:text-pink-500 transition-colors break-all">{displayEmail}</span>
                                </a>
                                <div className="flex items-center gap-4 group">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                                        <Phone size={18} />
                                    </div>
                                    <span className="text-sm font-bold text-text-dark/70">{displayPhone}</span>
                                </div>
                                <div className="flex items-start gap-4 group">
                                    <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-500 mt-1 shadow-sm">
                                        <MapPin size={18} />
                                    </div>
                                    <span className="text-sm font-bold text-text-dark/70 whitespace-pre-wrap leading-relaxed">{displayAddress}</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-text-dark p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-pink-500 rounded-full blur-[60px] opacity-20" />
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2 relative z-10">Fast Response</p>
                            <h4 className="text-lg font-bold mb-4 uppercase relative z-10">Instagram DM</h4>
                            <p className="text-sm text-white/60 mb-6 relative z-10">For urgent inquiries, our Instagram DMs are monitored 24/7 during event weeks.</p>
                            <a href="https://instagram.com/kpopuniverse.events" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-pink-400 font-bold hover:text-pink-300 transition-colors uppercase text-xs tracking-widest relative z-10">
                                Open Instagram <ArrowLeft className="rotate-180" size={14} />
                            </a>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};