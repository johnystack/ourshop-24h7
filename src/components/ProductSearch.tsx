import React from 'react';
import { Search, SlidersHorizontal, X, ArrowUpDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';

export interface SearchFilters {
  query: string;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  sortBy: 'newest' | 'price-asc' | 'price-desc' | 'rating' | 'name';
  inStock: boolean;
}

interface ProductSearchProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  maxProductPrice: number;
}

const ProductSearch: React.FC<ProductSearchProps> = ({
  filters,
  onFiltersChange,
  maxProductPrice,
}) => {
  const hasActiveFilters = 
    filters.query !== '' ||
    filters.minPrice > 0 ||
    filters.maxPrice < maxProductPrice ||
    filters.minRating > 0 ||
    filters.inStock;

  const clearFilters = () => {
    onFiltersChange({
      query: '',
      minPrice: 0,
      maxPrice: maxProductPrice,
      minRating: 0,
      sortBy: 'newest',
      inStock: false,
    });
  };

  return (
    <div className="flex items-center gap-1.5 md:gap-4 w-full">
      {/* Search Input - Expanded */}
      <div className="relative flex-grow">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Search..."
          value={filters.query}
          onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
          className="pl-8 h-9 md:h-10 text-xs md:text-sm bg-background/50 border-border/40 focus-visible:ring-primary/20"
        />
      </div>

      {/* Sort Dropdown - More compact on mobile */}
      <Select
        value={filters.sortBy}
        onValueChange={(value) => onFiltersChange({ ...filters, sortBy: value as SearchFilters['sortBy'] })}
      >
        <SelectTrigger className="w-[40px] md:w-44 h-9 md:h-10 px-0 md:px-3 flex justify-center md:justify-between border-border/40 bg-background/50 hover:bg-background/80 transition-colors">
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-3.5 w-3.5 text-primary dark:text-purple-400" />
            <span className="hidden md:inline font-bold text-gray-700 dark:text-gray-200">
              <SelectValue placeholder="Sort" />
            </span>
          </div>
        </SelectTrigger>
        <SelectContent align="end" className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
          <SelectItem value="newest" className="font-bold text-gray-700 dark:text-gray-200 focus:bg-gray-100 dark:focus:bg-gray-800">Newest First</SelectItem>
          <SelectItem value="price-asc" className="font-bold text-gray-700 dark:text-gray-200 focus:bg-gray-100 dark:focus:bg-gray-800">Price: Low-High</SelectItem>
          <SelectItem value="price-desc" className="font-bold text-gray-700 dark:text-gray-200 focus:bg-gray-100 dark:focus:bg-gray-800">Price: High-Low</SelectItem>
          <SelectItem value="rating" className="font-bold text-gray-700 dark:text-gray-200 focus:bg-gray-100 dark:focus:bg-gray-800">Highest Rated</SelectItem>
          <SelectItem value="name" className="font-bold text-gray-700 dark:text-gray-200 focus:bg-gray-100 dark:focus:bg-gray-800">Name A-Z</SelectItem>
        </SelectContent>
      </Select>

      {/* Filters Popover */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-9 md:h-10 w-9 md:w-auto px-0 md:px-4 border-border/40 bg-background/50 hover:bg-background/80 relative transition-colors">
            <SlidersHorizontal className="h-3.5 w-3.5 md:mr-2 text-primary dark:text-purple-400" />
            <span className="hidden md:inline font-bold text-gray-700 dark:text-gray-200">Filters</span>
            {hasActiveFilters && (
              <span className="absolute -top-1 -right-1 bg-primary w-2 h-2 rounded-full border-2 border-background" />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 md:w-80 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 shadow-2xl rounded-2xl p-6" align="end">
          <div className="space-y-6 pt-2">
            <div className="flex items-center justify-between">
              <h4 className="font-black text-xs uppercase tracking-widest text-gray-900 dark:text-white">Fine-tune Search</h4>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-7 text-[10px] font-black uppercase tracking-tighter text-primary hover:text-primary/80 px-2">
                  Reset
                </Button>
              )}
            </div>
            
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">
                  <span>Price Range</span>
                  <span className="text-primary dark:text-purple-400">${filters.maxPrice}</span>
                </div>
                <Slider
                  min={0}
                  max={maxProductPrice}
                  step={10}
                  value={[filters.minPrice, filters.maxPrice]}
                  onValueChange={([min, max]) => onFiltersChange({ ...filters, minPrice: min, maxPrice: max })}
                  className="py-4"
                />
                <div className="flex justify-between text-[10px] font-black text-gray-400 dark:text-gray-500">
                  <span>${filters.minPrice}</span>
                  <span>${filters.maxPrice}</span>
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-500 dark:text-gray-400">Min Rating: <span className="text-amber-500">{filters.minRating}+ Stars</span></Label>
                <Slider
                  min={0}
                  max={5}
                  step={1}
                  value={[filters.minRating]}
                  onValueChange={([value]) => onFiltersChange({ ...filters, minRating: value })}
                  className="py-4"
                />
              </div>

              <div className="flex items-center gap-3 py-4 border-t border-gray-100 dark:border-gray-800">
                <input
                  type="checkbox"
                  id="inStock"
                  checked={filters.inStock}
                  onChange={(e) => onFiltersChange({ ...filters, inStock: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 accent-primary cursor-pointer"
                />
                <Label htmlFor="inStock" className="text-xs font-bold text-gray-700 dark:text-gray-200 cursor-pointer uppercase tracking-tighter">In Stock Only</Label>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default ProductSearch;
