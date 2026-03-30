import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ArrowRight, Loader2, Key, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { client } from '../lib/sanity';
import toast from 'react-hot-toast';
import { SEOHead } from '../components/SEOHead';

// A refined background element for the light theme
const LightAnimatedBackground = () => (
    <div className="absolute inset-0 overflow-hidden bg-background -z-10">
        <motion.div
            className="absolute top-[-20%] -left-[10%] w-[50vw] h-[50vw] rounded-full bg-pink-200/50 blur-[100px] pointer-events-none"
            animate={{ x: [0, 30, 0], y: [0, 40, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
            className="absolute bottom-[-10%] -right-[10%] w-[60vw] h-[60vw] rounded-full bg-blue-200/50 blur-[120px] pointer-events-none"
            animate={{ x: [0, -40, 0], y: [0, -30, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
    </div>
);

export const ForgotPasswordPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const cleanEmail = email.toLowerCase().trim();
            
            // 1. Check if the user exists in Sanity
            const query = `*[_type == "fanAccount" && email == $email][0]`;
            const existingUser = await client.fetch(query, { email: cleanEmail });

            // 2. SMART UX: Check if they are a Google user
            if (existingUser && (existingUser.authProvider === 'google' || existingUser.password === 'GOOGLE_OAUTH_USER')) {
                setError("This email uses Google Sign-In. You don't need a password!");
                setIsSubmitting(false);
                return;
            }

            // 3. Simulate sending a password reset email
            // (In a real app, you would hit your backend API here to trigger an email)
            await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulated network delay

            setIsSuccess(true);
            toast.success("Reset link sent!");

        } catch (err) {
            console.error("Reset password error:", err);
            setError("Something went wrong. Please try again later.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-[100dvh] relative flex items-center justify-center overflow-hidden font-sans text-text-dark px-4 sm:px-6 pt-20 sm:pt-24 pb-12">
            <SEOHead title="Reset Password | K-Pop Universe VIP" description="Reset your VIP access password." />
            <LightAnimatedBackground />

            <motion.div 
                initial={{ opacity: 0, y: 30, scale: 0.95 }} 
                animate={{ opacity: 1, y: 0, scale: 1 }} 
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[420px] relative z-10"
            >
                <div className="bg-white/80 backdrop-blur-xl p-8 sm:p-10 rounded-[2.5rem] border border-white shadow-2xl shadow-blue-900/10 overflow-hidden relative">
                    
                    <AnimatePresence mode="wait">
                        {!isSuccess ? (
                            <motion.div 
                                key="form"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="text-center mb-10">
                                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-blue-100 text-blue-500 transform -rotate-12 hover:rotate-0 transition-transform duration-500">
                                         <Key size={32} />
                                    </div>
                                    <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-text-dark">
                                        Forgot Password
                                    </h1>
                                    <p className="text-text-dark/60 font-medium mt-3 text-sm">
                                        Enter the email associated with your account and we'll send you a reset link.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-bold text-text-dark/40 tracking-[0.2em] uppercase ml-1 block">Email Address</label>
                                        <div className="relative group">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors" size={20} />
                                            <input 
                                                type="email" 
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full text-[16px] bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white text-text-dark rounded-2xl pl-12 pr-4 py-4 font-medium outline-none transition-all placeholder:text-gray-400" 
                                                placeholder="fan@universe.com" 
                                            />
                                        </div>
                                    </div>

                                    <AnimatePresence>
                                        {error && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                                <div className="text-red-600 bg-red-50 border border-red-100 p-3 rounded-xl text-sm text-center font-bold mt-2 shadow-sm">
                                                    {error}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <button 
                                        type="submit" 
                                        disabled={isSubmitting || !email} 
                                        className="w-full btn-primary !py-5 text-lg mt-2 relative overflow-hidden group disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed shadow-[0_15px_35px_rgba(236,72,153,0.3)] transition-all active:scale-[0.98]"
                                    >
                                        <span className="relative z-10 flex items-center justify-center gap-3">
                                            {isSubmitting ? (
                                                <>Sending <Loader2 className="animate-spin" size={20} /></>
                                            ) : (
                                                <>Send Reset Link <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>
                                            )}
                                        </span>
                                        <div className="absolute inset-0 bg-white/20 skew-x-[-20deg] group-hover:translate-x-[400%] transition-transform duration-700 ease-out z-0" />
                                    </button>
                                </form>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="success"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.5, type: "spring" }}
                                className="text-center py-8"
                            >
                                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner border border-green-100 text-green-500">
                                     <CheckCircle2 size={40} />
                                </div>
                                <h2 className="font-display text-3xl font-extrabold uppercase tracking-tight text-text-dark mb-4">
                                    Check Your Inbox
                                </h2>
                                <p className="text-text-dark/60 font-medium mb-8 leading-relaxed">
                                    We've sent a password reset link to <br/>
                                    <span className="font-bold text-text-dark">{email}</span>
                                </p>
                                <Link 
                                    to="/login" 
                                    className="inline-flex items-center justify-center gap-2 text-sm font-bold text-pink-500 hover:text-pink-600 transition-colors bg-pink-50 hover:bg-pink-100 px-6 py-3 rounded-full"
                                >
                                    <ArrowLeft size={16} /> Return to Login
                                </Link>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    
                    {!isSuccess && (
                        <div className="mt-8 text-center border-t border-gray-100 pt-6">
                            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-text-dark/40 hover:text-pink-500 transition-colors uppercase tracking-widest">
                                <ArrowLeft size={16} /> Back to Login
                            </Link>
                        </div>
                    )}
                    
                </div>
            </motion.div>
        </div>
    );
};