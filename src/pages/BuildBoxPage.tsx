import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { Product, BoxSize, CartItem } from '../types';
import { useCartContext } from '../context/CartContext';
import { productsAPI, boxesAPI } from '../utils/api';

const BuildBoxPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { createCustomBox } = useCartContext();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [boxSizes, setBoxSizes] = useState<BoxSize[]>([]);
  const [selectedSize, setSelectedSize] = useState<BoxSize | null>(null);
  const [selectedItems, setSelectedItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const initialSize = searchParams.get('size');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [productsData, boxSizesData] = await Promise.all([
          productsAPI.getInStock(),
          boxesAPI.getAll()
        ]);
        
        // Handle products data - could be paginated or direct array
        const productsArray = Array.isArray(productsData) ? productsData : (productsData as any).results || [];
        setProducts(productsArray);
        
        // Handle box sizes data - could be paginated or direct array
        const boxSizesArray = Array.isArray(boxSizesData) ? boxSizesData : (boxSizesData as any).results || [];

        setBoxSizes(boxSizesArray);
        
        // Set initial box size if provided in URL
        if (initialSize && boxSizesArray.length > 0) {
          const size = boxSizesArray.find((s: BoxSize) => s.capacity === parseInt(initialSize));
          if (size) {
            setSelectedSize(size);
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [initialSize]);

  const handleItemQuantityChange = (productId: number, quantity: number) => {
    if (!selectedSize) return;
    
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Calculate current total items excluding this product
    const currentTotal = selectedItems.reduce((total, item) => {
      if (item.product.id === productId) return total;
      return total + item.quantity;
    }, 0);

    // Check if adding this quantity would exceed box capacity
    if (currentTotal + quantity > selectedSize.capacity) {

      return;
    }

    setSelectedItems(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === productId);
      
      if (existingIndex >= 0) {
        if (quantity === 0) {
          return prev.filter(item => item.product.id !== productId);
        } else {
          const updated = [...prev];
          updated[existingIndex] = { 
            id: prev[existingIndex].id,
            product, 
            quantity,
            price: product.price * quantity
          };
          return updated;
        }
      } else if (quantity > 0) {
        return [...prev, { 
          id: Date.now(), // Temporary ID for new items
          product, 
          quantity,
          price: product.price * quantity
        }];
      }
      
      return prev;
    });
  };

  const getCurrentQuantity = (productId: number) => {
    const item = selectedItems.find(item => item.product.id === productId);
    return item ? item.quantity : 0;
  };

  const getTotalItems = () => {
    const total = selectedItems.reduce((total, item) => total + (item.quantity || 0), 0);

    return total;
  };

  const getTotalPrice = () => {
    if (!selectedSize || typeof selectedSize.price !== 'number') {
      return 0;
    }
    // For custom boxes, the price is just the base box price
    // Individual product prices are already factored into the box price
    const totalPrice = selectedSize.price;

    return totalPrice;
  };

  const handleCreateBox = async () => {
    if (!selectedSize || selectedItems.length === 0) return;
    
    // Test URL construction

    
    try {
      await createCustomBox(selectedSize, selectedItems);
      navigate('/cart');
    } catch (err) {
      console.error('Error creating custom box:', err);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center">
          <p className="text-red-500">Error: {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 btn btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="page-title">Build Your Custom Crisp Box</h1>
      
      {/* Box Size Selection */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">Choose Your Box Size</h2>
        {boxSizes.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No box sizes available at the moment.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {boxSizes.map(size => (
              <div
                key={size.id}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-300 ${
                  selectedSize?.id === size.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-300 hover:border-primary-300'
                }`}
                onClick={() => setSelectedSize(size)}
              >
                <h3 className="text-xl font-bold text-gray-800">{size.name}</h3>
                <p className="text-gray-600 mb-2">{size.description}</p>
                <p className="text-lg font-semibold text-primary-600">
                  £{(typeof size.price === 'number' ? size.price : 0).toFixed(2)}
                </p>
                <p className="text-sm text-gray-500">Capacity: {size.capacity} bags</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedSize && (
        <>
          {/* Progress and Summary */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {selectedSize.name} - £{(typeof selectedSize.price === 'number' ? selectedSize.price : 0).toFixed(2)}
                </h3>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(getTotalItems() / selectedSize.capacity) * 100}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {getTotalItems()} of {selectedSize.capacity} bags selected
                </p>
              </div>
              
              <div className="text-right">
                <p className="text-2xl font-bold text-primary-600">£{getTotalPrice().toFixed(2)}</p>
                <p className="text-sm text-gray-500">Total Price</p>
              </div>
            </div>
          </div>

          {/* Product Selection */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Select Your Crisps</h2>
            
            {(() => {
              const totalItems = getTotalItems();
              const capacity = selectedSize.capacity || 0;
              const remaining = Math.max(0, capacity - totalItems);
              
          
              
              return totalItems >= capacity ? (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-6">
                  <p className="font-semibold">Box is full! Ready to create your custom box.</p>
                </div>
              ) : (
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-lg mb-6">
                  <p className="font-semibold">
                    Please add {remaining} more items to complete your box.
                  </p>
                </div>
              );
            })()}
            
            {products.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No products available at the moment.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map(product => {
                  // Calculate how many more of this product can be added
                  const currentQuantity = getCurrentQuantity(product.id);
                  const otherItemsTotal = selectedItems.reduce((total, item) => {
                    if (item.product.id === product.id) return total;
                    return total + item.quantity;
                  }, 0);
                  const maxQuantityForThisProduct = Math.min(
                    product.stock_quantity || 0,
                    selectedSize.capacity - otherItemsTotal
                  );
                  
                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      showAddToCart={false}
                      initialQuantity={currentQuantity}
                      onQuantityChange={(quantity) => handleItemQuantityChange(product.id, quantity)}
                      maxQuantity={maxQuantityForThisProduct}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => setSelectedItems([])}
              className="btn btn-outline"
              disabled={selectedItems.length === 0}
            >
              Clear Selection
            </button>
            
            <button
              onClick={handleCreateBox}
              className="btn btn-primary"
              disabled={selectedItems.length === 0 || getTotalItems() === 0 || getTotalItems() !== selectedSize.capacity}
            >
              Create Custom Box (£{getTotalPrice().toFixed(2)})
            </button>
          </div>
        </>
      )}

      {!selectedSize && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Please select a box size to start building your custom box.</p>
        </div>
      )}
    </div>
  );
};

export default BuildBoxPage;
