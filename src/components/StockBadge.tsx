import React from 'react';
import { cn } from '@/lib/utils';

interface StockBadgeProps {
  stockQuantity: number | null | undefined;
  className?: string;
}

const StockBadge: React.FC<StockBadgeProps> = ({ stockQuantity, className }) => {
  const stock = stockQuantity ?? 100;

  const getStockInfo = () => {
    if (stock === 0) {
      return {
        label: 'Out of Stock',
        bgColor: 'bg-destructive',
        textColor: 'text-destructive-foreground',
      };
    }
    if (stock <= 5) {
      return {
        label: `Only ${stock} left!`,
        bgColor: 'bg-orange-500',
        textColor: 'text-white',
      };
    }
    if (stock <= 20) {
      return {
        label: 'Low Stock',
        bgColor: 'bg-yellow-500',
        textColor: 'text-gray-900',
      };
    }
    return {
      label: 'In Stock',
      bgColor: 'bg-green-500',
      textColor: 'text-white',
    };
  };

  const { label, bgColor, textColor } = getStockInfo();

  return (
    <span
      className={cn(
        'px-2 py-1 rounded-full text-xs font-medium',
        bgColor,
        textColor,
        className
      )}
    >
      {label}
    </span>
  );
};

export default StockBadge;
