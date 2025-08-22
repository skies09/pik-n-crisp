export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: Category;
  stock_quantity: number;
  available: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: number;
  product: Product;
  quantity: number;
  price: number;
}

export interface BoxSize {
  id: number;
  name: string;
  capacity: number;
  price: number;
  description: string;
}

export interface CustomBox {
  id: number;
  size: BoxSize;
  items: CartItem[];
  total_price: number;
  created_at: string;
}

export interface Order {
  id: number;
  items: CartItem[];
  custom_boxes: CustomBox[];
  total_price: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  updated_at: string;
  shipping_address: ShippingAddress;
  user: User;
}

export interface ShippingAddress {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  country: string;
}

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  username: string;
}

export interface Cart {
  id: number;
  user: User;
  items: CartItem[];
  custom_boxes: CustomBox[];
  total_price: number;
  created_at: string;
  updated_at: string;
}



export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: 'success' | 'error';
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
