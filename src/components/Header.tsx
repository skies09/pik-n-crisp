import React from 'react';
import { Link } from 'react-router-dom';
import { useCartContext } from '../context/CartContext';

const Header: React.FC = () => {
  const { getItemCount } = useCartContext();
  const itemCount = getItemCount();

  return (
    <header className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold hover:text-primary-200 transition-colors">
            <i className="fas fa-potato mr-2"></i>Pik-n-Crisp
          </Link>
          
          <nav className="hidden md:flex space-x-8">
            <Link to="/" className="hover:text-primary-200 transition-colors">
              Home
            </Link>
            <Link to="/build-box" className="hover:text-primary-200 transition-colors">
              Build a Box
            </Link>

          </nav>
          
          <div className="flex items-center space-x-4">
            <Link 
              to="/cart" 
              className="relative bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-3 transition-all duration-300"
            >
              <i className="fas fa-shopping-cart text-xl"></i>
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-secondary-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold">
                  {itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
