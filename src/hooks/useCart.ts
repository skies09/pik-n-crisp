import { useState, useEffect, useCallback } from 'react';
import { CartItem, Product, BoxSize, CustomBox, Cart } from '../types';
import { customBoxesAPI } from '../utils/api';

export const useCart = () => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [customBoxes, setCustomBoxes] = useState<CustomBox[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load cart (local state only since server cart doesn't exist)
  const loadCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // Cart is managed locally only - no server cart exists
      setCart(null);
      setCustomBoxes([]);
    } catch (err) {
      console.error('Error loading cart:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Add item to cart (local state only)
  const addToCart = useCallback(async (product: Product, quantity: number = 1) => {
    try {
      setLoading(true);
      setError(null);
      
      // Create a new cart item
      const newItem: CartItem = {
        id: Date.now(), // Use timestamp as temporary ID
        product,
        quantity,
        price: product.price * quantity
      };
      
      // Add to local cart state
      setCart(prevCart => {
        if (!prevCart) {
          return {
            id: 1,
            user: { id: 0, email: '', first_name: '', last_name: '', username: '' },
            items: [newItem],
            custom_boxes: [],
            total_price: newItem.price,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
        }
        
        const existingItemIndex = prevCart.items.findIndex(item => item.product.id === product.id);
        let updatedItems = [...prevCart.items];
        
        if (existingItemIndex >= 0) {
          // Update existing item
          updatedItems[existingItemIndex] = {
            ...updatedItems[existingItemIndex],
            quantity: updatedItems[existingItemIndex].quantity + quantity,
            price: product.price * (updatedItems[existingItemIndex].quantity + quantity)
          };
        } else {
          // Add new item
          updatedItems.push(newItem);
        }
        
        const totalPrice = updatedItems.reduce((sum, item) => sum + item.price, 0);
        
        return {
          ...prevCart,
          items: updatedItems,
          total_price: totalPrice,
          updated_at: new Date().toISOString()
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add item to cart');
      console.error('Error adding to cart:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Update item quantity (local state only)
  const updateQuantity = useCallback(async (itemId: number, quantity: number) => {
    try {
      setLoading(true);
      setError(null);
      
      setCart(prevCart => {
        if (!prevCart) return null;
        
        const updatedItems = prevCart.items.map(item => 
          item.id === itemId 
            ? { ...item, quantity, price: item.product.price * quantity }
            : item
        );
        
        const totalPrice = updatedItems.reduce((sum, item) => sum + item.price, 0);
        
        return {
          ...prevCart,
          items: updatedItems,
          total_price: totalPrice,
          updated_at: new Date().toISOString()
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update quantity');
      console.error('Error updating quantity:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Remove item from cart (local state only)
  const removeFromCart = useCallback(async (itemId: number) => {
    try {
      setLoading(true);
      setError(null);
      
      setCart(prevCart => {
        if (!prevCart) return null;
        
        const updatedItems = prevCart.items.filter(item => item.id !== itemId);
        const totalPrice = updatedItems.reduce((sum, item) => sum + item.price, 0);
        
        return {
          ...prevCart,
          items: updatedItems,
          total_price: totalPrice,
          updated_at: new Date().toISOString()
        };
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove item');
      console.error('Error removing from cart:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Clear cart (local state only since server cart doesn't exist)
  const clearCart = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      // Don't call cartAPI.clear() since cart endpoints don't exist
      setCart(null);
      setCustomBoxes([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear cart');
      console.error('Error clearing cart:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Create custom box
  const createCustomBox = useCallback(async (size: BoxSize, items: CartItem[]) => {
    try {
      setLoading(true);
      setError(null);
      
      // Calculate total items
      const totalItems = items.reduce((total, item) => total + item.quantity, 0);
      
      // Validate box capacity
      if (totalItems !== size.capacity) {
        throw new Error(`Box must contain exactly ${size.capacity} items. Current: ${totalItems}`);
      }
      
      const boxData = {
        box_id: size.id,
        items: items.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity
        }))
      };
      

      
      // Create the custom box (no auth required)
      const newCustomBox = await customBoxesAPI.createBox(boxData);

      
      // The API might not return the full size and items data
      // We need to construct the custom box with the original data
      const constructedCustomBox = {
        ...newCustomBox,
        size: size, // Use the original size data
        items: items.map(item => ({
          id: item.id || 0,
          product: item.product,
          quantity: item.quantity,
          price: item.product.price
        }))
      };
      
      setCustomBoxes(prev => [...prev, constructedCustomBox]);
      
      // Don't reload cart since it requires authentication
      // The custom box is now stored locally and can be used for checkout
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create custom box');
      console.error('Error creating custom box:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Remove custom box
  const removeCustomBox = useCallback(async (boxId: number) => {
    try {
      setLoading(true);
      setError(null);
      setCustomBoxes(prev => prev.filter(box => box.id !== boxId));
      // Note: You might need to add an API endpoint for removing custom boxes
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove custom box');
      console.error('Error removing custom box:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Get cart item count
  const getItemCount = useCallback(() => {
    let total = 0;
    
    // Add cart items count
    if (cart) {
      total += cart.items.reduce((sum, item) => sum + item.quantity, 0);
      total += cart.custom_boxes.reduce((sum, box) => sum + box.items.reduce((boxTotal, item) => boxTotal + item.quantity, 0), 0);
    }
    
    // Add custom boxes count
    total += customBoxes.reduce((sum, box) => sum + box.items.reduce((boxTotal, item) => boxTotal + item.quantity, 0), 0);
    
    return total;
  }, [cart, customBoxes]);

  // Get total price
  const getTotalPrice = useCallback(() => {
    let total = 0;
    
    // Add cart items price
    if (cart) {
      total += cart.total_price;
    }
    
    // Add custom boxes price
    total += customBoxes.reduce((sum, box) => sum + (box.total_price || 0), 0);
    
    return total;
  }, [cart, customBoxes]);

  // Load cart on mount
  useEffect(() => {
    loadCart();
  }, [loadCart]);

  return {
    cart,
    customBoxes,
    loading,
    error,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    createCustomBox,
    removeCustomBox,
    getItemCount,
    getTotalPrice,
    loadCart
  };
};
