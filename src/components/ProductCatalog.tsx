
import React, { useState, useMemo, useEffect } from 'react';
import ProductCard from './ProductCard';
import ProductSearch, { SearchFilters } from './ProductSearch';
import ProductQuickView from './ProductQuickView';
import ReviewModal from './ReviewModal';
import ImageGalleryModal from './ImageGalleryModal';
import { cn } from '@/lib/utils';
import { useSupabaseRealtime } from '../hooks/useSupabaseRealtime';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ProductService } from '@/services/productService';
import { ProductCardSkeleton } from './Skeletons';
import { supabase } from '@/integrations/supabase/client';

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  images?: string[];
  category: 'groceries' | 'kitchen' | 'electronics' | 'appliances' | 'clothing' | 'cosmetics';
  rating: number;
  reviews: Review[];
  description: string;
  stock_quantity?: number;
  views_count?: number;
  wishlist_count?: number;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

interface ProductCatalogProps {
  activeCategory: string;
  setActiveCategory: (category: any) => void;
}

const MemoizedProductCard = React.memo(ProductCard);

const ProductCatalog: React.FC<ProductCatalogProps> = ({ activeCategory, setActiveCategory }) => {
  const queryClient = useQueryClient();
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [reviewProduct, setReviewProduct] = useState<Product | null>(null);
  const [galleryState, setGalleryState] = useState<{ product: Product | null; initialIndex: number }>({
    product: null,
    initialIndex: 0,
  });
  
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    minPrice: 0,
    maxPrice: 10000,
    minRating: 0,
    sortBy: 'newest',
    inStock: false,
  });

  // Try to get cached products from localStorage for instant initial display
  const cachedProducts = useMemo(() => {
    try {
      const saved = localStorage.getItem('cached_products');
      return saved ? JSON.parse(saved) : undefined;
    } catch (e) {
      return undefined;
    }
  }, []);

  // Use React Query for initial data and caching
  const { data: initialProducts = [], isLoading, error } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const products = await ProductService.getProducts();
      // Persist to localStorage for next time
      if (products && products.length > 0) {
        localStorage.setItem('cached_products', JSON.stringify(products));
      }
      return products;
    },
    initialData: cachedProducts,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Subscribe to real-time changes and update the cache
  useEffect(() => {
    const channel = supabase
      .channel('products-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          // Invalidate and refetch
          queryClient.invalidateQueries({ queryKey: ['products'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  const products = initialProducts;

  // Calculate max price for filter slider
  const maxProductPrice = useMemo(() => {
    if (products.length === 0) return 10000;
    return Math.ceil(Math.max(...products.map(p => p.price)) / 100) * 100;
  }, [products]);

  // Update max price filter when products load
  useMemo(() => {
    if (filters.maxPrice === 10000 && maxProductPrice > 0) {
      setFilters(prev => ({ ...prev, maxPrice: maxProductPrice }));
    }
  }, [maxProductPrice]);

  // Apply all filters and sorting
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Category filter
    if (activeCategory !== 'all') {
      result = result.filter(p => p.category === activeCategory);
    }

    // Search query
    if (filters.query) {
      const query = filters.query.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
      );
    }

    // Price range
    result = result.filter(p => p.price >= filters.minPrice && p.price <= filters.maxPrice);

    // Rating filter
    if (filters.minRating > 0) {
      result = result.filter(p => p.rating >= filters.minRating);
    }

    // In stock filter
    if (filters.inStock) {
      result = result.filter(p => (p.stock_quantity ?? 100) > 0);
    }

    // Sorting
    switch (filters.sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
      default:
        // Keep original order (newest first from DB)
        break;
    }

    return result;
  }, [products, activeCategory, filters]);

  const handleQuickView = (product: Product) => {
    setQuickViewProduct(product);
  };

  const handleViewImage = (product: Product, index: number) => {
    setGalleryState({ product, initialIndex: index });
  };

  const handleOpenReviews = () => {
    if (quickViewProduct) {
      setReviewProduct(quickViewProduct);
      setQuickViewProduct(null);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-background min-h-screen">
      {/* Sticky Container for Navigation and Search */}
      <div className="sticky top-[64px] md:top-[72px] lg:top-[88px] z-40 space-y-0">
        {/* Categories Navigation Bar - Desktop Only */}
        <nav className="hidden md:block bg-card/80 backdrop-blur-md shadow-sm border-b border-border/40">
          <div className="container mx-auto px-4 py-3">
            <div className="flex flex-wrap justify-center gap-2 md:gap-4">
              {[
                { key: 'all', label: 'All Products', emoji: '🛍️', color: 'bg-violet-500' },
                { key: 'groceries', label: 'Groceries', emoji: '🥬', color: 'bg-emerald-500' },
                { key: 'kitchen', label: 'Kitchen', emoji: '🍳', color: 'bg-orange-500' },
                { key: 'electronics', label: 'Electronics', emoji: '📱', color: 'bg-blue-500' },
                { key: 'appliances', label: 'Appliances', emoji: '🏠', color: 'bg-indigo-500' },
                { key: 'clothing', label: 'Clothing', emoji: '👕', color: 'bg-pink-500' },
                { key: 'cosmetics', label: 'Cosmetics', emoji: '💄', color: 'bg-rose-500' }
              ].map(({ key, label, emoji, color }) => (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key as any)}
                  className={cn(
                    "px-4 py-2 rounded-full font-semibold transition-all duration-300 flex items-center space-x-2 text-sm border-2",
                    activeCategory === key
                      ? `${color} text-white border-transparent shadow-md transform scale-105`
                      : "bg-background text-muted-foreground border-border/50 hover:border-primary/30 hover:text-foreground"
                  )}
                >
                  <span>{emoji}</span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* Search & Filters - Sticky on ALL devices */}
        <section className="px-2 md:px-4 py-2 bg-white/60 dark:bg-gray-900/60 backdrop-blur-xl border-b border-border/10 shadow-sm">
          <div className="container mx-auto">
            <ProductSearch
              filters={filters}
              onFiltersChange={setFilters}
              maxProductPrice={maxProductPrice}
            />
          </div>
        </section>
      </div>

      {error && products.length === 0 && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mx-4 mt-4 rounded">
          <p className="font-medium">Failed to load live products</p>
          <p className="text-sm">Please check your internet connection or try again later.</p>
        </div>
      )}

      {/* Products Section */}
      <section className="px-4 md:px-6 pb-12 mt-6">
        <div className="container mx-auto max-w-7xl">
          <div className="flex items-end justify-between mb-8 px-2 border-b border-border/20 pb-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-foreground">
                {activeCategory === 'all' ? 'Featured Collection' : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Discover our curated selection of {isLoading ? '...' : filteredProducts.length} premium products
              </p>
            </div>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-2 md:gap-4 justify-items-center">
              {[...Array(16)].map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-24 bg-card/50 rounded-3xl border border-dashed border-border">
              <div className="text-7xl mb-6">🔍</div>
              <p className="text-2xl font-bold text-foreground">No matches found</p>
              <p className="text-muted-foreground mt-2">Try adjusting your filters or search terms</p>
              <button 
                onClick={() => setFilters({ query: '', minPrice: 0, maxPrice: maxProductPrice, minRating: 0, sortBy: 'newest', inStock: false })}
                className="mt-6 text-primary font-semibold hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-2 md:gap-4 justify-items-center">
              {filteredProducts.map(product => (
                <div key={product.id} className="w-full">
                  <MemoizedProductCard 
                    product={product}
                    onUpdateReviews={(productId, reviews) => {
                      console.log('Reviews updated for product:', productId);
                    }}
                    onQuickView={() => handleQuickView(product)}
                    onViewImage={(index) => handleViewImage(product, index)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick View Modal */}
      <ProductQuickView
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onOpenReviews={handleOpenReviews}
      />

      {/* Image Gallery Modal */}
      <ImageGalleryModal
        isOpen={!!galleryState.product}
        onClose={() => setGalleryState({ product: null, initialIndex: 0 })}
        images={galleryState.product?.images || (galleryState.product?.image ? [galleryState.product.image] : [])}
        initialIndex={galleryState.initialIndex}
        productName={galleryState.product?.name || ''}
      />

      {/* Review Modal */}
      {reviewProduct && (
        <ReviewModal
          isOpen={!!reviewProduct}
          onClose={() => setReviewProduct(null)}
          product={reviewProduct}
          onUpdateReviews={(productId, reviews) => {
            console.log('Reviews updated for product:', productId);
          }}
        />
      )}
    </div>
  );
};

export default ProductCatalog;
