import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, Loader2, PartyPopper, Eye, EyeOff } from 'lucide-react';
import { client } from '../lib/sanity';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { SEOHead } from '../components/SEOHead';
import { useGoogleLogin } from '@react-oauth/google';

// Custom Google SVG for a perfect premium look
const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
);

// Animated background
const LightAnimatedBackground = () => (
    <div className="absolute inset-0 overflow-hidden bg-background -z-10">
        <motion.div
            className="absolute top-[-20%] -right-[10%] w-[50vw] h-[50vw] rounded-full bg-blue-200/50 blur-[100px] pointer-events-none"
            animate={{ x: [0, -30, 0], y: [0, 40, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
            className="absolute bottom-[-10%] -left-[10%] w-[60vw] h-[60vw] rounded-full bg-pink-200/50 blur-[120px] pointer-events-none"
            animate={{ x: [0, 40, 0], y: [0, -30, 0], scale: [1, 1.15, 1] }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />
    </div>
);

export const RegisterPage: React.FC = () => {
    const [formData, setFormData] = useState({ fullName: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    // Redirect if user is already logged in
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/about', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // --- REAL Google Login Handler ---
    const loginWithGoogle = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setIsGoogleLoading(true);
            const toastId = toast.loading("Authenticating with Google...");

            try {
                // 1. Fetch user info from Google
                const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                
                const googleUser = await userInfoResponse.json();
                
                // 2. Check if user already exists in Sanity
                const existingUser = await client.fetch(
                    `*[_type == "fanAccount" && email == $email][0]`, 
                    { email: googleUser.email }
                );

                if (!existingUser) {
                    // 3. Create new account if they don't exist
                    const newUserDoc = {
                        _type: 'fanAccount',
                        fullName: googleUser.name,
                        email: googleUser.email,
                        password: 'GOOGLE_OAUTH_USER', // Placeholder since Google handles auth
                        vipLevel: 'standard'
                    };
                    await client.create(newUserDoc);
                    toast.success("Google Account Created & Linked!", { id: toastId, icon: '🎉' });
                } else {
                    toast.success("Welcome back!", { id: toastId, icon: '🌟' });
                }

                // 4. Log the user into your local app state
                await login(googleUser.email, 'GOOGLE_OAUTH_USER', false); 

            } catch (err) {
                console.error("Google Auth Error:", err);
                toast.error("Failed to authenticate with Google.", { id: toastId });
            } finally {
                setIsGoogleLoading(false);
            }
        },
        onError: (error) => {
            console.error('Google Login Failed:', error);
            toast.error("Google login was cancelled or failed.");
            setIsGoogleLoading(false);
        }
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);
        const loadingToast = toast.loading("Creating your account...");

        if (formData.password.length < 6) {
            toast.error("Password must be at least 6 characters.", { id: loadingToast });
            setError("Password must be at least 6 characters long.");
            setIsSubmitting(false);
            return;
        }

        try {
            // Check if user already exists
            const existingUser = await client.fetch(`*[_type == "fanAccount" && email == $email][0]`, { email: formData.email });
            if (existingUser) {
                toast.error('This email is already registered.', { id: loadingToast });
                setError('An account with this email already exists.');
                setIsSubmitting(false);
                return;
            }

            // Create new Sanity document
            const newUserDoc = {
                _type: 'fanAccount',
                fullName: formData.fullName,
                email: formData.email,
                password: formData.password, 
                vipLevel: 'standard'
            };
            await client.create(newUserDoc);

            toast.success("Welcome to the Universe!", { id: loadingToast, icon: '🎉' });
            
            // Automatically log in after registration
            await login(formData.email, formData.password, false);

        } catch (err) {
            console.error("Registration Error:", err);
            toast.error('Failed to create account.', { id: loadingToast });
            setError('Server error. Please check your connection and try again.');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-[100dvh] relative flex items-center justify-center overflow-hidden font-sans text-text-dark px-4 sm:px-6 pt-20 sm:pt-24 pb-12">
            <SEOHead title="Create Account | K-Pop Universe" />
            <LightAnimatedBackground />

            <motion.div 
                initial={{ opacity: 0, y: 30, scale: 0.95 }} 
                animate={{ opacity: 1, y: 0, scale: 1 }} 
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[440px] relative z-10"
            >
                <div className="bg-white/80 backdrop-blur-xl p-6 sm:p-10 rounded-[2.5rem] border border-white shadow-2xl shadow-blue-900/10">
                    
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-inner border border-blue-100 text-blue-500 transform rotate-6 hover:rotate-0 transition-transform duration-500">
                             <PartyPopper size={32} />
                        </div>
                        <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-text-dark">
                            Join the Universe
                        </h1>
                        <p className="text-text-dark/60 font-medium mt-2">
                            Enter your details to create an account.
                        </p>
                    </div>

                    {/* Google OAuth Button */}
                    <button 
                        type="button"
                        onClick={() => loginWithGoogle()}
                        disabled={isGoogleLoading || isSubmitting}
                        className="w-full bg-white border-2 border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-text-dark font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
                    >
                        {isGoogleLoading ? (
                            <span className="animate-pulse flex items-center gap-2 text-gray-500">
                                <Loader2 className="animate-spin text-gray-400" size={20} /> Connecting...
                            </span>
                        ) : (
                            <>
                                <GoogleIcon />
                                Continue with Google
                            </>
                        )}
                    </button>

                    {/* Light Divider */}
                    <div className="flex items-center gap-4 my-8">
                        <div className="h-[2px] flex-1 bg-gray-100" />
                        <span className="text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold">Or with email</span>
                        <div className="h-[2px] flex-1 bg-gray-100" />
                    </div>

                    {/* Email Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-text-dark/40 tracking-[0.2em] uppercase ml-1 block">Full Name</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-pink-500 transition-colors" size={20} />
                                <input type="text" name="fullName" required value={formData.fullName} onChange={handleChange} className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white text-text-dark rounded-2xl pl-12 pr-4 py-4 font-medium outline-none transition-all placeholder:text-gray-400" placeholder="Enter name" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-text-dark/40 tracking-[0.2em] uppercase ml-1 block">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-pink-500 transition-colors" size={20} />
                                <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white text-text-dark rounded-2xl pl-12 pr-4 py-4 font-medium outline-none transition-all placeholder:text-gray-400" placeholder="email@example.com" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-text-dark/40 tracking-[0.2em] uppercase ml-1 block">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-pink-500 transition-colors" size={20} />
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    name="password" 
                                    required 
                                    value={formData.password} 
                                    onChange={handleChange} 
                                    className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white text-text-dark rounded-2xl pl-12 pr-12 py-4 font-medium outline-none transition-all placeholder:text-gray-400 tracking-widest" 
                                    placeholder="••••••••" 
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-pink-500 transition-colors focus:outline-none"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                    <div className="text-red-500 bg-red-50 border border-red-100 p-4 rounded-2xl text-sm text-center font-bold mt-2 shadow-sm">
                                        {error}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <button 
                            type="submit" 
                            disabled={isSubmitting || isGoogleLoading} 
                            className="w-full btn-primary !py-5 text-lg mt-4 relative overflow-hidden group disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed shadow-[0_15px_35px_rgba(236,72,153,0.3)] transition-all active:scale-[0.98]"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-3">
                                {isSubmitting ? (
                                    <>Processing <Loader2 className="animate-spin" size={20} /></>
                                ) : (
                                    <>Create Account <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>
                                )}
                            </span>
                            <div className="absolute inset-0 bg-white/20 skew-x-[-20deg] group-hover:translate-x-[400%] transition-transform duration-700 ease-out z-0" />
                        </button>
                    </form>
                    
                    <div className="mt-10 text-center border-t border-gray-100 pt-8">
                        <p className="text-sm font-medium text-text-dark/40 uppercase tracking-widest">
                            Member already?{' '}
                            <Link to="/login" className="font-black text-pink-500 hover:text-pink-600 underline decoration-2 underline-offset-4">
                                Log In
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};