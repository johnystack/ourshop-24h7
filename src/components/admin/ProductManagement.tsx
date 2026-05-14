
import React, { useState } from 'react';
import { Upload, Camera } from 'lucide-react';
import { Product } from '../ProductCatalog';
import { ImageUploader } from './ImageUploader';

interface ProductManagementProps {
  products: Product[];
  onUpdateProduct: (product: Product) => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onDeleteProduct: (id: string) => void;
}

const ProductManagement: React.FC<ProductManagementProps> = ({
  products,
  onUpdateProduct,
  onAddProduct,
  onDeleteProduct
}) => {
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    image: '',
    images: [] as string[],
    category: 'groceries' as 'groceries' | 'kitchen' | 'electronics' | 'appliances' | 'clothing' | 'cosmetics',
    description: '',
    stock_quantity: '100'
  });
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setUploadedImage(imageUrl);
        setFormData(prev => ({
          ...prev,
          image: imageUrl
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productData = {
      name: formData.name,
      price: parseFloat(formData.price),
      image: formData.images[0] || formData.image, // Use first image or legacy field
      images: formData.images,
      category: formData.category,
      description: formData.description,
      stock_quantity: parseInt(formData.stock_quantity),
      rating: 0,
      reviews: []
    };

    if (editingProduct) {
      onUpdateProduct({ ...editingProduct, ...productData });
      setEditingProduct(null);
    } else {
      onAddProduct(productData);
      setShowAddForm(false);
    }

    setFormData({ name: '', price: '', image: '', images: [], category: 'groceries', description: '', stock_quantity: '100' });
    setUploadedImage(null);
  };

  const startEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price.toString(),
      image: product.image,
      images: product.images || [],
      category: product.category,
      description: product.description,
      stock_quantity: (product.stock_quantity ?? 100).toString()
    });
    setUploadedImage(product.image);
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setShowAddForm(false);
    setFormData({ name: '', price: '', image: '', images: [], category: 'groceries', description: '', stock_quantity: '100' });
    setUploadedImage(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">Product Management</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-gradient-to-r from-purple-500 to-red-500 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-300 flex items-center space-x-2"
        >
          <Upload size={20} />
          <span>Add New Product</span>
        </button>
      </div>

      {(showAddForm || editingProduct) && (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price (AED)</label>
                <input
                  type="number"
                  name="price"
                  required
                  step="0.01"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Quantity</label>
                <input
                  type="number"
                  name="stock_quantity"
                  required
                  value={formData.stock_quantity}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
                />
              </div>
            </div>
            
            <ImageUploader
              images={formData.images}
              productId={editingProduct?.id}
              onChange={(images) => setFormData(prev => ({ ...prev, images }))}
              maxImages={4}
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-800 dark:text-white"
              >
                <option value="groceries">Groceries</option>
                <option value="kitchen">Kitchen Utensils</option>
                <option value="electronics">Electronics</option>
                <option value="appliances">Home Appliances</option>
                <option value="clothing">Clothing</option>
                <option value="cosmetics">Cosmetics</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea
                name="description"
                required
                value={formData.description}
                onChange={handleInputChange}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent h-24 resize-none dark:bg-gray-800 dark:text-white"
              />
            </div>
            
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                type="submit"
                className="bg-gradient-to-r from-purple-500 to-red-500 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-300"
              >
                {editingProduct ? 'Update Product' : 'Add Product'}
              </button>
              <button
                type="button"
                onClick={cancelEdit}
                className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => (
          <div key={product.id} className="bg-white dark:bg-gray-800 border dark:border-gray-600 rounded-xl p-4 hover:shadow-lg transition-shadow">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-32 object-cover rounded-lg mb-3"
            />
            <h3 className="font-semibold text-lg mb-2 text-gray-800 dark:text-gray-200">{product.name}</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{product.description}</p>
            <div className="flex items-center justify-between mb-3">
              <span className="text-green-600 font-bold">{product.price.toFixed(2)} AED</span>
              <div className="flex flex-col items-end">
                <span className="text-sm bg-gray-100 dark:bg-gray-600 px-2 py-1 rounded text-gray-800 dark:text-gray-200">
                  {product.category}
                </span>
                <span className={`text-[10px] font-bold mt-1 ${product.stock_quantity === 0 ? 'text-red-500' : 'text-gray-500'}`}>
                  Stock: {product.stock_quantity ?? 100}
                </span>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => startEdit(product)}
                className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={() => onDeleteProduct(product.id)}
                className="flex-1 bg-red-500 text-white py-2 rounded hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductManagement;
