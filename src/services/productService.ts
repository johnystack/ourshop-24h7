
import { supabase } from './supabaseClient';
import { Product, Review } from '../components/ProductCatalog';

export class ProductService {
  // Fetch all products from Supabase
  static async getProducts(): Promise<Product[]> {
    try {
      const { data: products, error } = await supabase
        .from('products')
        .select('*');

      if (error) {
        console.error('Supabase error:', error);
        return [];
      }

      if (!products || products.length === 0) {
        return [];
      }

      // Transform the data to match our Product interface
      return products.map(product => ({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image || (product.images && product.images[0]) || '',
        images: product.images || (product.image ? [product.image] : []),
        category: product.category as 'groceries' | 'kitchen' | 'electronics' | 'appliances' | 'clothing' | 'cosmetics',
        description: product.description,
        stock_quantity: (product as any).stock_quantity ?? 100,
        rating: 0, // Will be loaded separately if needed
        reviews: [] // Will be loaded separately if needed
      }));
    } catch (error) {
      console.error('Error in getProducts:', error);
      return [];
    }
  }

  // Helper to fetch reviews for a specific product
  static async getProductReviews(productId: string): Promise<Review[]> {
    try {
      const { data: reviews, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('product_id', productId);

      if (error) throw error;

      return (reviews || []).map((review: any) => ({
        id: review.id,
        customerName: review.customer_name,
        rating: review.rating,
        comment: review.comment,
        date: new Date(review.created_at).toISOString().split('T')[0]
      }));
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }
  }

  // Add other methods with error handling
  static async addProduct(product: Omit<Product, 'id' | 'rating' | 'reviews'>): Promise<Product> {
    console.log('Adding product to Supabase:', product);
    
    try {
      const { data, error } = await supabase
        .from('products')
        .insert({
          name: product.name,
          price: product.price,
          image: product.image || (product.images && product.images[0]) || null,
          images: product.images || [],
          category: product.category,
          description: product.description
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding product:', error);
        throw error;
      }

      return {
        id: data.id,
        name: data.name,
        price: data.price,
        image: data.image || (data.images && data.images[0]) || '',
        images: data.images || [],
        category: data.category as 'groceries' | 'kitchen' | 'electronics' | 'appliances' | 'clothing' | 'cosmetics',
        description: data.description,
        rating: 0,
        reviews: []
      };
    } catch (error) {
      console.error('Error in addProduct:', error);
      throw error;
    }
  }

  static async updateProduct(product: Product): Promise<Product> {
    console.log('Updating product in Supabase:', product);
    
    try {
      const { data, error } = await supabase
        .from('products')
        .update({
          name: product.name,
          price: product.price,
          image: product.image || (product.images && product.images[0]) || null,
          images: product.images || [],
          category: product.category,
          description: product.description
        })
        .eq('id', product.id)
        .select()
        .single();

      if (error) {
        console.error('Error updating product:', error);
        throw error;
      }

      return {
        ...product,
        name: data.name,
        price: data.price,
        image: data.image || (data.images && data.images[0]) || '',
        images: data.images || [],
        category: data.category as 'groceries' | 'kitchen' | 'electronics' | 'appliances' | 'clothing' | 'cosmetics',
        description: data.description
      };
    } catch (error) {
      console.error('Error in updateProduct:', error);
      throw error;
    }
  }

  static async deleteProduct(productId: string): Promise<void> {
    console.log('Deleting product from Supabase:', productId);
    
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) {
        console.error('Error deleting product:', error);
        throw error;
      }
    } catch (error) {
      console.error('Error in deleteProduct:', error);
      throw error;
    }
  }
}
