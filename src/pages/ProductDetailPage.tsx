import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { ShoppingCart, Check, ChevronRight as BreadcrumbArrow, Ruler, Truck, Shield, RotateCcw, ChevronLeft,Heart , ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { client } from '../lib/sanity';
import imageUrlBuilder from '@sanity/image-url';
import { SEOHead } from '../components/SEOHead';
import { LazyImage } from '../components/LazyImage';
// THE FIX: Import types from the central `types.ts` file
import { Product, ProductVariant } from '../types';

const builder = imageUrlBuilder(client);
function urlFor(source: any, width: number = 1200, height?: number) { 
  if (!source) return '';
  let image = builder.image(source).width(width).auto('format').quality(90);
  if (height) return image.height(height).url();
  return image.url();
}

// --- Animation Variants ---
const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } } };
const imageSwipeVariants = { enter: (direction: number) => ({ x: direction > 0 ? '100%' : '-100%', opacity: 0 }), center: { zIndex: 1, x: 0, opacity: 1 }, exit: (direction: number) => ({ zIndex: 0, x: direction < 0 ? '100%' : '-100%', opacity: 0 }) };

// --- Re-skinned Helper Components ---
const ProductFeatures: React.FC = () => {
  const features = [
    { icon: Truck, title: 'Reliable Shipping', description: 'Across Tunisia' },
    { icon: Heart, title: 'Unique Design', description: 'Exclusive art you won\'t find anywhere else' },
    { icon: Shield, title: 'Official Goods', description: 'Authenticity guaranteed' }
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 p-6 bg-white/60 rounded-lg border border-blue-200/50 shadow-lg shadow-blue-200/30">
      {features.map((feature, index) => (
        <div key={index} className="flex items-center gap-3">
          <div className="p-2 bg-pink-100 rounded-lg"><feature.icon className="w-5 h-5 text-pink-500" /></div>
          <div><p className="font-semibold text-sm">{feature.title}</p><p className="text-xs text-text-dark/70">{feature.description}</p></div>
        </div>
      ))}
    </div>
  );
};

const ProductDetailSkeleton = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 animate-pulse">
        <div className="w-2/3 h-4 bg-blue-200 rounded mb-12"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div className="space-y-4"><div className="aspect-[4/5] bg-blue-100 rounded-lg"></div></div>
            <div className="space-y-8"><div className="w-1/4 h-4 bg-blue-200 rounded"></div><div className="w-3/4 h-12 bg-blue-200 rounded"></div><div className="w-1/2 h-8 bg-blue-200 rounded"></div><div className="h-20 bg-blue-100 rounded-lg"></div><div className="h-14 bg-blue-200 rounded-lg"></div></div>
        </div>
    </div>
);


