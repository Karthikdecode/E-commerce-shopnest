/** Brand and Category have the same shape. */
export interface Lookup {
  id: number;
  name: string;
  parent_id?: number | null; // categories only
  parent_name?: string | null;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  brand_id: number;
  category_id: number;
  brand_name: string;
  category_name: string;
  parent_category_name?: string | null; // store pages only
  price: number;
  stock: number;
  description: string;
  specifications: string;
  delivery_info: string;
  return_policy: string;
  image_path: string;
  images: string[];
  status: string;
  version: number;
}

export interface CartItem {
  product_id: number;
  qty: number;
}

export interface Order {
  history: { status: string; at: string }[];
  id: number;
  full_name: string;
  mobile: string;
  address: string;
  pincode: string;
  items: { product_id: number; name: string; price: number; qty: number }[];
  total: number;
  payment_method: string;
  payment_status: string;
  status: string;
  created_at: string;
}

export interface Notification {
  id: number;
  message: string;
  link: string;
  is_read: boolean;
  created_at: string;
}

export type UserType = 'ADMIN' | 'CUSTOMER';

export interface User {
  id: number;
  name: string;
  email: string;
  user_type: UserType;
  role_name: string;
  permissions: string[];
  mobile: string | null;
  address: string | null;
  pincode: string | null;
  created_at: string;
}

export interface StaffUser {
  id: number;
  name: string;
  email: string;
  user_type: UserType;
  role_name: string;
  is_active: boolean;
}

export interface Role {
  id: number;
  code: string;
  name: string;
  permissions: string[];
}

export interface Permission {
  id: number;
  code: string;
  module: string;
  action: string;
}

export interface Masterdata {
  id: number;
  domain: string;
  key: string;
  display_text: string;
  value: string | null;
  color: string | null;
  display_order: number;
  is_active: boolean;
  is_system: boolean;
}

export interface Review {
  user_id: number;
  name: string;
  rating: number;
  comment: string;
  created_at: string;
}
