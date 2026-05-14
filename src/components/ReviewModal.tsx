import React, { useState } from 'react';
import { X, Star } from 'lucide-react';
import { Product, Review } from './ProductCatalog';
import { ReviewService } from '../services/reviewService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/use-toast';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onUpdateReviews: (productId: string, reviews: Review[]) => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, product, onUpdateReviews }) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newReview, setNewReview] = useState({
    customerName: user?.user_metadata?.full_name || user?.email || '',
    rating: 5,
    comment: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Save review to database with user ID
      const savedReview = await ReviewService.addReview(product.id, {
        customerName: newReview.customerName,
        rating: newReview.rating,
        comment: newReview.comment
      }, user?.id);
      
      // Update product rating
      await ReviewService.updateProductRating(product.id);
      
      // Update local state
      const updatedReviews = [...product.reviews, savedReview];
      onUpdateReviews(product.id, updatedReviews);
      
      // Reset form
      setNewReview({ 
        customerName: user?.user_metadata?.full_name || user?.email || '', 
        rating: 5, 
        comment: '' 
      });
      
      toast({
        title: "Review submitted!",
        description: "Thank you for your feedback.",
      });
    } catch (error) {
      console.error('Error submitting review:', error);
      toast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number, interactive = false, onRate?: (rating: number) => void) => {
    return Array.from({ length: 5 }, (_, i) => (
      <button
        key={i}
        type="button"
        onClick={() => interactive && onRate && onRate(i + 1)}
        className={`p-1 ${interactive ? 'hover:scale-110 transition-all cursor-pointer' : 'cursor-default'}`}
        disabled={!interactive}
      >
        <Star
          className={`w-6 h-6 ${
            i < rating 
              ? 'fill-yellow-400 text-yellow-400' 
              : interactive 
                ? 'text-muted-foreground hover:text-yellow-400' 
                : 'text-muted-foreground'
          } transition-colors`}
        />
      </button>
    ));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-background border border-border rounded-2xl max-w-2xl w-full max-h-[95vh] sm:max-h-[80vh] overflow-hidden animate-scale-in">
        <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-4 sm:p-6 flex items-center justify-between">
          <h2 className="text-lg sm:text-2xl font-bold">Reviews for {product.name}</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        <div className="p-4 sm:p-6 max-h-96 overflow-y-auto">
          <div className="mb-6">
            <div className="flex items-center mb-4">
              <div className="flex mr-4">
                {renderStars(Math.floor(product.rating))}
              </div>
              <span className="text-lg font-semibold text-foreground">
                {product.rating}/5 ({product.reviews.length} reviews)
              </span>
            </div>
          </div>
          
          <div className="space-y-4 mb-8">
            {product.reviews.map(review => (
              <div key={review.id} className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-4 border border-border/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-gray-900 dark:text-white">{review.customerName}</span>
                    <div className="flex">
                      {renderStars(review.rating)}
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground dark:text-gray-400">{review.date}</span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{review.comment}</p>
              </div>
            ))}
          </div>
          
          <div className="border-t border-border pt-6">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Add Your Review</h3>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={newReview.customerName}
                  onChange={(e) => setNewReview(prev => ({ ...prev, customerName: e.target.value }))}
                  className="w-full border border-input bg-background text-foreground rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-muted-foreground"
                  placeholder="Enter your name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Rating</label>
                <div className="flex space-x-1">
                  {renderStars(newReview.rating, true, (rating) => 
                    setNewReview(prev => ({ ...prev, rating }))
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">Your Review</label>
                <textarea
                  required
                  value={newReview.comment}
                  onChange={(e) => setNewReview(prev => ({ ...prev, comment: e.target.value }))}
                  className="w-full border border-input bg-background text-foreground rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent h-24 resize-none placeholder:text-muted-foreground"
                  placeholder="Share your experience with this product..."
                />
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;