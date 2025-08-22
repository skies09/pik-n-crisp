import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartContext } from '../context/CartContext';
import { CartItem } from '../types';

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { 
    cart, 
    customBoxes, 
    removeFromCart, 
    removeCustomBox,
    updateQuantity, 
    getTotalPrice, 
    clearCart,
    loading,
    error
  } = useCartContext();

  const handleCheckout = () => {
    navigate('/checkout');
  };



  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading cart...</p>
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

  const hasItems = (cart && (cart.items.length > 0 || cart.custom_boxes.length > 0)) || customBoxes.length > 0;

  if (!hasItems) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center py-12">
          <div className="text-6xl mb-4"><i className="fas fa-shopping-cart"></i></div>
          <h1 className="text-3xl font-bold mb-4 text-gray-800">Your Cart is Empty</h1>
          <p className="text-gray-600 mb-8">Looks like you haven't added any crisps to your cart yet.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">

            <button onClick={() => navigate('/build-box')} className="btn btn-outline">
              Build a Custom Box
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="page-title">Your Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Individual Items */}
          {cart?.items && cart.items.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">
                Individual Items
              </h2>
              {cart.items.map((item: CartItem) => (
                <div key={item.id} className="grid grid-cols-12 gap-4 items-center p-4 bg-gray-50 rounded-lg mb-4">
                  <div className="col-span-2">
                    <img 
                      src={item.product.image} 
                      alt={item.product.name}
                      className="w-full h-20 object-cover rounded"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://via.placeholder.com/80x80?text=Crisp';
                      }}
                    />
                  </div>
                  <div className="col-span-4">
                    <h3 className="font-semibold text-gray-800">{item.product.name}</h3>
                    <p className="text-sm text-gray-600">{item.product.category.name}</p>
                  </div>
                  <div className="col-span-2 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock_quantity}
                        className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    <span className="font-semibold text-primary-600">£{item.price.toFixed(2)}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 hover:text-red-700 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Custom Boxes */}
          {customBoxes && customBoxes.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold mb-4 text-gray-800">
                Custom Boxes
              </h2>
              {customBoxes.map(customBox => (
                  <div key={customBox.id} className="border border-gray-200 rounded-lg p-4 mb-4">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                                              <h3 className="font-semibold text-gray-800">
                        {customBox.size?.name || `Custom Box ${customBox.id}`}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {customBox.size?.description || `${customBox.size?.capacity || 'Custom'} bag crisp box`}
                      </p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="font-bold text-primary-600">
                          £{(customBox.total_price || 0).toFixed(2)}
                        </span>
                        <button
                          onClick={() => removeCustomBox(customBox.id)}
                          className="text-red-500 hover:text-red-700 transition-colors text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-700">Box Contents:</h4>
                      {customBox.items && customBox.items.length > 0 ? (
                        customBox.items.map(item => (
                          <div key={item.product?.id || item.id} className="flex justify-between items-center text-sm">
                            <span className="text-gray-600">
                              {item.product?.name || `Product ${item.product?.id || item.id}`}
                            </span>
                            <span className="text-gray-500">x{item.quantity || 0}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 text-sm">Box created successfully - items not displayed</p>
                      )}
                    </div>
                  </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Order Summary</h2>
            
            <div className="space-y-3 mb-6">
              {cart?.items && cart.items.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Individual Items:</span>
                  <span className="font-semibold">
                    £{cart.items.reduce((total, item) => total + item.price, 0).toFixed(2)}
                  </span>
                </div>
              )}
              
              {customBoxes && customBoxes.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Custom Boxes:</span>
                  <span className="font-semibold">
                    £{customBoxes.reduce((total, box) => total + box.total_price, 0).toFixed(2)}
                  </span>
                </div>
              )}
              
              <hr className="border-gray-300" />
              
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-primary-600">£{getTotalPrice().toFixed(2)}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={handleCheckout}
                className="w-full btn btn-primary"
                disabled={!hasItems}
              >
                Proceed to Checkout
              </button>
              

              
              <button
                onClick={clearCart}
                className="w-full text-red-500 hover:text-red-700 transition-colors py-2"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
