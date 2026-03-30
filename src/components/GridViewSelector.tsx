import React from 'react';
import { motion } from 'framer-motion';
import { Grid3X3, Grid2X2, LayoutGrid, Rows3 } from 'lucide-react';
import { useEffect, useState } from 'react';

export type GridView = '1' | '2' | '3' | '4';

interface GridViewSelectorProps {
  currentView: GridView;
  onViewChange: (view: GridView) => void;
  className?: string;
}

const gridOptions = [
  { id: '1' as GridView, icon: Rows3, label: 'List View', mobileClass: 'grid-cols-1', desktopClass: 'grid-cols-1' },
  { id: '2' as GridView, icon: Grid2X2, label: '2 Columns', mobileClass: 'grid-cols-1 sm:grid-cols-2', desktopClass: 'grid-cols-2' },
  { id: '3' as GridView, icon: Grid3X3, label: '3 Columns', mobileClass: 'grid-cols-2 sm:grid-cols-3', desktopClass: 'grid-cols-3' },
  { id: '4' as GridView, icon: LayoutGrid, label: '4 Columns', mobileClass: 'grid-cols-2 sm:grid-cols-4', desktopClass: 'grid-cols-4' },
];

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    const handleResize = () => setIsMobile(mediaQuery.matches);
    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleResize);
    return () => mediaQuery.removeEventListener('change', handleResize);
  }, []);
  return isMobile;
};

// --- NEW: Variants inspired by OsmoMenu entrance ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1, 
    transition: { staggerChildren: 0.1, delayChildren: 0.4 } // Stagger the buttons in
  }
};

const buttonItemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { type: 'spring', stiffness: 300, damping: 20 }
  }
};

const tooltipVariants = {
  hover: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: "easeOut" } },
  rest: { opacity: 0, y: 10, scale: 0.9, transition: { duration: 0.2, ease: "easeOut" } }
};


export const GridViewSelector: React.FC<GridViewSelectorProps> = ({
  currentView,
  onViewChange,
  className = '',
}) => {
  const isMobile = useIsMobile();
  const availableGridOptions = isMobile
    ? gridOptions.filter((option) => ['2', '4'].includes(option.id))
    : gridOptions;

  useEffect(() => {
    if (!availableGridOptions.some((option) => option.id === currentView)) {
      const defaultView = isMobile ? '2' : '4';
      onViewChange(defaultView);
    }
  }, [isMobile, currentView, onViewChange, availableGridOptions]);

  return (
    <div className={`relative flex items-center ${className}`}>
        {/* --- THE CHANGE: Wrapped the buttons in a motion.div with container variants --- */}
        <motion.div 
          className="flex items-center bg-black/30 backdrop-blur-sm border border-white/10 rounded-lg p-1 space-x-1 shadow-lg"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
            {availableGridOptions.map((option) => {
                const IconComponent = option.icon;
                const isActive = currentView === option.id;

                return (
                    // --- THE CHANGE: Applied item variants to each button ---
                    <motion.div key={option.id} variants={buttonItemVariants}>
                        <motion.button
                            onClick={() => onViewChange(option.id)}
                            className={`relative flex items-center justify-center p-2.5 rounded-md transition-colors duration-200 ${
                                isActive ? 'text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                            whileTap={{ scale: 0.9 }}
                            whileHover="hover"
                            initial="rest"
                            animate="rest" // Controls the hover state for the tooltip
                            aria-label={option.label}
                        >
                            <motion.div
                                className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow-lg pointer-events-none whitespace-nowrap"
                                variants={tooltipVariants}
                            >
                                {option.label}
                                <div className="absolute left-1/2 -translate-x-1/2 bottom-[-4px] w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-gray-900" />
                            </motion.div>
                            
                            <IconComponent className="w-5 h-5 z-10" />
                            
                            {isActive && (
                                <motion.div
                                    className="absolute inset-0 bg-white/10 rounded-md"
                                    layoutId="activeGridView"
                                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                                />
                            )}
                        </motion.button>
                    </motion.div>
                );
            })}
        </motion.div>
    </div>
  );
};

export const getGridClasses = (view: GridView): string => {
  const option = gridOptions.find((opt) => opt.id === view);
  return option ? `grid ${option.mobileClass} lg:${option.desktopClass}` : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
};