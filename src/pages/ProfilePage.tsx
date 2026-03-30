import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ticket, MessageSquare, Clock, LogOut, Loader2, Calendar, MapPin, User, ChevronRight, X, QrCode, Download, HelpCircle, Settings, Phone, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { client } from '../lib/sanity';
import { SEOHead } from '../components/SEOHead';
import toast from 'react-hot-toast';

// --- TICKET DETAIL MODAL ---
const TicketDetailModal = ({ order, onClose }: { order: any; onClose: () => void }) => {
    const navigate = useNavigate();

    if (!order) return null;

    const handleReportIssue = () => {
        navigate('/contact', { state: { subject: `Issue with Order #${order.orderNumber}` } });
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            onClick={onClose}
        >
            <motion.div 
                initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                className="bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-8 bg-text-dark text-white flex justify-between items-center relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500 rounded-full blur-[60px] opacity-20" />
                    <div className="relative z-10">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-pink-400 mb-1">Official Receipt</p>
                        <h3 className="text-2xl font-black uppercase tracking-tight">Order Details</h3>
                    </div>
                    <button onClick={onClose} className="relative z-10 p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 space-y-8">
                    <div className="flex items-start gap-4 pb-6 border-b border-gray-100">
                        <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center text-text-dark shrink-0">
                            <QrCode size={32} strokeWidth={1.5} />
                        </div>
                        <div>
                            <p className="font-black text-lg uppercase leading-tight">Summer Fest 2026</p>
                            <p className="text-sm text-gray-400 font-medium mt-1">Order #{order.orderNumber}</p>
                            <div className={`mt-2 inline-block px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${order.status === 'paid' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                                {order.status === 'paid' ? 'Verified Payment' : 'Awaiting Payment'}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Items Purchased</p>
                        {order.items?.map((item: any, idx: number) => (
                            <div key={idx} className="flex justify-between items-center">
                                <span className="font-bold text-text-dark">{item.quantity}x {item.tierName}</span>
                                <span className="font-mono text-gray-500">{(item.price * item.quantity).toFixed(2)} TND</span>
                            </div>
                        ))}
                        <div className="pt-4 border-t border-dashed border-gray-200 flex justify-between items-center">
                            <span className="font-black text-lg uppercase">Total Paid</span>
                            <span className="font-display text-2xl font-black text-pink-500">{order.totalAmount?.toFixed(2)} TND</span>
                        </div>
                    </div>

                    <div className="pt-4 flex flex-col sm:flex-row gap-3">
                        <button 
                            onClick={() => window.print()}
                            className="flex-1 flex items-center justify-center gap-2 py-4 bg-gray-50 hover:bg-gray-100 text-text-dark rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all border border-gray-200"
                        >
                            <Download size={16} /> Download PDF
                        </button>
                        <button 
                            onClick={handleReportIssue}
                            className="flex-1 flex items-center justify-center gap-2 py-4 bg-text-dark hover:bg-black text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] transition-all shadow-xl shadow-blue-900/10"
                        >
                            <HelpCircle size={16} /> Report Issue
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
};

// --- MAIN PROFILE PAGE ---
export const ProfilePage: React.FC = () => {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();
    
    const [orders, setOrders] = useState<any[]>([]);
    const [supportTickets, setSupportTickets] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'tickets' | 'support' | 'settings'>('tickets');
    const [selectedOrder, setSelectedOrder] = useState<any>(null);

    // --- Profile Editing State ---
    const [editName, setEditName] = useState('');
    const [editPhone, setEditPhone] = useState('');
    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

    useEffect(() => {
        if (!isAuthenticated && !isLoading) navigate('/');
    }, [isAuthenticated, isLoading, navigate]);

    useEffect(() => {
        const fetchUserData = async () => {
            if (!user?._id) return;
            try {
                // Fetch User Details from Sanity to get the latest phone number
                const userData = await client.fetch(`*[_type == "fanAccount" && _id == $userId][0]`, { userId: user._id });
                if (userData) {
                    setEditName(userData.fullName || user.fullName || '');
                    setEditPhone(userData.phone || '');
                }

                const ordersQuery = `*[_type == "ticketOrder" && fanAccount._ref == $userId] | order(orderDate desc) {
                    _id, orderNumber, totalAmount, status, orderDate, items
                }`;
                
                const supportQuery = `*[_type == "supportTicket" && fanAccount._ref == $userId] | order(createdAt desc) {
                    _id, subject, message, status, createdAt
                }`;

                const [ordersRes, supportRes] = await Promise.all([
                    client.fetch(ordersQuery, { userId: user._id }),
                    client.fetch(supportQuery, { userId: user._id })
                ]);

                setOrders(ordersRes);
                setSupportTickets(supportRes);
            } catch (error) {
                console.error("Error fetching user data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchUserData();
    }, [user]);

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?._id) return;
        
        setIsUpdatingProfile(true);
        const updateToast = toast.loading("Updating profile...");
        
        try {
            // Patch the fanAccount document in Sanity
            await client.patch(user._id)
                .set({ fullName: editName, phone: editPhone })
                .commit();
                
            toast.success("Profile updated successfully!", { id: updateToast });
        } catch (error) {
            console.error("Error updating profile:", error);
            toast.error("Failed to update profile. Try again.", { id: updateToast });
        } finally {
            setIsUpdatingProfile(false);
        }
    };

    if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-pink-500" /></div>;
    if (!user) return null;

    return (
        <div className="relative min-h-screen bg-[#F8F9FA] text-text-dark pt-32 pb-20 overflow-hidden">
            <SEOHead title="Fan Dashboard | K-Pop Universe" />
            
            {/* Ambient Background Orbs */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-100 rounded-full blur-[150px] opacity-40 pointer-events-none -z-10 translate-x-1/4" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-100 rounded-full blur-[150px] opacity-40 pointer-events-none -z-10 -translate-x-1/4" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    
                    <aside className="lg:col-span-4 space-y-6">
                        <div className="bg-white rounded-[2.5rem] p-8 shadow-xl shadow-blue-900/5 border border-white relative overflow-hidden">
                            <div className="w-20 h-20 bg-gradient-to-tr from-blue-500 to-pink-500 rounded-3xl flex items-center justify-center text-white mb-6 shadow-lg relative z-10">
                                <User size={40} />
                            </div>
                            <h2 className="text-3xl font-black uppercase tracking-tight mb-1 relative z-10">{editName || user.fullName}</h2>
                            <p className="text-gray-400 font-medium mb-1 text-sm relative z-10">{user.email}</p>
                            {editPhone && <p className="text-pink-500 font-bold mb-6 text-sm relative z-10">{editPhone}</p>}
                            {!editPhone && <p className="text-transparent mb-6 text-sm relative z-10 select-none">Spacer</p>}
                            
                            <button onClick={logout} className="w-full flex items-center justify-center gap-2 py-4 bg-red-50 text-red-500 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all relative z-10">
                                <LogOut size={16} /> Logout
                            </button>
                        </div>

                        <div className="bg-white/50 backdrop-blur-md rounded-3xl p-2 border border-white flex flex-col gap-2 shadow-lg shadow-blue-900/5">
                            <button onClick={() => setActiveTab('tickets')} className={`flex items-center justify-between px-6 py-4 rounded-2xl font-bold uppercase text-xs tracking-widest transition-all ${activeTab === 'tickets' ? 'bg-text-dark text-white shadow-lg' : 'hover:bg-white text-gray-400'}`}>
                                <div className="flex items-center gap-3"><Ticket size={18} /> My Passes</div>
                                <ChevronRight size={16} className={activeTab === 'tickets' ? 'opacity-100' : 'opacity-0 -translate-x-2'} />
                            </button>
                            <button onClick={() => setActiveTab('support')} className={`flex items-center justify-between px-6 py-4 rounded-2xl font-bold uppercase text-xs tracking-widest transition-all ${activeTab === 'support' ? 'bg-text-dark text-white shadow-lg' : 'hover:bg-white text-gray-400'}`}>
                                <div className="flex items-center gap-3"><MessageSquare size={18} /> Support Hub</div>
                                <ChevronRight size={16} className={activeTab === 'support' ? 'opacity-100' : 'opacity-0 -translate-x-2'} />
                            </button>
                            <button onClick={() => setActiveTab('settings')} className={`flex items-center justify-between px-6 py-4 rounded-2xl font-bold uppercase text-xs tracking-widest transition-all ${activeTab === 'settings' ? 'bg-text-dark text-white shadow-lg' : 'hover:bg-white text-gray-400'}`}>
                                <div className="flex items-center gap-3"><Settings size={18} /> Account Info</div>
                                <ChevronRight size={16} className={activeTab === 'settings' ? 'opacity-100' : 'opacity-0 -translate-x-2'} />
                            </button>
                        </div>
                    </aside>

                    <main className="lg:col-span-8">
                        <AnimatePresence mode="wait">
                            {/* --- TICKETS TAB --- */}
                            {activeTab === 'tickets' && (
                                <motion.div key="tickets" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                                    <h3 className="text-2xl font-black uppercase tracking-tight mb-8">Active Passes ({orders.length})</h3>
                                    {orders.length > 0 ? (
                                        <div className="space-y-6">
                                            {orders.map((order) => (
                                                <div key={order._id} className="bg-white rounded-[2rem] shadow-xl shadow-blue-900/5 border border-white overflow-hidden group hover:-translate-y-1 transition-all duration-300">
                                                    <div className="flex flex-col md:flex-row">
                                                        <div className="flex-grow p-8">
                                                            <div className="flex items-center justify-between mb-6">
                                                                <div className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest">ID: {order.orderNumber}</div>
                                                                <div className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${order.status === 'paid' ? 'bg-green-50 border-green-200 text-green-600' : 'bg-yellow-50 border-yellow-200 text-yellow-600'}`}>{order.status === 'paid' ? 'Confirmed' : 'Pending'}</div>
                                                            </div>
                                                            <div className="space-y-4">
                                                                {order.items?.map((item: any, idx: number) => (
                                                                    <p key={idx} className="font-black text-lg uppercase">{item.quantity}x {item.tierName}</p>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <div className="md:w-48 bg-text-dark flex flex-col items-center justify-center p-8 relative md:border-l-2 border-dashed border-gray-700/50">
                                                            <p className="text-white font-display text-2xl font-black mb-6">{order.totalAmount?.toFixed(2)} TND</p>
                                                            <button onClick={() => setSelectedOrder(order)} className="w-full py-3 bg-white/10 hover:bg-white text-white hover:text-text-dark rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-white/10">Details</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="bg-white rounded-[2.5rem] py-24 text-center border-2 border-dashed border-gray-200 shadow-xl shadow-blue-900/5">
                                            <Ticket size={56} className="mx-auto text-gray-200 mb-6" />
                                            <p className="text-gray-400 font-bold uppercase tracking-widest text-sm mb-8">No reservations found yet.</p>
                                            <button onClick={() => navigate('/about')} className="btn-primary !px-10 shadow-lg shadow-pink-500/20">Browse Events</button>
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {/* --- SUPPORT TAB --- */}
                            {activeTab === 'support' && (
                                <motion.div key="support" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                                    <div className="flex items-center justify-between mb-8">
                                        <h3 className="text-2xl font-black uppercase tracking-tight">Support History</h3>
                                        <button onClick={() => navigate('/contact')} className="text-[10px] font-black text-pink-500 hover:text-pink-600 uppercase tracking-widest border-b-2 border-pink-100 hover:border-pink-300 pb-1 transition-colors">New Inquiry</button>
                                    </div>

                                    {supportTickets.length > 0 ? (
                                        <div className="space-y-4">
                                            {supportTickets.map((ticket) => (
                                                <div key={ticket._id} className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm transition-all hover:shadow-md">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div>
                                                            <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mb-3 inline-block border ${
                                                                ticket.status === 'resolved' ? 'bg-green-50 border-green-200 text-green-600' : 'bg-pink-50 border-pink-200 text-pink-500'
                                                            }`}>
                                                                {ticket.status.replace('_', ' ')}
                                                            </div>
                                                            <h4 className="font-black text-lg uppercase tracking-tight text-text-dark">{ticket.subject}</h4>
                                                        </div>
                                                        <MessageSquare size={20} className="text-gray-200" />
                                                    </div>
                                                    <div className="bg-gray-50 p-5 rounded-2xl mb-6 border border-gray-100">
                                                        <p className="text-gray-500 text-sm leading-relaxed italic">"{ticket.message}"</p>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-gray-400">
                                                        <Clock size={14} />
                                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em]">Sent on {new Date(ticket.createdAt).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="bg-white rounded-[2.5rem] py-24 text-center border-2 border-dashed border-gray-200 shadow-xl shadow-blue-900/5">
                                            <MessageSquare size={56} className="mx-auto text-gray-200 mb-6" />
                                            <p className="text-gray-400 font-bold uppercase tracking-widest text-sm mb-8">Your inbox is empty.</p>
                                            <button onClick={() => navigate('/contact')} className="btn-secondary !px-10">Open a Ticket</button>
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {/* --- SETTINGS TAB --- */}
                            {activeTab === 'settings' && (
                                <motion.div key="settings" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                                    <h3 className="text-2xl font-black uppercase tracking-tight mb-8">Account Information</h3>
                                    
                                    <div className="bg-white rounded-[2.5rem] p-8 md:p-10 shadow-xl shadow-blue-900/5 border border-white">
                                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {/* Full Name */}
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                                    <div className="relative">
                                                        <input 
                                                            type="text" 
                                                            value={editName}
                                                            onChange={(e) => setEditName(e.target.value)}
                                                            className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white rounded-2xl px-5 py-4 pl-12 font-bold text-text-dark transition-all outline-none"
                                                            placeholder="Your Name"
                                                        />
                                                        <User size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                </div>

                                                {/* Phone Number */}
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Phone Number</label>
                                                    <div className="relative">
                                                        <input 
                                                            type="tel" 
                                                            value={editPhone}
                                                            onChange={(e) => setEditPhone(e.target.value)}
                                                            className="w-full bg-gray-50 border-2 border-transparent focus:border-pink-200 focus:bg-white rounded-2xl px-5 py-4 pl-12 font-bold text-text-dark transition-all outline-none"
                                                            placeholder="e.g. +216 55 123 456"
                                                        />
                                                        <Phone size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Email (Read Only) */}
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
                                                <div className="relative opacity-60 cursor-not-allowed">
                                                    <input 
                                                        type="email" 
                                                        value={user.email}
                                                        disabled
                                                        className="w-full bg-gray-100 border-2 border-transparent rounded-2xl px-5 py-4 font-bold text-gray-500 outline-none"
                                                    />
                                                </div>
                                                <p className="text-[10px] text-gray-400 mt-1 ml-1">Email addresses cannot be changed directly for security reasons.</p>
                                            </div>

                                            <div className="pt-4 border-t border-gray-100">
                                                <button 
                                                    type="submit" 
                                                    disabled={isUpdatingProfile}
                                                    className="btn-primary w-full md:w-auto !px-10 !py-4 flex items-center justify-center gap-2 shadow-lg shadow-pink-500/20 active:scale-95 disabled:opacity-50"
                                                >
                                                    {isUpdatingProfile ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                                    Save Changes
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </main>
                </div>
            </div>

            <AnimatePresence>
                {selectedOrder && (
                    <TicketDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
                )}
            </AnimatePresence>
        </div>
    );
};