
import { supabase } from './supabaseClient';
import { Review } from '../components/ProductCatalog';

export class ReviewService {
  // Add a new review for a product
  static async addReview(productId: string, review: Omit<Review, 'id' | 'date'>, userId?: string): Promise<Review> {
    console.log('Adding review to Supabase:', { productId, review });
    
    const { data, error } = await supabase
      .from('reviews')
      .insert({
        product_id: productId,
        customer_name: review.customerName,
        rating: review.rating,
        comment: review.comment,
        user_id: userId
      })
      .select()
      .single();

    if (error) {
      console.error('Error adding review:', error);
      throw error;
    }

    return {
      id: data.id,
      customerName: data.customer_name,
      rating: data.rating,
      comment: data.comment,
      date: new Date(data.created_at).toISOString().split('T')[0]
    };
  }

  // Get all reviews for a product
  static async getProductReviews(productId: string): Promise<Review[]> {
    console.log('Fetching reviews for product:', productId);
    
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching reviews:', error);
      throw error;
    }

    return reviews.map(review => ({
      id: review.id,
      customerName: review.customer_name,
      rating: review.rating,
      comment: review.comment,
      date: new Date(review.created_at).toISOString().split('T')[0]
    }));
  }

  // Get reviews by user ID
  static async getUserReviews(userId: string): Promise<Review[]> {
    console.log('Fetching reviews for user:', userId);
    
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching user reviews:', error);
      throw error;
    }

    return reviews.map(review => ({
      id: review.id,
      customerName: review.customer_name,
      rating: review.rating,
      comment: review.comment,
      date: new Date(review.created_at).toISOString().split('T')[0]
    }));
  }

  // Update product rating based on reviews
  static async updateProductRating(productId: string): Promise<void> {
    console.log('Updating product rating for product:', productId);
    
    // Get all reviews for the product
    const reviews = await this.getProductReviews(productId);
    
    // Calculate average rating
    const averageRating = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
      : 0;

    // Update product rating in database
    const { error } = await supabase
      .from('products')
      .update({ 
        rating: Math.round(averageRating * 10) / 10 // Round to 1 decimal place
      })
      .eq('id', productId);

    if (error) {
      console.error('Error updating product rating:', error);
      throw error;
    }
  }
}
