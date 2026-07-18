/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order, Customer, CourierPerformance, Activity, DistrictReturn } from '../types';

export const initialOrders: Order[] = [
  {
    id: "ORD-9284",
    customerName: "Tanvir Rahman",
    phone: "+8801712445588",
    email: "tanvir.rahman@gmail.com",
    location: "House 24, Road 4, Dhanmondi",
    district: "Dhaka",
    division: "Dhaka",
    amount: 4500,
    items: "Premium Leather Wallet x1, Slim Fit Chino x1",
    date: "2026-07-17T14:32:00Z",
    courier: "Pathao",
    status: "Pending",
    fraudScore: 12,
    notes: "Customer requested delivery after 4:00 PM."
  },
  {
    id: "ORD-9283",
    customerName: "Nusrat Jahan Sonal",
    phone: "+8801987552211",
    email: "nusrat.sonal@yahoo.com",
    location: "Flat 4B, Shahnawaz Tower, Nasirabad",
    district: "Chittagong",
    division: "Chittagong",
    amount: 12500,
    items: "Premium Muslin Saree x1",
    date: "2026-07-17T11:15:00Z",
    courier: "Steadfast",
    status: "Approved",
    fraudScore: 8,
    notes: "Pre-paid 2000 BDT via bKash. Balance COD."
  },
  {
    id: "ORD-9282",
    customerName: "Fahim Ahmed",
    phone: "+8801552336699",
    email: "fahim.ahmed@outlook.com",
    location: "Holding 120, Upashahar",
    district: "Sylhet",
    division: "Sylhet",
    amount: 6800,
    items: "Wireless ANC Earbuds Pro x1",
    date: "2026-07-16T21:40:00Z",
    courier: "RedX",
    status: "Dispatched",
    trackingId: "RX-8827-019",
    fraudScore: 15
  },
  {
    id: "ORD-9281",
    customerName: "Kazi Sadia Islam",
    phone: "+8801311556677",
    email: "sadia.islam@gmail.com",
    location: "Plot 15, Sector 11, Uttara",
    district: "Dhaka",
    division: "Dhaka",
    amount: 3200,
    items: "Organic Skincare Gift Set x1",
    date: "2026-07-16T18:10:00Z",
    courier: "Pathao",
    status: "Delivered",
    trackingId: "P-9883610",
    fraudScore: 5
  },
  {
    id: "ORD-9280",
    customerName: "Arifur Zaman",
    phone: "+8801819443322",
    email: "arif.zaman@hotmail.com",
    location: "Miapara Road, Ghoramara",
    district: "Rajshahi",
    division: "Rajshahi",
    amount: 8900,
    items: "Mechanical Keyboard (Blue Switch) x1",
    date: "2026-07-16T15:05:00Z",
    courier: "Paperfly",
    status: "Returned",
    fraudScore: 78,
    returnReason: "Customer phone switched off & refused delivery at doorstep",
    notes: "High return probability flagged by algorithm previously."
  },
  {
    id: "ORD-9279",
    customerName: "Mehedi Hasan Mirza",
    phone: "+8801777221100",
    email: "mehedi.mirza@gmail.com",
    location: "Holding 54, Choto Banagram",
    district: "Rajshahi",
    division: "Rajshahi",
    amount: 5400,
    items: "Casual Denim Jacket (Black) x1",
    date: "2026-07-15T09:40:00Z",
    courier: "Steadfast",
    status: "Delivered",
    trackingId: "SF-9928174",
    fraudScore: 14
  },
  {
    id: "ORD-9278",
    customerName: "Tahmina Chowdhury",
    phone: "+8801612334455",
    email: "tahmina.chow@gmail.com",
    location: "Baitul Aman Housing Society, Adabor",
    district: "Dhaka",
    division: "Dhaka",
    amount: 15500,
    items: "Premium Handloom Kurti x3, Silk Dupatta x2",
    date: "2026-07-15T08:20:00Z",
    courier: "Pathao",
    status: "Delivered",
    trackingId: "P-9882516",
    fraudScore: 3
  },
  {
    id: "ORD-9277",
    customerName: "Zahidul Iqbal",
    phone: "+8801755112233",
    email: "zahidul.iqbal@gmail.com",
    location: "College Road, Sadar",
    district: "Bogra",
    division: "Rajshahi",
    amount: 1200,
    items: "Polarized Sunglasses V2 x1",
    date: "2026-07-14T23:15:00Z",
    courier: "eCourier",
    status: "Returned",
    fraudScore: 92,
    returnReason: "Fake address details - courier could not locate house.",
    notes: "Potential malicious order. Phone didn't verify."
  },
  {
    id: "ORD-9276",
    customerName: "Srabonti Dey",
    phone: "+8801912887766",
    email: "srabonti.dey@gmail.com",
    location: "Sujat Nagar, Lamabazar",
    district: "Sylhet",
    division: "Sylhet",
    amount: 4300,
    items: "Handcrafted Ceramic Vase x2",
    date: "2026-07-14T19:44:00Z",
    courier: "Steadfast",
    status: "Delivered",
    trackingId: "SF-9921102",
    fraudScore: 21
  },
  {
    id: "ORD-9275",
    customerName: "Imran Khan",
    phone: "+8801711223344",
    email: "imran.khan@gmail.com",
    location: "House 12, Road 2, Nirala R/A",
    district: "Khulna",
    division: "Khulna",
    amount: 9800,
    items: "Genuine Leather Loafers x1",
    date: "2026-07-14T15:22:00Z",
    courier: "RedX",
    status: "Fraud Alert",
    fraudScore: 98,
    notes: "Flagged: Same IP placed 5 different orders with different names."
  },
  {
    id: "ORD-9274",
    customerName: "Zubayer Al Mahmud",
    phone: "+8801822446688",
    email: "zubayer.mahmud@outlook.com",
    location: "Zilla School Road",
    district: "Comilla",
    division: "Chittagong",
    amount: 3900,
    items: "Premium Cotton Panjabi x1",
    date: "2026-07-13T12:30:00Z",
    courier: "Pathao",
    status: "Delivered",
    trackingId: "P-9812519",
    fraudScore: 10
  },
  {
    id: "ORD-9273",
    customerName: "Tasnim Ara",
    phone: "+8801556112233",
    email: "tasnim.ara@yahoo.com",
    location: "Mymensingh Cantonment Area",
    district: "Mymensingh",
    division: "Mymensingh",
    amount: 6200,
    items: "Wireless Vertical Mouse x1, Memory Foam Cushion x1",
    date: "2026-07-13T10:10:00Z",
    courier: "eCourier",
    status: "Hold",
    fraudScore: 45,
    notes: "Customer called to hold shipping until July 25th due to travel."
  }
];

