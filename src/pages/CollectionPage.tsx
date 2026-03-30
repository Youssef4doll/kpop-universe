import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Feather, Droplet, Sun } from 'lucide-react';
import { client } from '../lib/sanity';
import { SEOHead } from '../components/SEOHead';
import { LazyImage } from '../components/LazyImage';
import imageUrlBuilder from '@sanity/image-url';
import { ProductGridSkeleton } from '../components/ProductCardSkeleton';

const builder = imageUrlBuilder(client);
function urlFor(source: any) {
  return source ? builder.image(source).width(1200).auto('format').quality(85).url() : '';
}

// A new, simplified interface for our showcase product
interface ShowcaseProduct {
  _id: string;
  name: string;
  slug: { current: string };
  description: string;
  images: Array<{ _key:string; asset: any }>; // We need the full image gallery
  price: number;
}

// New component for highlighting features
const FeatureHighlight: React.FC<{ icon: React.ElementType, title: string, children: React.ReactNode }> = ({ icon: Icon, title, children }) => (
    <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center">
            <Icon className="w-6 h-6 text-pink-500" />
        </div>
        <div>
            <h3 className="text-lg font-bold text-text-dark">{title}</h3>
            <p className="text-text-dark/70 mt-1">{children}</p>
        </div>
    </div>
);

const CollectionPage: React.FC = () => {
  const navigate = useNavigate();
  const [product, setProduct] = useState<ShowcaseProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShowcaseProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // THE FIX: This query now fetches ONE specific product by its slug.
      // IMPORTANT: You must have a product in Sanity with the slug "universe-hoodie".
      const query = `*[_type=="product" && slug.current == "universe-hoodie"][0]{
        _id,
        name,
        slug,
        "description": variants[0].sizes[0].details, // Example of getting details
        "images": variants[0].images,
        "price": variants[0].price
      }`;
      const data = await client.fetch<ShowcaseProduct>(query);

      if (data) {
        setProduct(data);
      } else {
        setError("The showcase product could not be found. Make sure it exists and its slug is 'universe-hoodie'.");
      }
    } catch (err) {
      console.error("Failed to fetch showcase product:", err);
      setError("An error occurred while fetching the product data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShowcaseProduct();
  }, [fetchShowcaseProduct]);

  if (loading) {
    // We can reuse the skeleton but simplified for a landing page
    return (
        <div className="min-h-screen bg-background p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="w-3/4 h-12 bg-blue-200 rounded-lg animate-pulse"></div>
                <div className="w-full h-96 bg-blue-100 rounded-xl animate-pulse"></div>
                <div className="w-full h-24 bg-blue-100 rounded-xl animate-pulse"></div>
            </div>
        </div>
    );
  }
  
  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center p-8">
        <div>
            <h2 className="text-2xl font-bold text-pink-500 mb-4">Loading Error</h2>
            <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const primaryImage = product.images?.[0];
  const galleryImages = product.images?.slice(1);

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="min-h-screen bg-background text-text-dark overflow-x-hidden">
      <SEOHead title="The Universe Hoodie | K-Pop Universe Collection" description="Discover our flagship product, the Universe Hoodie. Premium quality, comfort, and style for the ultimate fan." />
      
      {/* --- Hero Section --- */}
      <div className="relative pt-24 pb-16">
        <div className="absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,_rgba(255,133,193,0.15),_transparent_80%)] -z-10" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: 'easeOut' }}>
            <span className="font-semibold text-pink-500 uppercase tracking-wider">Flagship Product</span>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold uppercase mt-4">
              The Universe <br/> Hoodie
            </h1>
            <p className="mt-6 text-lg text-text-dark/70 max-w-md">
              Crafted for ultimate comfort and iconic style. This is more than merch—it's your new favorite everyday essential.
            </p>
            <button 
              onClick={() => navigate(`/product/${product.slug.current}`)}
              className="btn-primary group mt-8 !text-lg !px-8 !py-4"
            >
              <span>View Details & Buy</span>
              <ArrowRight className="ml-2 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}>
            {primaryImage && (
              <div className="aspect-square bg-blue-100 rounded-xl shadow-2xl shadow-blue-300/50 overflow-hidden">
                <LazyImage src={urlFor(primaryImage.asset)} alt={product.name} className="w-full h-full object-cover" />
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* --- Details Section --- */}
      <div className="py-16 bg-white/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-12">
            <FeatureHighlight icon={Feather} title="Ultra-Soft Fabric">A premium cotton-poly blend that feels incredibly soft, breathable, and cozy.</FeatureHighlight>
            <FeatureHighlight icon={Droplet} title="Vibrant Print">High-density puff print that's durable, detailed, and stands out in a crowd.</FeatureHighlight>
            <FeatureHighlight icon={Sun} title="Relaxed Fit">A modern, slightly oversized fit designed for all-day comfort and easy layering.</FeatureHighlight>
        </div>
      </div>
      
      {/* --- Photo Gallery Section --- */}
      <div className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-4xl md:text-5xl font-bold uppercase mb-12">As Seen On...</h2>
            {galleryImages && galleryImages.length > 0 ? (
                <motion.div 
                    className="grid grid-cols-2 md:grid-cols-4 gap-4"
                    initial="hidden" whileInView="visible"
                    variants={{
                        visible: { transition: { staggerChildren: 0.1 } }
                    }}
                >
                    {galleryImages.map((image) => (
                        <motion.div 
                            key={image._key} 
                            className="aspect-[4/5] bg-blue-100 rounded-xl overflow-hidden shadow-lg shadow-blue-200/40"
                            variants={{
                                hidden: { opacity: 0, y: 30 },
                                visible: { opacity: 1, y: 0 }
                            }}
                            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                        >
                             <LazyImage src={urlFor(image.asset)} alt="Hoodie photoshoot" className="w-full h-full object-cover"/>
                        </motion.div>
                    ))}
                </motion.div>
            ) : (
                <p className="text-text-dark/70">More photoshoot images coming soon!</p>
            )}
        </div>
      </div>
    </motion.div>
  );
};

export default CollectionPage;