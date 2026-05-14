
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Product, Review } from '@/components/ProductCatalog';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Heart, ChevronLeft, Star, ShieldCheck, Truck, RefreshCcw, Eye, Share2, ChevronRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import ImageGalleryModal from '@/components/ImageGalleryModal';
import StockBadge from '@/components/StockBadge';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ProductService } from '@/services/productService';

const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  // Use React Query for fetching and caching
  const { data: product, isLoading: loading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      if (!id) throw new Error('No product ID');
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      // Increment view count in background
      supabase.rpc('increment_product_view', { product_id: id }).catch(console.warn);

      return data as Product;
    },
    // Try to find the product in the 'products' list cache first for instant display
    initialData: () => {
      const allProducts = queryClient.getQueryData<Product[]>(['products']);
      return allProducts?.find(p => p.id === id);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!id,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (error) {
      toast.error('Product not found');
      navigate('/');
    }
  }, [error, navigate]);

  // Robust image collection
  const productImages = React.useMemo(() => {
    if (!product) return [];
    const imgs: string[] = [];
    if (product.image) imgs.push(product.image);
    if (product.images && Array.isArray(product.images)) {
      product.images.forEach(img => {
        if (img && !imgs.includes(img)) imgs.push(img);
      });
    }
    return imgs.length > 0 ? imgs : ['https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'];
  }, [product]);

  // NOTE: Auto-slide is DISABLED for ProductDetails as per user request. 
  // User prefers manual navigation on the detail page.

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header activeCategory="all" setActiveCategory={() => {}} />
        <div className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) return null;

  const safeReviews = product.reviews || [];
  const inWishlist = isInWishlist(product.id);
  const isOutOfStock = (product.stock_quantity ?? 100) === 0;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: productImages[0],
        category: product.category,
      });
    }
    toast.success(`Added ${quantity} ${product.name} to cart`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Header activeCategory={product.category} setActiveCategory={() => navigate('/')} />
      
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8 group"
        >
          <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back to Shop</span>
        </button>

        <div className="grid lg:grid-cols-12 gap-12">
          {/* Left Column: Image Gallery */}
          <div className="lg:col-span-7 space-y-6">
            <div className="relative group">
              <div 
                className="relative aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden bg-white dark:bg-gray-900 shadow-2xl border border-border/40 cursor-zoom-in"
                onClick={() => setIsGalleryOpen(true)}
              >
                {/* Single Image View with Smooth Transitions for manual switching */}
                {productImages.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className={cn(
                      "absolute inset-0 w-full h-full object-contain p-8 transition-all duration-500 ease-in-out",
                      idx === selectedImageIndex ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
                    )}
                  />
                ))}
                
                <div className="absolute top-6 left-6">
                  <StockBadge stockQuantity={product.stock_quantity} />
                </div>
                
                <div className="absolute bottom-6 right-6 flex gap-2">
                  <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-md p-3 rounded-full shadow-lg border border-border">
                    <Eye className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </div>

              {/* Side Navigation Buttons (Always available for manual control) */}
              {productImages.length > 1 && (
                <>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedImageIndex(prev => (prev - 1 + productImages.length) % productImages.length); }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-lg transition-opacity hover:scale-110 active:scale-95 z-20"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedImageIndex(prev => (prev + 1) % productImages.length); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-lg transition-opacity hover:scale-110 active:scale-95 z-20"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Navigation */}
            {productImages.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-4 px-2 no-scrollbar">
                {productImages.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={cn(
                      "flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 transition-all bg-white dark:bg-gray-900 shadow-md",
                      idx === selectedImageIndex ? "border-primary scale-110 shadow-primary/20" : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover p-2" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Info */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="px-4 py-1.5 bg-primary/10 text-primary text-xs font-black rounded-full uppercase tracking-widest border border-primary/20">
                  {product.category}
                </span>
                <div className="flex items-center gap-4">
                  <button className="text-muted-foreground hover:text-primary transition-colors p-2 rounded-full hover:bg-slate-100 dark:hover:bg-gray-800">
                    <Share2 className="h-5 w-5" />
                  </button>
                  <button 
                    onClick={() => toggleWishlist(product.id)}
                    className={cn("p-2 rounded-full transition-all", inWishlist ? "text-red-500 bg-red-50 dark:bg-red-900/20" : "text-muted-foreground hover:text-red-500 hover:bg-red-50")}
                  >
                    <Heart className={cn("h-5 w-5", inWishlist && "fill-current")} />
                  </button>
                </div>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1]">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 px-4 py-2 rounded-full border border-amber-200 dark:border-amber-800 shadow-sm">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-black text-amber-700 dark:text-amber-400">{product.rating}</span>
                </div>
                <span className="text-sm font-bold text-muted-foreground">
                  {safeReviews.length} Verified Reviews
                </span>
                <div className="h-4 w-px bg-border hidden sm:block"></div>
                <span className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                  <Eye className="h-4 w-4 text-blue-500" />
                  <span className="text-foreground">{product.views_count || 0}</span> Views
                </span>
              </div>

              <div className="flex items-baseline gap-4 pt-2">
                <p className="text-5xl md:text-6xl font-black text-primary tracking-tighter drop-shadow-sm">
                  ${product.price.toFixed(2)}
                </p>
                {product.stock_quantity && product.stock_quantity <= 5 && (
                  <span className="text-sm font-black text-red-500 animate-bounce bg-red-50 dark:bg-red-950 px-3 py-1 rounded-full">
                    Only {product.stock_quantity} Left!
                  </span>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl shadow-inner border border-border/40">
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 dark:text-gray-400 mb-3">Product Description</h3>
              <p className="text-gray-700 dark:text-gray-200 leading-relaxed text-sm md:text-base font-medium">
                {product.description}
              </p>
            </div>

            <div className="space-y-6 pt-6">
              <div className="flex items-center gap-8">
                <span className="text-sm font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">Quantity</span>
                <div className="flex items-center bg-white dark:bg-gray-800 border-2 border-border/60 rounded-2xl overflow-hidden shadow-md">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-14 w-14 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-none font-bold text-xl text-gray-900 dark:text-white"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={isOutOfStock}
                  >
                    -
                  </Button>
                  <span className="w-20 text-center font-black text-2xl text-gray-900 dark:text-white">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-14 w-14 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-none font-bold text-xl text-gray-900 dark:text-white"
                    onClick={() => setQuantity(Math.min(product.stock_quantity ?? 100, quantity + 1))}
                    disabled={isOutOfStock}
                  >
                    +
                  </Button>
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  onClick={handleAddToCart}
                  className="flex-1 h-18 py-8 rounded-2xl font-black text-2xl shadow-2xl shadow-primary/30 hover:scale-[1.02] active:scale-95 transition-all uppercase tracking-tight"
                  disabled={isOutOfStock}
                >
                  <ShoppingCart className="mr-3 h-8 w-8" />
                  {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 py-10 border-y border-border/60">
              <div className="flex flex-col items-center text-center gap-3">
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-2xl"><ShieldCheck className="h-8 w-8 text-green-500" /></div>
                <span className="text-[10px] font-black uppercase tracking-widest leading-tight text-gray-900 dark:text-white">Safe<br/>Delivery</span>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-2xl"><Truck className="h-8 w-8 text-blue-500" /></div>
                <span className="text-[10px] font-black uppercase tracking-widest leading-tight text-gray-900 dark:text-white">Fast<br/>Shipping</span>
              </div>
              <div className="flex flex-col items-center text-center gap-3">
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-2xl"><RefreshCcw className="h-8 w-8 text-orange-500" /></div>
                <span className="text-[10px] font-black uppercase tracking-widest leading-tight text-gray-900 dark:text-white">Easy<br/>Returns</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <section className="mt-24 space-y-12">
          <div className="flex items-center justify-between border-b-2 border-border pb-8">
            <h2 className="text-4xl font-black tracking-tight text-gray-900 dark:text-white">Customer Feedback</h2>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="flex text-yellow-400 gap-0.5">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className={cn("h-5 w-5", i < Math.floor(product.rating) ? "fill-current" : "text-slate-200")} />
                  ))}
                </div>
                <p className="text-sm font-black mt-1 uppercase tracking-widest text-gray-900 dark:text-white">{product.rating} / 5.0 Rating</p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {safeReviews.length > 0 ? (
              safeReviews.map((review) => (
                <div key={review.id} className="bg-white dark:bg-gray-900 p-8 rounded-3xl border border-border/60 shadow-xl hover:shadow-2xl transition-all space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center font-black text-white text-xl shadow-lg shadow-primary/20">
                        {review.customerName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-black text-base text-gray-900 dark:text-white">{review.customerName}</p>
                        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-[0.2em]">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex text-yellow-400 gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={cn("h-4 w-4", i < review.rating ? "fill-current" : "text-slate-200")} />
                      ))}
                    </div>
                  </div>
                  <div className="relative">
                    <span className="absolute -top-4 -left-2 text-6xl text-primary/10 font-serif leading-none">“</span>
                    <p className="text-gray-700 dark:text-gray-200 leading-relaxed italic text-sm md:text-base relative z-10 pl-2">
                      {review.comment}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 bg-white/50 dark:bg-gray-900/50 rounded-[3rem] border-2 border-dashed border-border/60 backdrop-blur-sm">
                <div className="text-6xl mb-4">⭐</div>
                <h3 className="text-xl font-black mb-2 text-gray-900 dark:text-white">No Reviews Yet</h3>
                <p className="text-gray-600 dark:text-gray-400 font-medium">Be the first one to share your experience with this product!</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      <ImageGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        images={productImages}
        initialIndex={selectedImageIndex}
        productName={product.name}
      />
    </div>
  );
};

export default ProductDetails;
