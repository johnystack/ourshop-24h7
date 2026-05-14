
import React, { useState, useEffect } from 'react';
import { ShoppingCart, Heart, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Product, Review } from './ProductCatalog';
import ReviewModal from './ReviewModal';
import StockBadge from './StockBadge';
import { cn } from '@/lib/utils';
import { supabase } from '../integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
  onUpdateReviews: (productId: string, reviews: Review[]) => void;
  onQuickView?: () => void;
  onViewImage?: (index: number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onUpdateReviews, onQuickView, onViewImage }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const navigate = useNavigate();

  // Robust image collection
  const productImages = React.useMemo(() => {
    const imgs: string[] = [];
    if (product.image) imgs.push(product.image);
    if (product.images && Array.isArray(product.images)) {
      product.images.forEach(img => {
        if (img && !imgs.includes(img)) imgs.push(img);
      });
    }
    return imgs.length > 0 ? imgs : ['https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'];
  }, [product.image, product.images]);

  const [isHovered, setIsHovered] = useState(false);

  // Always-on Auto-slide effect (Modern Marketplace style)
  useEffect(() => {
    if (productImages.length <= 1 || !isHovered) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % productImages.length);
    }, 2000); // 2 seconds per image when hovering

    return () => clearInterval(interval);
  }, [productImages.length, isHovered]);

  const inWishlist = isInWishlist(product.id);
  const isOutOfStock = (product.stock_quantity ?? 100) === 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: productImages[0],
      category: product.category
    });
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={cn('text-[10px]', i < Math.floor(rating) ? 'text-yellow-500' : 'text-slate-300')}>
        ★
      </span>
    ));
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'groceries': return '🥬';
      case 'kitchen': return '🍳';
      case 'electronics': return '📱';
      case 'appliances': return '🏠';
      case 'clothing': return '👕';
      case 'cosmetics': return '💄';
      default: return '🛍️';
    }
  };

  const handleProductClick = () => {
    navigate(`/product/${product.id}`);
  };

  const handleQuickView = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onQuickView) {
      onQuickView();
      try {
        await supabase.rpc('increment_product_view', { product_id: product.id });
      } catch (err) {
        console.error('Failed to increment view:', err);
      }
    }
  };

  return (
    <>
      <div 
        className="group relative bg-white dark:bg-gray-950 rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-500 overflow-hidden border border-border/40 hover:border-primary/40 flex flex-col h-full cursor-pointer"
        onClick={handleProductClick}
      >
        {/* Image Container with Slider */}
        <div 
          className="relative aspect-square overflow-hidden bg-muted"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {productImages.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`${product.name} ${idx + 1}`}
              loading={idx === 0 ? "eager" : "lazy"}
              className={cn(
                "absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-in-out",
                idx === currentImageIndex ? "opacity-100 scale-100" : "opacity-0 scale-110"
              )}
              onError={(e) => {
                e.currentTarget.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';
              }}
            />
          ))}

          {/* Slider Indicators (Dots) */}
          {productImages.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
              {productImages.map((_, idx) => (
                <div 
                  key={idx} 
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-500 shadow-sm",
                    idx === currentImageIndex ? "w-6 bg-primary" : "w-1.5 bg-white/60"
                  )}
                />
              ))}
            </div>
          )}

          {/* Action Overlay */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <button
              onClick={handleQuickView}
              className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-md text-gray-900 dark:text-gray-100 p-2.5 rounded-full hover:bg-primary hover:text-white transition-all shadow-lg transform translate-y-4 group-hover:translate-y-0 duration-300"
              title="Quick Details"
            >
              <Eye size={16} />
            </button>
          </div>

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-lg px-2 py-1 text-[10px] font-bold shadow-sm border border-border/50 flex items-center gap-1.5">
              <span>{getCategoryIcon(product.category)}</span>
              <span className="capitalize text-gray-700 dark:text-gray-300">{product.category}</span>
            </div>
          </div>

          <div className="absolute top-3 right-3">
            <StockBadge stockQuantity={product.stock_quantity} />
          </div>

          {/* Wishlist Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            className={cn(
              "absolute bottom-3 right-3 z-20 p-2.5 rounded-xl shadow-lg transition-all duration-300 backdrop-blur-md transform",
              inWishlist 
                ? "bg-red-500 text-white scale-110" 
                : "bg-white/80 dark:bg-gray-800/80 text-gray-400 hover:text-red-500 hover:scale-110"
            )}
          >
            <Heart size={18} className={cn(inWishlist && "fill-current")} />
          </button>
        </div>

        {/* Product Info */}
        <div className="p-4 flex flex-col flex-grow bg-white dark:bg-gray-950">
          <div className="flex-grow space-y-1">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-tight line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>

            <div className="flex items-center gap-1.5">
              <div className="flex text-yellow-500">
                {renderStars(product.rating)}
              </div>
              <span className="text-[10px] text-gray-500 dark:text-gray-300 font-bold">
                {product.rating.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-lg font-black text-primary dark:text-purple-400 tracking-tighter">
                  ${product.price.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full">
                <Eye size={10} className="text-blue-500" />
                {product.views_count || 0}
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={cn(
                "h-11 w-full rounded-xl transition-all duration-300 flex items-center justify-center gap-2 font-black text-xs uppercase tracking-wider",
                isOutOfStock 
                  ? 'bg-muted text-muted-foreground cursor-not-allowed' 
                  : `bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 shadow-xl shadow-primary/10 hover:shadow-primary/20`
              )}
            >
              <ShoppingCart size={16} />
              <span>{isOutOfStock ? 'Sold Out' : 'Add to Cart'}</span>
            </button>
          </div>
        </div>
      </div>

      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        product={product}
        onUpdateReviews={onUpdateReviews}
      />
    </>
  );
};

export default ProductCard;
