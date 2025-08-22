import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { boxesAPI } from '../utils/api';
import { BoxSize } from '../types';

const HomePage: React.FC = () => {
  const [boxSizes, setBoxSizes] = useState<BoxSize[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBoxSizes = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await boxesAPI.getAll();
        setBoxSizes(data);
      } catch (err) {
        console.error('Error fetching box sizes:', err);
        setError('Failed to load box sizes');
      } finally {
        setLoading(false);
      }
    };

    fetchBoxSizes();
  }, []);

  // Helper function to get box by capacity
  const getBoxByCapacity = (capacity: number) => {
    return boxSizes.find(box => box.capacity === capacity);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white py-16 flex items-center min-h-[80vh]">
        <div className="container grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              Build Your Perfect Crisp Box
            </h1>
            <p className="text-xl mb-8 opacity-90 leading-relaxed">
              Choose from our selection of premium crisps and create your own custom box.
              Perfect for parties, gifts, or just treating yourself!
            </p>
            <div className="flex gap-4 flex-wrap">
              <Link to="/build-box" className="btn btn-primary">
                Start Building
              </Link>

            </div>
          </div>
          <div className="flex justify-center items-center">
            <div className="relative w-80 h-80 bg-white bg-opacity-10 rounded-3xl flex flex-wrap justify-center items-center p-8 backdrop-blur-sm">
              <div className="text-4xl m-2 animate-float"><i className="fas fa-potato"></i></div>
              <div className="text-4xl m-2 animate-float" style={{ animationDelay: '0.5s' }}><i className="fas fa-salt"></i></div>
              <div className="text-4xl m-2 animate-float" style={{ animationDelay: '1s' }}><i className="fas fa-pepper-hot"></i></div>
              <div className="text-4xl m-2 animate-float" style={{ animationDelay: '1.5s' }}><i className="fas fa-cheese"></i></div>
              <div className="text-4xl m-2 animate-float" style={{ animationDelay: '2s' }}><i className="fas fa-drumstick-bite"></i></div>
              <div className="text-4xl m-2 animate-float" style={{ animationDelay: '2.5s' }}><i className="fas fa-bacon"></i></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container">
          <h2 className="section-title">Why Choose Pik 'n' Crisp?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-8 rounded-xl text-center shadow-md hover:transform hover:-translate-y-2 transition-transform duration-300">
              <div className="text-5xl mb-4"><i className="fas fa-box"></i></div>
              <h3 className="text-xl font-semibold mb-4 text-gray-800">Custom Boxes</h3>
              <p className="text-gray-600 leading-relaxed">Build your own box with 12, 24, or 50 bags of your favorite crisps.</p>
            </div>
            <div className="bg-white p-8 rounded-xl text-center shadow-md hover:transform hover:-translate-y-2 transition-transform duration-300">
              <div className="text-5xl mb-4"><i className="fas fa-star"></i></div>
              <h3 className="text-xl font-semibold mb-4 text-gray-800">Premium Selection</h3>
              <p className="text-gray-600 leading-relaxed">Hand-picked selection of the finest crisps from around the world.</p>
            </div>
            <div className="bg-white p-8 rounded-xl text-center shadow-md hover:transform hover:-translate-y-2 transition-transform duration-300">
              <div className="text-5xl mb-4"><i className="fas fa-truck"></i></div>
              <h3 className="text-xl font-semibold mb-4 text-gray-800">Fast Delivery</h3>
              <p className="text-gray-600 leading-relaxed">Quick and reliable delivery to your doorstep.</p>
            </div>
            <div className="bg-white p-8 rounded-xl text-center shadow-md hover:transform hover:-translate-y-2 transition-transform duration-300">
              <div className="text-5xl mb-4"><i className="fas fa-gift"></i></div>
              <h3 className="text-xl font-semibold mb-4 text-gray-800">Perfect Gifts</h3>
              <p className="text-gray-600 leading-relaxed">Great for parties, gifts, or just treating yourself!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Box Sizes Section */}
      <section className="py-20 bg-white">
        <div className="container">
          <h2 className="section-title">Choose Your Box Size</h2>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading box sizes...</p>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-500 mb-4">{error}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="btn btn-primary"
              >
                Try Again
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              {/* Small Box (12 bags) */}
              <div className="bg-white p-10 rounded-xl text-center shadow-md border-2 border-transparent hover:transform hover:-translate-y-2 transition-all duration-300 relative">
                <div className="text-5xl mb-4"><i className="fas fa-box"></i></div>
                <h3 className="text-2xl font-semibold mb-2 text-gray-800">
                  {getBoxByCapacity(12)?.name || 'Small Box'}
                </h3>
                <p className="text-lg text-gray-600 mb-2">12 Bags</p>
                <p className="text-3xl font-bold text-red-500 mb-6">
                  £{getBoxByCapacity(12)?.price?.toFixed(2) || '19.99'}
                </p>
                <Link to="/build-box?size=12" className="btn btn-outline">
                  Select Small Box
                </Link>
              </div>

              {/* Medium Box (24 bags) */}
              <div className="bg-white p-10 rounded-xl text-center shadow-md border-2 border-primary-500 transform scale-105 hover:transform hover:scale-105 hover:-translate-y-2 transition-all duration-300 relative">
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                  Most Popular
                </div>
                <div className="text-5xl mb-4"><i className="fas fa-box"></i></div>
                <h3 className="text-2xl font-semibold mb-2 text-gray-800">
                  {getBoxByCapacity(24)?.name || 'Medium Box'}
                </h3>
                <p className="text-lg text-gray-600 mb-2">24 Bags</p>
                <p className="text-3xl font-bold text-red-500 mb-6">
                  £{getBoxByCapacity(24)?.price?.toFixed(2) || '34.99'}
                </p>
                <Link to="/build-box?size=24" className="btn btn-primary">
                  Select Medium Box
                </Link>
              </div>

              {/* Large Box (50 bags) */}
              <div className="bg-white p-10 rounded-xl text-center shadow-md border-2 border-transparent hover:transform hover:-translate-y-2 transition-all duration-300 relative">
                <div className="text-5xl mb-4"><i className="fas fa-box"></i></div>
                <h3 className="text-2xl font-semibold mb-2 text-gray-800">
                  {getBoxByCapacity(50)?.name || 'Large Box'}
                </h3>
                <p className="text-lg text-gray-600 mb-2">50 Bags</p>
                <p className="text-3xl font-bold text-red-500 mb-6">
                  £{getBoxByCapacity(50)?.price?.toFixed(2) || '64.99'}
                </p>
                <Link to="/build-box?size=50" className="btn btn-outline">
                  Select Large Box
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
