import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, Outlet } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Ticket as TicketIcon, User } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// --- Page Imports ---
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import CheckoutPage from './pages/checkout';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import { AuthPage } from './pages/AuthPage';
import { RegisterPage } from './pages/RegisterPage';
import { ProfilePage } from './pages/ProfilePage';
import { ContactPage } from './pages/ContactPage';
import { TermsPage } from './pages/TermsPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';

// --- Component Imports ---
import { AuthProvider, useAuth } from './context/AuthContext';
import { Cart, TicketCartItem } from './components/Cart'; 
import { KpopUniverseNav } from './components/KpopUniverseNav';
import { LoginModal } from './components/LoginModal'; 
import { SEOHead } from './components/SEOHead';
import Preloader from './components/Preloader';
import { ErrorBoundary } from './components/ErrorBoundary';

import { useLocalStorage } from './hooks/useLocalStorage';

// --- Original Floating Menu Button ---
const MenuButton = ({ onClick, textRef, iconRef }: {
    onClick: () => void;
    textRef: React.RefObject<HTMLDivElement>;
    iconRef: React.RefObject<HTMLDivElement>;
}) => (
    <button
        role="button"
        onClick={onClick}
        className="flex items-center gap-2.5 p-2 bg-transparent border-none text-text-dark text-base font-medium cursor-pointer"
        aria-label="Toggle Menu"
    >
        <div className="h-[1.2em] overflow-hidden">
            <div ref={textRef} className="flex flex-col">
                <span className="leading-tight">Menu</span>
                <span className="leading-tight">Close</span>
            </div>
        </div>
        <div ref={iconRef} className="w-4 h-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 16 16" fill="none"><path d="M7.33333 16V0H8.66667V16H7.33333Z" fill="currentColor"></path><path d="M16 8.66667H0V7.33333H16V8.66667Z" fill="currentColor"></path><path d="M6 7.33333L7.33333 7.33333L7.33333 6C7.33333 6.73637 6.73638 7.33333 6 7.33333Z" fill="currentColor"></path><path d="M10 7.33333L8.66667 7.33333L8.66667 6C8.66667 6.73638 9.26362 7.33333 10 7.33333Z" fill="currentColor"></path><path d="M6 8.66667L7.33333 8.66667L7.33333 10C7.33333 9.26362 6.73638 8.66667 6 8.66667Z" fill="currentColor"></path><path d="M10 8.66667L8.66667 8.66667L8.66667 10C8.66667 9.26362 9.26362 8.66667 10 8.66667Z" fill="currentColor"></path></svg>
        </div>
    </button>
);

// --- Prevent Logged-in Users from seeing Login/Register Pages ---
const AuthLayout = () => {
    const { isAuthenticated, isLoading } = useAuth();
    if (isLoading) return null;
    if (isAuthenticated) return <Navigate to="/" replace />; 
    return <Outlet />; 
};

// --- Protected Route for Profile/Dashboard ---
const ProtectedLayout = () => {
    const { isAuthenticated, isLoading } = useAuth();
    if (isLoading) return null;
    if (!isAuthenticated) return <Navigate to="/login" replace />; 
    return <Outlet />;
};

