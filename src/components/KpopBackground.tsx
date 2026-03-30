import React from 'react';
import { motion } from 'framer-motion';

export const KpopBackground: React.FC = () => {
    return (
        <div className="absolute inset-0 z-0 overflow-hidden bg-background pointer-events-none">
            <motion.div
                className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-pink-300/40 rounded-full blur-3xl"
                animate={{ y: [0, 20, 0, -20, 0], x: [0, -20, 0, 20, 0], scale: [1, 1.1, 1, 0.9, 1] }}
                transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
                className="absolute -bottom-1/4 -right-1/4 w-2/3 h-2/3 bg-blue-300/40 rounded-full blur-3xl"
                 animate={{ y: [0, -30, 0, 30, 0], x: [0, 30, 0, -30, 0] }}
                transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            />
        </div>
    );
};