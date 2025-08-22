import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { useCartContext } from '../context/CartContext';

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
  onQuantityChange?: (quantity: number) => void;
  initialQuantity?: number;
  maxQuantity?: number; // For box capacity validation
}

const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  showAddToCart = true, 
  onQuantityChange,
  initialQuantity = 0,
  maxQuantity
}) => {
  const [quantity, setQuantity] = useState(initialQuantity);
  const [imageError, setImageError] = useState(false);
  const { addToCart, loading } = useCartContext();

  // Update quantity when initialQuantity changes
  useEffect(() => {
    setQuantity(initialQuantity);
  }, [initialQuantity]);

  const handleAddToCart = async () => {
    if (quantity > 0) {
      await addToCart(product, quantity);
      setQuantity(0);
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    const stockQuantity = product.stock_quantity || 0;
    const validQuantity = Math.max(0, Math.min(newQuantity, stockQuantity));
    setQuantity(validQuantity);
    if (onQuantityChange) {
      onQuantityChange(validQuantity);
    }
  };

  // Ensure all required fields have default values
  const productPrice = typeof product.price === 'number' ? product.price : 0;
  const stockQuantity = product.stock_quantity || 0;
  const isAvailable = product.available !== false && stockQuantity > 0;
  const isLowStock = stockQuantity > 0 && stockQuantity < 20;
  const isOutOfStock = stockQuantity === 0;

  
  // Handle image URL - provide fallback if image is null/undefined/invalid or has failed to load
  const imageUrl = imageError || !product.image 
    ? 'https://via.placeholder.com/300x200?text=Crisp+Image' 
    : product.image;



  return (
    <div className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden ${isOutOfStock ? 'opacity-50 grayscale' : ''}`}>
      <div className="relative">
        <img 
          src={imageUrl} 
          alt={product.name}
          className="w-full h-48 object-cover"
          onError={() => {
            setImageError(true);
          }}
        />
        {isOutOfStock && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">
            Out of Stock
          </div>
        )}
        {isLowStock && !isOutOfStock && (
          <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded text-sm font-semibold">
            Low Stock
          </div>
        )}

      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-2">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
        
        {showAddToCart && (
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl font-bold text-primary-600">£{productPrice.toFixed(2)}</span>
          </div>
        )}
        
        {/* Show quantity controls when not showing add to cart (i.e., in build box page) */}
        {!showAddToCart && isAvailable && (
          <div className="space-y-3">
            <div className="flex items-center justify-center space-x-2">
              <button
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 0}
                className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                -
              </button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={quantity >= stockQuantity || (maxQuantity !== undefined && quantity >= maxQuantity)}
                className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                +
              </button>
            </div>
          </div>
        )}
        
        {/* Show add to cart when on products page */}
        {showAddToCart && isAvailable && (
          <div className="space-y-3">
            <div className="flex items-center justify-center space-x-2">
              <button
                onClick={() => handleQuantityChange(quantity - 1)}
                disabled={quantity <= 0}
                className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                -
              </button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => handleQuantityChange(quantity + 1)}
                disabled={quantity >= stockQuantity || (maxQuantity !== undefined && quantity >= maxQuantity)}
                className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                +
              </button>
            </div>
            
            <button
              onClick={handleAddToCart}
              disabled={quantity === 0 || loading}
              className="w-full btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        )}
        
        {isOutOfStock && (
          <div className="text-center py-2">
            <span className="text-red-500 font-semibold">Out of Stock</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
