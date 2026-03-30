import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Mail, ArrowRight, Loader2, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useGoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { client } from '../lib/sanity';

const GoogleIcon = () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
);

export const LoginModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  
  // 🔥 Pull forceLogin from Context
  const { login, forceLogin } = useAuth();

  const loginWithGoogle = useGoogleLogin({
      onSuccess: async (tokenResponse) => {
          setIsGoogleLoading(true);
          const toastId = toast.loading("Authenticating with Google...");

          try {
              const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
              });
              
              const googleUser = await userInfoResponse.json();
              
              const existingUser = await client.fetch(
                  `*[_type == "fanAccount" && email match $email][0]{ _id, fullName, email, vipLevel, authProvider }`, 
                  { email: googleUser.email }
              );

              if (!existingUser) {
                  // If they don't exist, create them
                  const newUserDoc = {
                      _type: 'fanAccount',
                      fullName: googleUser.name,
                      email: googleUser.email,
                      password: 'GOOGLE_OAUTH_USER', 
                      vipLevel: 'standard',
                      authProvider: 'google'
                  };
                  const createdUser = await client.create(newUserDoc);
                  
                  // 🔥 Instantly log them in using the newly created data
                  forceLogin({
                      _id: createdUser._id,
                      fullName: createdUser.fullName,
                      email: createdUser.email,
                      vipLevel: createdUser.vipLevel,
                      authProvider: 'google'
                  }, rememberMe);

                  toast.success("Google Account Created & Linked!", { id: toastId, icon: '🎉' });
              } else {
                  // 🔥 Instantly log them in using the existing data
                  forceLogin(existingUser, rememberMe);
                  toast.success("Welcome back!", { id: toastId, icon: '🌟' });
              }

              onClose(); // We are officially in, shut the modal down!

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
      setError(result.message || "Authentication failed.");
      setIsSubmitting(false);
    } else {
      onClose(); 
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-8"
          onClick={(e) => e.stopPropagation()}
        >
          <button onClick={onClose} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600">
            <X />
          </button>
          
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-extrabold uppercase text-text-dark">Member Login</h1>
            <p className="text-text-dark/60 mt-2">Login to access your tickets or checkout faster.</p>
          </div>

          <button 
              type="button"
              onClick={() => loginWithGoogle()}
              disabled={isGoogleLoading || isSubmitting}
              className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-text-dark font-bold py-3.5 rounded-xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed shadow-sm mb-6"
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

          <div className="flex items-center gap-4 my-6">
              <div className="h-[1px] flex-1 bg-gray-200" />
              <span className="text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold">Or with email</span>
              <div className="h-[1px] flex-1 bg-gray-200" />
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input-styled !pl-12 w-full text-[16px]" placeholder="Email Address" />
            </div>
             <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input-styled !pl-12 w-full text-[16px]" placeholder="Password" />
            </div>

            <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 font-medium text-gray-500 cursor-pointer"><input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="rounded text-pink-500" /> Remember Me</label>
                <Link to="/forgot-password" onClick={onClose} className="font-bold text-pink-500 hover:underline">Forgot?</Link>
            </div>

            {error && <p className="text-red-500 text-sm text-center font-bold">{error}</p>}

            <button type="submit" disabled={isSubmitting || isGoogleLoading} className="w-full btn-primary !py-3.5 text-lg flex items-center justify-center gap-2">
                {isSubmitting ? <Loader2 className="animate-spin" /> : <>Login <ArrowRight size={20} /></>}
            </button>
          </form>

          <div className="mt-6 text-center border-t pt-6">
              <p className="text-sm text-gray-500">Don't have an account? <Link to="/register" onClick={onClose} className="font-bold text-pink-500 hover:underline">Sign Up</Link></p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};