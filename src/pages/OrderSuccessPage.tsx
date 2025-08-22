import React from 'react';
import { Link } from 'react-router-dom';

const OrderSuccessPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-8">
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="text-6xl mb-4"><i className="fas fa-check-circle text-green-500"></i></div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Order Confirmed!</h1>
          <p className="text-xl text-gray-600 mb-12 leading-relaxed">
            Thank you for your order. We've received your request and will begin processing it right away.
          </p>
          
          <div className="mb-12">
            <h2 className="text-3xl font-bold mb-8 text-gray-800">What happens next?</h2>
            <div className="space-y-8">
              <div className="flex items-start gap-6 text-left">
                <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">
                  1
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">Order Processing</h3>
                  <p className="text-gray-600 leading-relaxed">We'll carefully pack your crisp selection and prepare it for shipping.</p>
                </div>
              </div>
              <div className="flex items-start gap-6 text-left">
                <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">
                  2
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">Shipping</h3>
                  <p className="text-gray-600 leading-relaxed">Your order will be shipped within 1-2 business days with tracking information.</p>
                </div>
              </div>
              <div className="flex items-start gap-6 text-left">
                <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">
                  3
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2 text-gray-800">Delivery</h3>
                  <p className="text-gray-600 leading-relaxed">Your crisp box will arrive at your doorstep in 3-5 business days.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/" className="btn btn-primary">
              Continue Shopping
            </Link>
            <Link to="/build-box" className="btn btn-outline">
              Build Another Box
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
