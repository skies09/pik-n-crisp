import { 
  Product, 
  BoxSize, 
  CustomBox, 
  Order, 
  Category,
  ApiResponse,
  PaginatedResponse
} from '../types';

// API Base URL from environment variables
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api';



// Helper function to handle API responses
const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};





// Categories API
export const categoriesAPI = {
  getAll: async (): Promise<Category[]> => {
    const response = await fetch(`${API_BASE_URL}${process.env.REACT_APP_CATEGORIES_URL || '/categories/'}`, {
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await handleResponse<Category[]>(response);
    return data;
  }
};

// Products API
export const productsAPI = {
  getAll: async (params?: {
    category?: number;
    search?: string;
    ordering?: string;
    page?: number;
  }): Promise<PaginatedResponse<Product> | Product[]> => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.append('category', params.category.toString());
    if (params?.search) searchParams.append('search', params.search);
    if (params?.ordering) searchParams.append('ordering', params.ordering);
    if (params?.page) searchParams.append('page', params.page.toString());

    const url = `${API_BASE_URL}${process.env.REACT_APP_PRODUCTS_URL || '/products/'}`;
    const response = await fetch(`${url}?${searchParams}`, {
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await handleResponse<PaginatedResponse<Product> | Product[]>(response);
    return data;
  },

  getById: async (id: number): Promise<Product> => {
    const response = await fetch(`${API_BASE_URL}${process.env.REACT_APP_PRODUCTS_URL || '/products/'}${id}/`, {
      headers: { 'Content-Type': 'application/json' }
    });
    return handleResponse<Product>(response);
  },

  getInStock: async (): Promise<Product[]> => {
    const response = await fetch(`${API_BASE_URL}${process.env.REACT_APP_PRODUCTS_IN_STOCK_URL || '/products/in_stock/'}`, {
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await handleResponse<Product[]>(response);
    return data;
  }
};

// Boxes API
export const boxesAPI = {
  getAll: async (): Promise<BoxSize[]> => {
    const response = await fetch(`${API_BASE_URL}${process.env.REACT_APP_BOXES_URL || '/boxes/'}`, {
      headers: { 'Content-Type': 'application/json' }
    });
    const data = await handleResponse<any>(response);
    
    // Handle paginated response or direct array
    const boxesData = Array.isArray(data) ? data : (data.results || []);
    
    // Map Django backend fields to frontend fields
    const mappedBoxes: BoxSize[] = boxesData.map((box: any) => ({
      id: box.id,
      name: box.name,
      capacity: box.size || box.capacity, // Django uses 'size', frontend expects 'capacity'
      price: parseFloat(box.base_price || box.price || 0), // Django uses 'base_price', frontend expects 'price'
      description: box.description
    }));
    
    return mappedBoxes;
  }
};

// Note: Cart API endpoints don't exist in the backend
// The system uses guest orders instead of persistent carts

// Custom Boxes API
export const customBoxesAPI = {
  createBox: async (boxData: {
    box_id: number;
    items: { product_id: number; quantity: number }[];
  }): Promise<CustomBox> => {
    try {
      // IMPORTANT: URL must end with trailing slash for Django compatibility
      const url = `${API_BASE_URL}${process.env.REACT_APP_CUSTOM_BOXES_CREATE_URL || '/custom-boxes/create_box/'}`;

      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // No authentication required for this endpoint
        },
        body: JSON.stringify(boxData)
      });
      return handleResponse<CustomBox>(response);
    } catch (error) {
      console.error('Error creating custom box:', error);
      throw new Error('Failed to create custom box. Please try again.');
    }
  }
};

// Orders API
export const ordersAPI = {
  getAll: async (): Promise<Order[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}${process.env.REACT_APP_ORDERS_URL || '/orders/'}`, {
        headers: { 'Content-Type': 'application/json' }
      });
      return handleResponse<Order[]>(response);
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw new Error('Failed to fetch orders. Please try again.');
    }
  },

  getById: async (id: number): Promise<Order> => {
    try {
      const response = await fetch(`${API_BASE_URL}${process.env.REACT_APP_ORDERS_URL || '/orders/'}${id}/`, {
        headers: { 'Content-Type': 'application/json' }
      });
      return handleResponse<Order>(response);
    } catch (error) {
      console.error('Error fetching order:', error);
      throw new Error('Failed to fetch order. Please try again.');
    }
  },

  create: async (orderData: {
    shipping_address: string;
    shipping_city: string;
    shipping_postcode: string;
    shipping_country: string;
    contact_email: string;
    contact_phone: string;
    total_amount: number;
    items?: { product_id: number; quantity: number }[];
    custom_boxes?: { box_id: number; items: { product_id: number; quantity: number }[] }[];
  }): Promise<Order> => {
    try {
      const response = await fetch(`${API_BASE_URL}${process.env.REACT_APP_ORDERS_URL || '/orders/'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      return handleResponse<Order>(response);
    } catch (error) {
      console.error('Error creating order:', error);
      throw new Error('Failed to create order. Please try again.');
    }
  },

  createGuest: async (orderData: {
    shipping_address: string;
    shipping_city: string;
    shipping_postcode: string;
    shipping_country: string;
    contact_email: string;
    contact_phone: string;
    total_amount: number;
    items?: { product_id: number; quantity: number }[];
    custom_boxes?: { box_id: number; items: { product_id: number; quantity: number }[] }[];
  }): Promise<Order> => {
    try {
      const response = await fetch(`${API_BASE_URL}/guest-order/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });
      return handleResponse<Order>(response);
    } catch (error) {
      console.error('Error creating guest order:', error);
      throw new Error('Failed to create order. Please try again.');
    }
  },

  cancel: async (orderId: number): Promise<ApiResponse<{ message: string }>> => {
    try {
      const response = await fetch(`${API_BASE_URL}${process.env.REACT_APP_ORDERS_CANCEL_URL || '/orders/'}${orderId}/cancel/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      return handleResponse<ApiResponse<{ message: string }>>(response);
    } catch (error) {
      console.error('Error canceling order:', error);
      throw new Error('Failed to cancel order. Please try again.');
    }
  }
};
