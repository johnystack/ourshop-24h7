
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Heart, ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { Product, Review } from './ProductCatalog';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import ImageGalleryModal from './ImageGalleryModal';
import { cn } from '@/lib/utils';

interface ProductQuickViewProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenReviews: () => void;
}

const ProductQuickView: React.FC<ProductQuickViewProps> = ({
  product,
  isOpen,
  onClose,
  onOpenReviews,
}) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  if (!product) return null;

  const productImages = product.images && product.images.length > 0
    ? product.images
    : product.image
      ? [product.image]
      : ['https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'];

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
    onClose();
  };

  const nextImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedImageIndex((prev) => (prev + 1) % productImages.length);
  };

  const prevImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSelectedImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length);
  };

  const getStockStatus = () => {
    const stock = product.stock_quantity ?? 100;
    if (stock === 0) return { label: 'Out of Stock', color: 'bg-destructive text-destructive-foreground' };
    if (stock <= 5) return { label: `Only ${stock} left`, color: 'bg-orange-500 text-white' };
    if (stock <= 20) return { label: 'Low Stock', color: 'bg-yellow-500 text-gray-900' };
    return { label: 'In Stock', color: 'bg-green-500 text-white' };
  };

  const stockStatus = getStockStatus();
  const inWishlist = isInWishlist(product.id);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 sm:p-6 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>{product.name}</DialogTitle>
          </DialogHeader>
          
          <div className="grid md:grid-cols-2 gap-0 sm:gap-8">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div 
                className="relative aspect-square overflow-hidden bg-muted group cursor-zoom-in"
                onClick={() => setIsGalleryOpen(true)}
              >
                <img
                  src={productImages[selectedImageIndex]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';
                  }}
                />
                
                {/* Maximize Icon Overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/10">
                  <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-md p-3 rounded-full shadow-lg">
                    <Maximize2 className="h-6 w-6 text-primary" />
                  </div>
                </div>

                {productImages.length > 1 && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 backdrop-blur-sm shadow-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 dark:bg-gray-800/80 hover:bg-white dark:hover:bg-gray-700 backdrop-blur-sm shadow-sm rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                    >
                      <ChevronRight className="h-5 w-5" />
                    </Button>
                  </>
                )}
                
                <span className={cn('absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold shadow-md tracking-wide', stockStatus.color)}>
                  {stockStatus.label}
                </span>
              </div>
              
              {/* Thumbnail Gallery */}
              {productImages.length > 1 && (
                <div className="flex gap-2 px-4 sm:px-0 overflow-x-auto pb-2 scrollbar-hide">
                  {productImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={cn(
                        'flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all',
                        idx === selectedImageIndex ? 'border-primary scale-105 shadow-md' : 'border-transparent opacity-60 hover:opacity-100'
                      )}
                    >
                      <img
                        src={img}
                        alt={`${product.name} ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="p-6 sm:p-0 space-y-6 flex flex-col justify-center">
              <div>
                <span className="text-xs font-bold text-primary uppercase tracking-widest mb-2 block">{product.category}</span>
                <h2 className="text-3xl font-black text-foreground tracking-tight leading-tight">{product.name}</h2>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex text-yellow-400">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className={cn('text-xl', i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-slate-200')}>
                      ★
                    </span>
                  ))}
                </div>
                <button
                  onClick={onOpenReviews}
                  className="text-sm font-bold text-muted-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
                >
                  {product.reviews.length} Verified Reviews
                </button>
              </div>

              <p className="text-4xl font-black text-primary tracking-tighter">
                {product.price.toFixed(2)} <span className="text-lg font-bold">AED</span>
              </p>

              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-border/40">
                <p className="text-muted-foreground text-sm leading-relaxed line-clamp-4">
                  {product.description}
                </p>
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center gap-6">
                <span className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Quantity</span>
                <div className="flex items-center bg-white dark:bg-gray-800 border-2 rounded-xl overflow-hidden">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-none"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={(product.stock_quantity ?? 100) === 0}
                  >
                    -
                  </Button>
                  <span className="w-12 text-center font-bold text-lg">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 hover:bg-slate-100 dark:hover:bg-gray-700 rounded-none"
                    onClick={() => setQuantity(Math.min(product.stock_quantity ?? 100, quantity + 1))}
                    disabled={(product.stock_quantity ?? 100) === 0}
                  >
                    +
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button
                  onClick={handleAddToCart}
                  className="flex-1 h-14 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
                  disabled={(product.stock_quantity ?? 100) === 0}
                >
                  <ShoppingCart className="mr-2 h-6 w-6" />
                  Add to Cart
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => toggleWishlist(product.id)}
                  className={cn(
                    'h-14 w-14 rounded-2xl border-2 transition-all hover:scale-[1.02] active:scale-95',
                    inWishlist ? 'text-destructive border-destructive bg-destructive/5' : 'hover:text-red-500 hover:border-red-500'
                  )}
                >
                  <Heart className={cn('h-6 w-6', inWishlist && 'fill-current')} />
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ImageGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        images={productImages}
        initialIndex={selectedImageIndex}
        productName={product.name}
      />
    </>
  );
};

export default ProductQuickView;