export const initialCustomers: Customer[] = [
  {
    id: "CUST-4091",
    name: "Tanvir Rahman",
    phone: "+8801712445588",
    email: "tanvir.rahman@gmail.com",
    district: "Dhaka",
    totalSpent: 45000,
    orderCount: 8,
    deliverySuccessRate: 100,
    riskScore: 5,
    phoneVerified: true,
    status: "VIP"
  },
  {
    id: "CUST-4092",
    name: "Nusrat Jahan Sonal",
    phone: "+8801987552211",
    email: "nusrat.sonal@yahoo.com",
    district: "Chittagong",
    totalSpent: 38400,
    orderCount: 4,
    deliverySuccessRate: 100,
    riskScore: 2,
    phoneVerified: true,
    status: "VIP"
  },
  {
    id: "CUST-4093",
    name: "Fahim Ahmed",
    phone: "+8801552336699",
    email: "fahim.ahmed@outlook.com",
    district: "Sylhet",
    totalSpent: 12500,
    orderCount: 3,
    deliverySuccessRate: 66,
    riskScore: 18,
    phoneVerified: true,
    status: "Active"
  },
  {
    id: "CUST-4094",
    name: "Kazi Sadia Islam",
    phone: "+8801311556677",
    email: "sadia.islam@gmail.com",
    district: "Dhaka",
    totalSpent: 8200,
    orderCount: 2,
    deliverySuccessRate: 100,
    riskScore: 4,
    phoneVerified: true,
    status: "Active"
  },
  {
    id: "CUST-4095",
    name: "Arifur Zaman",
    phone: "+8801819443322",
    email: "arif.zaman@hotmail.com",
    district: "Rajshahi",
    totalSpent: 17800,
    orderCount: 5,
    deliverySuccessRate: 40,
    riskScore: 68,
    phoneVerified: true,
    status: "Flagged",
    notes: "Multiple returns registered in other shops using CRM shared network."
  },
  {
    id: "CUST-4096",
    name: "Mehedi Hasan Mirza",
    phone: "+8801777221100",
    email: "mehedi.mirza@gmail.com",
    district: "Rajshahi",
    totalSpent: 16200,
    orderCount: 3,
    deliverySuccessRate: 100,
    riskScore: 8,
    phoneVerified: true,
    status: "Active"
  },
  {
    id: "CUST-4097",
    name: "Zahidul Iqbal",
    phone: "+8801755112233",
    email: "zahidul.iqbal@gmail.com",
    district: "Bogra",
    totalSpent: 1200,
    orderCount: 1,
    deliverySuccessRate: 0,
    riskScore: 92,
    phoneVerified: false,
    status: "Flagged",
    notes: "Unreachable number, fake shipping information."
  },
  {
    id: "CUST-4098",
    name: "Imran Khan",
    phone: "+8801711223344",
    email: "imran.khan@gmail.com",
    district: "Khulna",
    totalSpent: 0,
    orderCount: 1,
    deliverySuccessRate: 0,
    riskScore: 98,
    phoneVerified: false,
    status: "Flagged"
  }
];