const ProductDetailPage: React.FC<{ addToCart: (payload: any) => void; }> = ({ addToCart }) => {
    const { slug } = useParams<{ slug: string }>();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [activeInfoTab, setActiveInfoTab] = useState<'description' | 'details'>('description');
    const [[imageIndex, direction], setImageIndex] = useState([0, 0]);
    const [quantity, setQuantity] = useState(1);
    
    useEffect(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const fetchProduct = async () => {
        if (!slug) { setError('Invalid product identifier.'); setLoading(false); return; }
        try {
          const query = `*[_type == "product" && slug.current == $slug][0]{ _id, name, slug, description, category, details, variants[]{ _key, color, colorHex, price, originalPrice, sizes[]{size, stock}, images[]{_key, asset} } }`;
          const productData = await client.fetch<Product>(query, { slug });
          if (!productData?.variants?.length) { setError('Product not found or is incomplete.'); } 
          else {
            setProduct(productData);
            const firstVariant = productData.variants[0];
            setSelectedVariant(firstVariant);
            setSelectedSize(firstVariant.sizes.find(s => s.stock > 0)?.size || null);
          }
        } catch (err) { console.error('Error fetching product:', err); setError('Failed to load product details.'); } 
        finally { setLoading(false); }
      };
      fetchProduct();
    }, [slug]);
  
    const handleVariantSelect = (variant: ProductVariant) => {
      setSelectedVariant(variant);
      setSelectedSize(variant.sizes.find(s => s.stock > 0)?.size || null);
      setImageIndex([0, 0]);
    };
  
    const handleAddToCart = useCallback(() => {
        if (!product || !selectedVariant || !selectedSize) { toast.error('Please select a color and size.'); return; }
        const sizeInfo = selectedVariant.sizes.find(s => s.size === selectedSize);
        if (!sizeInfo || sizeInfo.stock <= 0) { toast.error('This size is out of stock.'); return; }
        addToCart({ product: { _id: product._id, name: product.name, slug: product.slug.current }, variant: { _key: selectedVariant._key, color: selectedVariant.color, price: selectedVariant.price, image: urlFor(selectedVariant.images[0].asset, 200) }, size: sizeInfo, quantity });
    }, [product, selectedVariant, selectedSize, quantity, addToCart]);

    const paginate = (newDirection: number) => {
        const imageCount = selectedVariant?.images.length || 1;
        setImageIndex([(imageIndex + newDirection + imageCount) % imageCount, newDirection]);
    };
    
    if (loading) return <ProductDetailSkeleton />;
    if (error || !product || !selectedVariant) return (
      <div className="min-h-screen flex items-center justify-center bg-background text-center p-8"><div><h2 className="text-2xl font-bold text-pink-500 mb-4">Oops!</h2><p className="text-gray-600 mb-6">{error || 'Could not load product data.'}</p><Link to="/collection" className="btn-primary">Back to Shop</Link></div></div>
    );

    const isAvailable = selectedVariant.sizes.some(s => s.stock > 0);
    const discountPercent = selectedVariant.originalPrice && selectedVariant.originalPrice > selectedVariant.price ? Math.round(((selectedVariant.originalPrice - selectedVariant.price) / selectedVariant.originalPrice) * 100) : 0;
    const currentImages = selectedVariant.images;
    
    return (
      <div className="min-h-screen bg-background text-text-dark pt-8 overflow-x-hidden">
        <SEOHead title={`${product.name} | K-Pop Universe`} description={product.description || ''} price={selectedVariant.price} availability={isAvailable ? 'in_stock' : 'out_of_stock'} image={urlFor(currentImages[0]?.asset)}/>
        
        <motion.div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" variants={containerVariants} initial="hidden" animate="visible">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 lg:items-start gap-x-12 lg:gap-x-16 gap-y-10">
            <motion.div variants={itemVariants} className="lg:sticky top-28">
              <div className="relative aspect-[4/5] bg-blue-100 rounded-lg overflow-hidden shadow-lg shadow-blue-200/50">
                {discountPercent > 0 && <div className="absolute top-4 left-4 z-10 bg-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">SALE -{discountPercent}%</div>}
                <AnimatePresence initial={false} custom={direction}>
                    <motion.div key={imageIndex} className="absolute inset-0" custom={direction} variants={imageSwipeVariants} initial="enter" animate="center" exit="exit" transition={{ x: { type: "spring", stiffness: 300, damping: 30 }}}>
                      <LazyImage src={urlFor(currentImages[imageIndex]?.asset)} alt={`${product.name} - ${selectedVariant.color}`} className="w-full h-full object-cover"/>
                    </motion.div>
                </AnimatePresence>
                <button onClick={() => paginate(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/50 backdrop-blur-sm rounded-full text-text-dark hover:bg-white/70 transition-colors shadow-md"><ChevronLeft size={24}/></button>
                <button onClick={() => paginate(1)} className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/50 backdrop-blur-sm rounded-full text-text-dark hover:bg-white/70 transition-colors shadow-md"><ChevronRight size={24}/></button>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="flex flex-col">
              <p className="text-sm uppercase tracking-widest text-gray-500">{product.category.replace('-', ' ')}</p>
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold uppercase my-2 break-words">{product.name}</h1>
              <div className="font-display text-4xl font-extrabold text-text-dark flex items-baseline gap-4">
                  <span>{selectedVariant.price.toFixed(2)} TND</span>
                  {discountPercent > 0 && <span className="text-2xl text-gray-400 line-through">{selectedVariant.originalPrice?.toFixed(2)} TND</span>}
              </div>
              <div className="h-px bg-blue-200 my-8"></div>
              
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-600">Color: <span className="text-text-dark font-semibold">{selectedVariant.color}</span></label>
                    <div className="flex flex-wrap gap-3">
                        {product.variants.map(variant => {
                            const isSelected = selectedVariant._key === variant._key;
                            return (
                                <motion.button key={variant._key} onClick={() => handleVariantSelect(variant)}
                                  className={`relative w-9 h-9 rounded-full border transition-all duration-200 shadow-md hover:-translate-y-0.5 hover:shadow-lg focus:outline-none`}
                                  style={{ backgroundColor: variant.colorHex || '#FFF', borderColor: isSelected ? 'rgba(236, 72, 153, 0.7)' : 'rgba(0, 0, 0, 0.1)', boxShadow: isSelected ? `0 0 10px 1px rgba(236, 72, 153, 0.4)` : '' }} 
                                  aria-label={`Select ${variant.color} color`} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                                  <div className="absolute inset-0 rounded-full shadow-[inset_0_1px_3px_rgba(0,0,0,0.1)]"></div>
                                  <AnimatePresence>
                                  {isSelected && (
                                    <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                                      transition={{ type: 'spring', stiffness: 400, damping: 20 }} className="absolute inset-0 flex items-center justify-center">
                                      <Check size={16} className="text-white" style={{filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.4))'}} />
                                    </motion.div>
                                  )}
                                  </AnimatePresence>
                                </motion.button>
                            );
                        })}
                    </div>
                </div>
                <div className="space-y-3">
                    <div className="flex items-center justify-between"><label className="text-sm font-medium text-gray-600">Size</label></div>
                    <div className="flex flex-wrap gap-2">
                        {selectedVariant.sizes.map(({ size, stock }) => (
                          <button key={size} onClick={() => setSelectedSize(size)} disabled={stock === 0}
                            className={`relative px-4 py-2 rounded-md border text-sm font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${selectedSize === size ? 'bg-text-dark text-white border-text-dark' : 'border-blue-300 text-text-dark/80 hover:border-blue-500 hover:bg-blue-50'}`}>
                            {size}
                            {stock <= 5 && stock > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 rounded-full border-2 border-background" title={`Only ${stock} left!`} />}
                          </button>
                        ))}
                    </div>
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-medium text-gray-600">Quantity</label>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center bg-blue-100/70 border border-blue-200 rounded-md">
                      <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 text-text-dark hover:bg-blue-200 transition-colors" disabled={quantity <= 1}>-</button>
                      <span className="px-4 py-2 text-text-dark tabular-nums text-sm font-medium min-w-[3rem] text-center">{quantity}</span>
                      <button onClick={() => setQuantity(quantity + 1)} className="px-3 py-2 text-text-dark hover:bg-blue-200 transition-colors">+</button>
                    </div>
                    {selectedSize && <span className="text-sm text-gray-500">{selectedVariant.sizes.find(s => s.size === selectedSize)?.stock} available</span>}
                  </div>
                </div>
              </div>

              <div className="mt-10">
                  <button onClick={handleAddToCart} disabled={!isAvailable || !selectedSize} className="btn-primary w-full !py-4 text-lg">
                      <ShoppingCart size={20} className="mr-3" />
                      <span>{!isAvailable ? 'Sold Out' : !selectedSize ? 'Select a Size' : `Add ${quantity} to Bag`}</span>
                  </button>
              </div>

              <ProductFeatures />
            </motion.div>
          </div>
        </motion.div>
      </div>
    );
};

export default ProductDetailPage;