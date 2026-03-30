// Skeleton loader for product cards
import React from 'react';
import { motion } from 'framer-motion';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-neutral-900 rounded-lg overflow-hidden"
    >
      {/* Image skeleton */}
      <div className="aspect-[3/4] bg-neutral-800 animate-pulse relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-neutral-700/50 to-transparent animate-shimmer" />
      </div>
      
      {/* Content skeleton */}
      <div className="p-4 space-y-3">
        <div className="h-4 bg-neutral-800 rounded animate-pulse" />
        <div className="h-3 bg-neutral-800 rounded w-2/3 animate-pulse" />
      </div>
    </motion.div>
  );
};

// Grid of skeleton cards
interface ProductGridSkeletonProps {
  count?: number;
  className?: string;
}

export const ProductGridSkeleton: React.FC<ProductGridSkeletonProps> = ({
  count = 8,
  className = 'grid grid-cols-2 lg:grid-cols-4 gap-6',
}) => {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
};