export const initialCouriers: CourierPerformance[] = [
  {
    name: "Pathao",
    deliverySuccessRate: 91.5,
    avgDeliveryTimeDays: 1.8,
    totalOrders: 1540,
    codPendingAmount: 184500,
    handlingFeePercentage: 1.0,
    rating: 4.8
  },
  {
    name: "Steadfast",
    deliverySuccessRate: 93.2,
    avgDeliveryTimeDays: 1.6,
    totalOrders: 1820,
    codPendingAmount: 245000,
    handlingFeePercentage: 0.8,
    rating: 4.9
  },
  {
    name: "RedX",
    deliverySuccessRate: 84.8,
    avgDeliveryTimeDays: 2.5,
    totalOrders: 950,
    codPendingAmount: 64200,
    handlingFeePercentage: 1.2,
    rating: 4.2
  },
  {
    name: "Paperfly",
    deliverySuccessRate: 81.0,
    avgDeliveryTimeDays: 2.9,
    totalOrders: 620,
    codPendingAmount: 28000,
    handlingFeePercentage: 1.5,
    rating: 3.8
  },
  {
    name: "eCourier",
    deliverySuccessRate: 86.5,
    avgDeliveryTimeDays: 2.1,
    totalOrders: 480,
    codPendingAmount: 43500,
    handlingFeePercentage: 1.1,
    rating: 4.3
  }
];

export const districtReturnRates: DistrictReturn[] = [
  { district: "Dhaka", division: "Dhaka", totalOrders: 2840, returnRate: 6.8, riskLevel: "Low" },
  { district: "Chittagong", division: "Chittagong", totalOrders: 1120, returnRate: 9.2, riskLevel: "Low" },
  { district: "Sylhet", division: "Sylhet", totalOrders: 540, returnRate: 11.5, riskLevel: "Medium" },
  { district: "Rajshahi", division: "Rajshahi", totalOrders: 410, returnRate: 14.8, riskLevel: "Medium" },
  { district: "Bogra", division: "Rajshahi", totalOrders: 320, returnRate: 18.4, riskLevel: "High" },
  { district: "Khulna", division: "Khulna", totalOrders: 480, returnRate: 10.1, riskLevel: "Medium" },
  { district: "Barisal", division: "Barisal", totalOrders: 190, returnRate: 21.3, riskLevel: "High" },
  { district: "Rangpur", division: "Rangpur", totalOrders: 230, returnRate: 16.5, riskLevel: "High" },
  { district: "Mymensingh", division: "Mymensingh", totalOrders: 290, returnRate: 12.2, riskLevel: "Medium" },
  { district: "Cox's Bazar", division: "Chittagong", totalOrders: 150, returnRate: 22.8, riskLevel: "High" }
];

