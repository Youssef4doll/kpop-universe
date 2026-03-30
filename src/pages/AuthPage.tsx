import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Mail, ArrowRight, Loader2, Ticket, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEOHead } from '../components/SEOHead';
import { useGoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { client } from '../lib/sanity';

// Custom Google SVG for a perfect premium look
const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
);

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

export const AuthPage: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    // 🔥 PULL forceLogin HERE
    const { login, forceLogin, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    // Redirect if already logged in
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/about', { replace: true });
        }
    }, [isAuthenticated, navigate]);

    // --- REAL Google Login Handler ---
    const loginWithGoogle = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setIsGoogleLoading(true);
            const toastId = toast.loading("Authenticating with Google...");

            try {
                // Fetch user info from Google
                const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                
                const googleUser = await userInfoResponse.json();
                
                // Check if user already exists in Sanity
                const existingUser = await client.fetch(
                    `*[_type == "fanAccount" && email match $email][0]`, 
                    { email: googleUser.email }
                );

                if (!existingUser) {
                    // Create new account if they don't exist
                    const newUserDoc = {
                        _type: 'fanAccount',
                        fullName: googleUser.name,
                        email: googleUser.email,
                        password: 'GOOGLE_OAUTH_USER', 
                        vipLevel: 'standard',
                        authProvider: 'google'
                    };
                    const createdUser = await client.create(newUserDoc);
                    
                    // 🔥 INSTANT LOGIN
                    forceLogin({
                        _id: createdUser._id,
                        fullName: createdUser.fullName,
                        email: createdUser.email,
                        vipLevel: createdUser.vipLevel,
                        authProvider: 'google'
                    }, rememberMe);

                    toast.success("Google Account Created & Linked!", { id: toastId, icon: '🎉' });
                } else {
                    // 🔥 INSTANT LOGIN
                    forceLogin({
                        _id: existingUser._id,
                        fullName: existingUser.fullName,
                        email: existingUser.email,
                        vipLevel: existingUser.vipLevel,
                        authProvider: existingUser.authProvider
                    }, rememberMe);

                    toast.success("Welcome back!", { id: toastId, icon: '🌟' });
                }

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

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        const result = await login(email, password, rememberMe);
        
        if (!result.success) {
            setError(result.message || "Authentication failed. Please check your credentials.");
            setIsSubmitting(false);
        }
        // If successful, the useEffect above handles the redirect
    };

    return (
        <div className="min-h-[100dvh] relative flex items-center justify-center overflow-hidden font-sans text-text-dark px-4 sm:px-6 pt-20 sm:pt-24 pb-12">
            <SEOHead title="Login | K-Pop Universe VIP" description="Access the exclusive K-Pop Universe ticketing portal." />
            <LightAnimatedBackground />

            <motion.div 
                initial={{ opacity: 0, y: 30, scale: 0.95 }} 
                animate={{ opacity: 1, y: 0, scale: 1 }} 
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-[420px] relative z-10"
            >
                <div className="bg-white/80 backdrop-blur-xl p-8 sm:p-10 rounded-[2.5rem] border border-white shadow-2xl shadow-blue-900/10">
                    
                    <div className="text-center mb-10">
                        <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-pink-100 text-pink-500 transform -rotate-12 hover:rotate-0 transition-transform duration-500">
                             <Ticket size={32} />
                        </div>
                        <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-text-dark">
                            Login
                        </h1>
                        <p className="text-text-dark/60 font-medium mt-3">
                            Enter your credentials to access the VIP portal.
                        </p>
                    </div>

                    {/* Google OAuth Button */}
                    <button 
                        type="button"
                        onClick={() => loginWithGoogle()}
                        disabled={isGoogleLoading || isSubmitting}
                        className="w-full bg-white border-2 border-gray-100 hover:border-gray-200 hover:bg-gray-50 text-text-dark font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed shadow-sm mb-8"
                    >
                        {isGoogleLoading ? (
                            <span className="animate-pulse flex items-center gap-2 text-gray-500">
                                <Loader2 className="animate-spin text-gray-400" size={20} /> Connecting...
                            </span>
                        ) : (
                            <>
                                <GoogleIcon />
                                Sign in with Google
                            </>
                        )}
                    </button>

                    <div className="flex items-center gap-4 my-8">
                        <div className="h-[2px] flex-1 bg-gray-100" />
                        <span className="text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold">Or with email</span>
                        <div className="h-[2px] flex-1 bg-gray-100" />
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        
                        {/* Email Input */}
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

                        {/* Password Input */}
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-bold text-text-dark/40 tracking-[0.2em] uppercase ml-1 block">Password</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-pink-500 transition-colors" size={20} />
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full text-[16px] bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white text-text-dark rounded-2xl pl-12 pr-12 py-4 font-medium outline-none transition-all placeholder:text-gray-400 tracking-widest" 
                                    placeholder="••••••••" 
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-pink-500 transition-colors focus:outline-none"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>

                        {/* "Remember Me" Checkbox & Forgot Password */}
                        <div className="flex items-center justify-between pt-2">
                            <label className="flex items-center gap-2 font-bold text-gray-500 cursor-pointer hover:text-gray-700 transition-colors text-sm">
                                <div className="relative flex items-center">
                                    <input 
                                        type="checkbox" 
                                        checked={rememberMe} 
                                        onChange={(e) => setRememberMe(e.target.checked)} 
                                        className="peer appearance-none w-5 h-5 border-2 border-gray-300 rounded-md checked:bg-pink-500 checked:border-pink-500 transition-all cursor-pointer" 
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity">
                                        <svg className="w-3.5 h-3.5" viewBox="0 0 14 14" fill="none">
                                            <path d="M3 8L6 11L11 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                        </svg>
                                    </div>
                                </div>
                                Remember Me
                            </label>
                            <a href="#" className="text-xs font-bold text-pink-500 hover:text-pink-600 hover:underline decoration-2 underline-offset-4 transition-colors">Forgot Password?</a>
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                                    <div className="text-red-600 bg-red-50 border border-red-100 p-3 rounded-xl text-sm text-center font-bold shadow-sm">
                                        {error}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Submit Button */}
                        <button 
                            type="submit" 
                            disabled={isSubmitting || isGoogleLoading} 
                            className="w-full btn-primary !py-5 text-lg mt-2 relative overflow-hidden group disabled:opacity-70 disabled:hover:scale-100 disabled:cursor-not-allowed shadow-[0_15px_35px_rgba(236,72,153,0.3)] transition-all active:scale-[0.98]"
                        >
                            <span className="relative z-10 flex items-center justify-center gap-3">
                                {isSubmitting ? (
                                    <>Verifying <Loader2 className="animate-spin" size={20} /></>
                                ) : (
                                    <>Access Portal <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>
                                )}
                            </span>
                            <div className="absolute inset-0 bg-white/20 skew-x-[-20deg] group-hover:translate-x-[400%] transition-transform duration-700 ease-out z-0" />
                        </button>
                    </form>
                    
                    <div className="mt-8 text-center border-t border-gray-100 pt-6">
                        <p className="text-sm font-medium text-text-dark/40 uppercase tracking-widest">
                            Not a member yet?{' '}
                            <Link to="/register" className="font-black text-pink-500 hover:text-pink-600 underline decoration-2 underline-offset-4 transition-colors">
                                Create an account
                            </Link>
                        </p>
                    </div>
                    
                </div>
            </motion.div>
        </div>
    );
};