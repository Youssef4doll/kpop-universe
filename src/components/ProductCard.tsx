import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import imageUrlBuilder from '@sanity/image-url';
import { client } from '../lib/sanity';
import { LazyImage } from './LazyImage';
import { Product } from '../pages/CollectionPage';

interface ProductCardProps { product: Product; onAddToCart: (payload: any) => void; }

const builder = imageUrlBuilder(client);
function urlFor(source: any, width: number = 800) { return source ? builder.image(source).width(width).auto('format').quality(85).url() : ''; }

const cardVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }, };

export const ProductCard: React.FC<ProductCardProps> = React.memo(({ product, onAddToCart }) => {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();
  
  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const firstAvailableSize = selectedVariant?.sizes.find(s => s.stock > 0);
    if (selectedVariant && firstAvailableSize) {
      onAddToCart({ product: { _id: product._id, name: product.name, slug: product.slug.current }, variant: { _key: selectedVariant._key, color: selectedVariant.color, price: selectedVariant.price, image: urlFor(selectedVariant.images[0].asset, 200) }, size: firstAvailableSize, quantity: 1 });
    } else { navigate(`/product/${product.slug.current}`); }
  }

  const initialImage = selectedVariant?.images?.[0];
  const hoverImage = selectedVariant?.images?.[1] || initialImage;
  const currentImage = isHovered ? hoverImage : initialImage;
  const discountPercent = (selectedVariant?.originalPrice && selectedVariant.originalPrice > selectedVariant.price) ? Math.round(((selectedVariant.originalPrice - selectedVariant.price) / selectedVariant.originalPrice) * 100) : 0;

  if (!product || !selectedVariant) return <div className="aspect-[3/4] bg-blue-100 rounded-lg animate-pulse" />;
  
  return (
    <motion.div variants={cardVariants}>
      <div className="group relative flex flex-col bg-white rounded-lg overflow-hidden border border-blue-100 hover:border-blue-200 transition-all duration-300 shadow-md hover:shadow-xl hover:shadow-blue-200/50"
          onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
          <div className="relative w-full aspect-[3/4] overflow-hidden cursor-pointer" onClick={() => navigate(`/product/${product.slug.current}`)}>
              <AnimatePresence mode="wait">
                  <motion.div key={currentImage?._key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-0">
                      <LazyImage src={urlFor(currentImage?.asset)} alt={`${product.name} in ${selectedVariant.color}`} className="w-full h-full object-cover" />
                  </motion.div>
              </AnimatePresence>

              {discountPercent > 0 && ( <div className="absolute top-3 left-3 z-10 bg-pink-500 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow-md">-{discountPercent}%</div> )}
              {!product.isAvailable && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm z-20"><span className="font-semibold text-text-dark tracking-widest uppercase text-sm border-2 border-text-dark/50 px-3 py-1 rounded-sm">Sold Out</span></div>
              )}

              <AnimatePresence>
                {isHovered && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0 p-3 sm:p-4 flex flex-col justify-between bg-black/10 backdrop-blur-sm z-10">
                    <div className="flex justify-between items-center">
                        <p className="text-xs font-semibold uppercase tracking-widest text-pink-500 bg-white/80 px-2 py-1 rounded-full">{product.category.replace(/-/g, ' ')}</p>
                        <button className="flex items-center justify-center w-10 h-10 rounded-full bg-white/80 text-text-dark hover:bg-white transition-colors backdrop-blur-md shadow-lg" onClick={handleAddToCart} disabled={!product.isAvailable}>
                            <ShoppingCart size={18} />
                        </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
          </div>
          <div className="p-3 sm:p-4 bg-white">
              <h3 className="font-semibold text-sm sm:text-base text-text-dark truncate">{product.name}</h3>
              <div className="flex items-baseline gap-2 mt-1 text-sm sm:text-base">
                  {discountPercent > 0 ? ( <><p className="font-semibold text-pink-500">{selectedVariant.price.toFixed(2)} TND</p><p className="text-gray-400 line-through text-xs sm:text-sm">{selectedVariant.originalPrice?.toFixed(2)} TND</p></>
                  ) : ( <p className="font-medium text-text-dark/80">{selectedVariant.price.toFixed(2)} TND</p> )}
              </div>
          </div>
      </div>
    </motion.div>
  );
});
ProductCard.displayName = 'ProductCard';