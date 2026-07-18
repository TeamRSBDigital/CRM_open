/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  location: string;
  district: string;
  division: 'Dhaka' | 'Chittagong' | 'Sylhet' | 'Rajshahi' | 'Khulna' | 'Barisal' | 'Rangpur' | 'Mymensingh';
  amount: number;
  items: string;
  date: string;
  courier: 'Pathao' | 'Steadfast' | 'RedX' | 'Paperfly' | 'eCourier' | 'Unassigned';
  status: 'Pending' | 'Approved' | 'Dispatched' | 'Delivered' | 'Returned' | 'Hold' | 'Fraud Alert';
  fraudScore: number; // 0 to 100
  trackingId?: string;
  returnReason?: string;
  notes?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  district: string;
  totalSpent: number;
  orderCount: number;
  deliverySuccessRate: number; // percentage (e.g. 92)
  riskScore: number; // 0 to 100
  phoneVerified: boolean;
  notes?: string;
  status: 'Active' | 'Flagged' | 'VIP';
}

export interface CourierPerformance {
  name: 'Pathao' | 'Steadfast' | 'RedX' | 'Paperfly' | 'eCourier';
  deliverySuccessRate: number; // e.g. 88
  avgDeliveryTimeDays: number;
  totalOrders: number;
  codPendingAmount: number;
  handlingFeePercentage: number;
  rating: number; // 0 - 5.0
}

export interface Activity {
  id: string;
  type: 'order_create' | 'order_status' | 'courier_dispatch' | 'fraud_block' | 'cod_received' | 'user_login';
  user: string;
  message: string;
  timestamp: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
}

export interface DistrictReturn {
  district: string;
  division: string;
  totalOrders: number;
  returnRate: number; // e.g. 15 (means 15%)
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AnalyticsSummary {
  totalSales: number;
  salesGrowth: number;
  totalOrders: number;
  ordersGrowth: number;
  totalCustomers: number;
  customersGrowth: number;
  returnRate: number; // e.g. 11.2
  returnRateChange: number;
  averageFraudScore: number;
  liveUsers: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  description?: string;
}

export interface CatalogAttribute {
  id: string;
  name: string;
  slug: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  sku: string;
  price: number;
  stock: number;
  attributeValues: Record<string, string>; // e.g., { 'color': 'Red', 'size': 'M' }
}

export interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  type: 'simple' | 'variable';
  basePrice: number;
  costPrice: number;
  sku: string;
  categoryId: string | null;
  brand: string;
  status: 'Draft' | 'Active' | 'Archived';
  description?: string;
  image?: string;
  variants?: ProductVariant[];
  attributes?: string[]; // IDs of CatalogAttribute
}

