export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'CONSUMER' | 'COURIER' | 'MERCHANT_OWNER' | 'MERCHANT_STAFF' | 'ADMIN';
  isEmailVerified: boolean;
  ageVerifiedAt?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category: string;
  brand?: string;
  nicotineStrength?: string;
  flavor?: string;
  price: number;
  imageUrl?: string;
  stock: number;
  ageRestricted: boolean;
  minAge: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  deliveryFee: number;
  serviceFee: number;
  tip: number;
  total: number;
  estimatedDelivery?: string;
  courier?: CourierInfo;
}

export interface OrderItem {
  id: string;
  product: Product;
  quantity: number;
  price: number;
  total: number;
}

export interface CourierInfo {
  id: string;
  name: string;
  photo?: string;
  vehicle: string;
  rating: number;
  currentLat?: number;
  currentLng?: number;
}

export type OrderStatus = 
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'DISPATCHED'
  | 'IN_TRANSIT'
  | 'ARRIVED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED';

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface KycStatus {
  id: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'APPROVED' | 'REJECTED';
  provider: string;
  rejectionReason?: string;
  expiresAt?: string;
}