const AppLayout = () => {
  const { user } = useAuth(); 
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false); 

  const [cart, setCart] = useLocalStorage<TicketCartItem[]>('kpopuniverse_ticket_cart', []);
  const [isLoading, setIsLoading] = useState(() => !sessionStorage.getItem('kpopuniverse_preloader_shown'));
  
  const menuButtonTextRef = useRef<HTMLDivElement>(null);
  const menuButtonIconRef = useRef<HTMLDivElement>(null);

  const handlePreloaderComplete = () => {
      sessionStorage.setItem('kpopuniverse_preloader_shown', 'true');
      setIsLoading(false);
  };

  const addToCart = (payload: TicketCartItem) => {
    setCart(currentCart => {
      const existingItem = currentCart.find(item => item.cartItemId === payload.cartItemId);
      if (existingItem) {
          return currentCart.map(item => item.cartItemId === payload.cartItemId ? { ...item, quantity: item.quantity + payload.quantity } : item);
      }
      return [...currentCart, payload];
    });
    // Let the modal handle the toast so we don't fire duplicates.
    setIsCartOpen(true);
  };

  useEffect(() => {
    document.body.style.overflow = (isCartOpen || isMenuOpen || isLoading || isLoginModalOpen) ? 'hidden' : 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [isCartOpen, isMenuOpen, isLoading, isLoginModalOpen]);

  return (
    <div className="bg-background text-text-dark font-sans relative flex flex-col min-h-screen">
      <SEOHead title="K-Pop Universe" description="Your ultimate destination for K-Pop events." />
      {isLoading && <Preloader onComplete={handlePreloaderComplete} />}
      
      {/* FIXED TOASTER: Single instance, strictly forced to top-center */}
      <Toaster 
          position="top-center" 
          reverseOrder={false}
          toastOptions={{ 
              className: 'bg-white text-text-dark border border-gray-100 rounded-[1rem] shadow-xl shadow-blue-900/5 font-bold tracking-wide',
              duration: 3000,
          }} 
      />
      
      <div style={{ opacity: isLoading ? 0 : 1, transition: 'opacity 0.8s ease-in' }} className="flex flex-col min-h-screen w-full">
          
          <header className="absolute top-0 left-0 w-full z-40 h-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
              <div className="flex items-center justify-start h-20">
                <Link to="/" className="transition-transform hover:scale-105" aria-label="Home">
                  <img src="/kpop.png" alt="Logo" className="h-14 w-auto object-contain pt-2" />
                </Link>
              </div>
            </div>
          </header>
          
          <div className="absolute top-0 right-0 h-20 flex items-center gap-2 z-[101] max-w-7xl mx-auto w-full justify-end px-4 sm:px-6 lg:px-8 pointer-events-none">
              <div className="flex items-center gap-4 pointer-events-auto">
                  
                  {user && (
                      <Link to="/profile" className="hidden sm:flex items-center gap-2 bg-white/60 hover:bg-white backdrop-blur-sm px-3 py-1.5 rounded-full border border-blue-100 transition-all">
                          <User size={16} className="text-pink-500" />
                          <span className="text-xs font-bold text-text-dark uppercase tracking-widest mt-0.5">Welcome, {user.fullName.split(' ')[0]}</span>
                      </Link>
                  )}

                  <button onClick={() => setIsCartOpen(true)} className="relative p-2 rounded-full text-text-dark transition-colors hover:bg-black/10">
                      <TicketIcon size={24} className="-rotate-45" />
                      {cart.length > 0 && <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-pink-500 text-[10px] font-bold text-white shadow-sm shadow-pink-500/40">{cart.reduce((a, b) => a + b.quantity, 0)}</span>}
                  </button>

                  <MenuButton onClick={() => setIsMenuOpen(p => !p)} textRef={menuButtonTextRef} iconRef={menuButtonIconRef} />
              </div>
          </div>

          <KpopUniverseNav 
              isOpen={isMenuOpen} 
              onClose={() => setIsMenuOpen(false)} 
              buttonTextRef={menuButtonTextRef} 
              buttonIconRef={menuButtonIconRef}
              onLoginClick={() => setIsLoginModalOpen(true)} 
          />
          
          <main className="flex-grow">
            <Routes>
                {/* Public Pages */}
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage addToCart={addToCart} />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/checkout" element={<CheckoutPage cart={cart} setCart={setCart} />} />
                <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                {/* Authentication Routing (Hidden if already logged in) */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<AuthPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* PROTECTED ROUTE: Requires Login */}
                <Route element={<ProtectedLayout />}>
                    <Route path="/profile" element={<ProfilePage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Cart isOpen={isCartOpen} setIsOpen={setIsCartOpen} cart={cart} setCart={setCart} />
          <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
          
      </div>
    </div>
  );
};

export default function App() {
  return (
    <HelmetProvider>
      <ErrorBoundary>
          <Router>
            <AuthProvider>
                <AppLayout />
            </AuthProvider>
          </Router>
      </ErrorBoundary>
    </HelmetProvider>
  );
}