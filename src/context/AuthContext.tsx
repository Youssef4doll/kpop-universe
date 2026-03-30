import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { client } from '../lib/sanity'; 

export interface User {
    _id: string;
    fullName: string;
    email: string;
    vipLevel: string;
    authProvider?: string; 
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; message?: string }>;
    forceLogin: (userData: User, rememberMe?: boolean) => void; 
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PERSISTENT_KEY = 'kpu_user_persistent';
const SESSION_KEY = 'kpu_user_session';

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem(PERSISTENT_KEY) || sessionStorage.getItem(SESSION_KEY);
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch (e) {
                clearAuth(); 
            }
        }
        setIsLoading(false);
    }, []);

    const clearAuth = () => {
        setUser(null);
        localStorage.removeItem(PERSISTENT_KEY);
        sessionStorage.removeItem(SESSION_KEY);
    };

    // --- STANDARD SEARCH LOGIN ---
    const login = async (email: string, password: string, rememberMe = false) => {
        try {
            const cleanEmail = email.trim(); 
            
            // Search case-insensitively just to be safe
            const query = `*[_type == "fanAccount" && email match $cleanEmail][0]`;
            const activeUser = await client.fetch(query, { cleanEmail });

            if (!activeUser) {
                return { success: false, message: "Invalid email or password." };
            }

            // Smart Error: Catch manual typing on Google accounts
            if (password !== 'GOOGLE_OAUTH_USER' && activeUser.password === 'GOOGLE_OAUTH_USER') {
                return { 
                    success: false, 
                    message: "This email uses Google Sign-In. Please click the Google button." 
                };
            }

            // Verify Password
            if (activeUser.password !== password) {
                return { success: false, message: "Invalid email or password." };
            }

            // Success! Save session.
            const safeUser: User = {
                _id: activeUser._id,
                fullName: activeUser.fullName,
                email: activeUser.email,
                vipLevel: activeUser.vipLevel,
                authProvider: activeUser.authProvider
            };

            setUser(safeUser);
            const userString = JSON.stringify(safeUser);
            if (rememberMe) localStorage.setItem(PERSISTENT_KEY, userString);
            else sessionStorage.setItem(SESSION_KEY, userString);
            
            return { success: true };
            
        } catch (error) {
            console.error("Login error:", error);
            return { success: false, message: "Network error. Please check your connection." };
        }
    };

    // --- DIRECT VIP LOGIN (Bypasses the 1-second delay) ---
    const forceLogin = (userData: User, rememberMe = false) => {
        setUser(userData);
        const userString = JSON.stringify(userData);
        if (rememberMe) localStorage.setItem(PERSISTENT_KEY, userString);
        else sessionStorage.setItem(SESSION_KEY, userString);
    };

    const logout = () => clearAuth();

    const value = { user, isAuthenticated: !!user, isLoading, login, forceLogin, logout };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};