export const salesTrend = [
  { month: "Jan", sales: 1250000, orders: 480, returns: 45 },
  { month: "Feb", sales: 1420000, orders: 540, returns: 52 },
  { month: "Mar", sales: 1850000, orders: 690, returns: 68 },
  { month: "Apr", sales: 2450000, orders: 920, returns: 94 },
  { month: "May", sales: 2100000, orders: 810, returns: 85 },
  { month: "Jun", sales: 2890000, orders: 1100, returns: 102 },
  { month: "Jul", sales: 3450000, orders: 1284, returns: 112 }
];

export const orderFunnelData = [
  { name: "Website Visits", value: 120000, fill: "#3B82F6" },
  { name: "Add To Cart", value: 45000, fill: "#2563EB" },
  { name: "Initiate Checkout", value: 24000, fill: "#1D4ED8" },
  { name: "Placed COD Order", value: 12840, fill: "#1E3A8A" },
  { name: "Dispatched", value: 11480, fill: "#16A34A" },
  { name: "Delivered Successfully", value: 10210, fill: "#059669" }
];

export const initialActivities: Activity[] = [
  {
    id: "act-1",
    type: "order_create",
    user: "System",
    message: "New order ORD-9284 received from Dhanmondi, Dhaka. Value: ৳4,500.",
    timestamp: "2026-07-17T14:32:00Z",
    severity: "info"
  },
  {
    id: "act-2",
    type: "fraud_block",
    user: "AeroShield AI",
    message: "Fraud Alert raised for ORD-9275 (Customer: Imran Khan). Fraud Score: 98%. Flagged IP clustering.",
    timestamp: "2026-07-14T15:22:00Z",
    severity: "danger"
  },
  {
    id: "act-3",
    type: "courier_dispatch",
    user: "Rashed (Warehouse Manager)",
    message: "Dispatched ORD-9282 to Sylhet via RedX. Tracking ID: RX-8827-019.",
    timestamp: "2026-07-16T21:40:00Z",
    severity: "success"
  },
  {
    id: "act-4",
    type: "cod_received",
    user: "Steadfast API",
    message: "COD cash collected: ৳12,500 from Nusrat Jahan (ORD-9283) in Chittagong. Status updated to Approved.",
    timestamp: "2026-07-17T11:15:00Z",
    severity: "success"
  },
  {
    id: "act-5",
    type: "order_status",
    user: "Pathao webhook",
    message: "Order ORD-9278 marked as DELIVERED in Adabor, Dhaka.",
    timestamp: "2026-07-15T12:20:00Z",
    severity: "success"
  },
  {
    id: "act-6",
    type: "order_status",
    user: "System",
    message: "ORD-9280 marked as RETURNED. Reason: 'Refused delivery at doorstep'.",
    timestamp: "2026-07-16T18:00:00Z",
    severity: "warning"
  }
];

export const topAgents = [
  { name: "Mahnaz Chowdhury", salesSolved: 142, returnAvoided: 18, rating: 4.9 },
  { name: "Saimun Sifat", salesSolved: 125, returnAvoided: 14, rating: 4.8 },
  { name: "Sabrina Yasmin", salesSolved: 110, returnAvoided: 22, rating: 4.7 },
  { name: "Zeeshan Haider", salesSolved: 98, returnAvoided: 8, rating: 4.5 }
];
