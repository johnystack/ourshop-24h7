import { supabase } from '../integrations/supabase/client';

export class StorageService {
  private static BUCKET_NAME = 'product-images';

  static async uploadProductImage(file: File, productId: string, imageIndex: number): Promise<string> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${productId}_${imageIndex}_${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { data, error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (error) {
        throw error;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(this.BUCKET_NAME)
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw error;
    }
  }

  static async deleteProductImage(imageUrl: string): Promise<void> {
    try {
      // Extract file path from URL
      const urlParts = imageUrl.split(`${this.BUCKET_NAME}/`);
      if (urlParts.length < 2) return;
      
      const filePath = urlParts[1];

      const { error } = await supabase.storage
        .from(this.BUCKET_NAME)
        .remove([filePath]);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error deleting image:', error);
      throw error;
    }
  }

  static async deleteAllProductImages(imageUrls: string[]): Promise<void> {
    const deletePromises = imageUrls.map(url => this.deleteProductImage(url));
    await Promise.all(deletePromises);
  }
}
