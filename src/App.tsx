/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './components/DashboardView';
import { OrdersView } from './components/OrdersView';
import { CustomersView } from './components/CustomersView';
import { CourierReturnsView } from './components/CourierReturnsView';
import { AiCopilotView } from './components/AiCopilotView';
import { ArchitectureView } from './components/ArchitectureView';
import { ProductCatalogView } from './components/ProductCatalogView';
import { CommandPalette } from './components/CommandPalette';
import {
  Modal,
  Drawer,
  Toast,
  Button,
  Input,
  Badge,
  ToastMessage,
  Accordion
} from './components/ui/CustomUI';
import { initialOrders, initialCustomers } from './data/mockData';
import { Order, Customer } from './types';
import { AnimatePresence } from 'motion/react';
import {
  Sparkles,
  ShoppingBag,
  Users,
  MapPin,
  Calendar,
  AlertTriangle,
  FileText,
  Truck,
  DollarSign,
  Verified
} from 'lucide-react';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Core Dynamic Datasets State
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);

  // Overlay Controls
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);

  // Toast System State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Capture global Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Display Toast helper
  const showToast = (
    title: string,
    description: string,
    type: 'info' | 'success' | 'warning' | 'danger'
  ) => {
    const newToast: ToastMessage = {
      id: Math.random().toString(),
      title,
      description,
      type
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Form Fields for Manual Order Creation
  const [newOrderForm, setNewOrderForm] = useState({
    customerName: '',
    phone: '',
    location: '',
    district: 'Dhaka',
    division: 'Dhaka' as Order['division'],
    amount: '',
    items: '',
    courier: 'Unassigned' as Order['courier'],
    notes: ''
  });

  const handleCreateOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!newOrderForm.customerName.trim() || !newOrderForm.phone.trim() || !newOrderForm.amount.trim()) {
      showToast("Validation Error", "Please provide a customer name, phone number, and invoice value.", "warning");
      return;
    }

    const bdtAmount = parseFloat(newOrderForm.amount);
    if (isNaN(bdtAmount) || bdtAmount <= 0) {
      showToast("Validation Error", "Amount must be a positive numeric value.", "warning");
      return;
    }

    // Determine division based on district (simplified lookup)
    let division: Order['division'] = 'Dhaka';
    const dist = newOrderForm.district;
    if (dist === 'Chittagong' || dist === "Cox's Bazar" || dist === 'Comilla') division = 'Chittagong';
    else if (dist === 'Sylhet') division = 'Sylhet';
    else if (dist === 'Rajshahi' || dist === 'Bogra') division = 'Rajshahi';
    else if (dist === 'Khulna') division = 'Khulna';
    else if (dist === 'Barisal') division = 'Barisal';

    // Auto-detect high fraud risk based on parameters (e.g. if amount > 15,000 and unverified number)
    const isSuspicious = bdtAmount > 15000 || !newOrderForm.phone.startsWith('+8801');
    const autoFraudScore = isSuspicious ? Math.floor(Math.random() * 30) + 65 : Math.floor(Math.random() * 25);

    const createdOrder: Order = {
      id: `ORD-${Math.floor(Math.random() * 9000) + 1000}`,
      customerName: newOrderForm.customerName,
      phone: newOrderForm.phone,
      email: `${newOrderForm.customerName.toLowerCase().replace(/\s+/g, '')}@example.com`,
      location: newOrderForm.location || "N/A",
      district: newOrderForm.district,
      division,
      amount: bdtAmount,
      items: newOrderForm.items || "Standard General Parcel Items",
      date: new Date().toISOString(),
      courier: newOrderForm.courier,
      status: autoFraudScore > 65 ? 'Fraud Alert' : 'Pending',
      fraudScore: autoFraudScore,
      notes: newOrderForm.notes
    };

    // Prepend to orders state
    setOrders((prev) => [createdOrder, ...prev]);

    // Add to customers state if new phone, or update Spent
    setCustomers((prev) => {
      const matchIdx = prev.findIndex(c => c.phone === createdOrder.phone);
      if (matchIdx > -1) {
        return prev.map((c, i) => i === matchIdx ? { ...c, totalSpent: c.totalSpent + createdOrder.amount, orderCount: c.orderCount + 1 } : c);
      } else {
        const newCust: Customer = {
          id: `CUST-${Math.floor(Math.random() * 9000) + 1000}`,
          name: createdOrder.customerName,
          phone: createdOrder.phone,
          email: createdOrder.email,
          district: createdOrder.district,
          totalSpent: createdOrder.amount,
          orderCount: 1,
          deliverySuccessRate: 100,
          riskScore: Math.round(autoFraudScore * 0.8),
          phoneVerified: createdOrder.phone.startsWith('+8801') && createdOrder.phone.length === 14,
          status: 'Active'
        };
        return [newCust, ...prev];
      }
    });

    setIsNewOrderModalOpen(false);

    // Toast Alert
    showToast(
      "Order Captured Successfully",
      `Created ${createdOrder.id} for ${createdOrder.customerName}. Value: ৳${createdOrder.amount.toLocaleString()} BDT.`,
      autoFraudScore > 65 ? "warning" : "success"
    );

    // Reset Form fields
    setNewOrderForm({
      customerName: '',
      phone: '',
      location: '',
      district: 'Dhaka',
      division: 'Dhaka',
      amount: '',
      items: '',
      courier: 'Unassigned',
      notes: ''
    });
  };

  // Status/Courier Updater inside Drawer Details
  const updateDrawerOrderStatus = (status: Order['status']) => {
    if (!selectedOrderDetails) return;
    setOrders(prev =>
      prev.map(o => (o.id === selectedOrderDetails.id ? { ...o, status } : o))
    );
    setSelectedOrderDetails(prev => prev ? { ...prev, status } : null);
    showToast("Status Updated", `Order ${selectedOrderDetails.id} is now ${status}.`, "success");
  };

  const updateDrawerOrderCourier = (courier: Order['courier']) => {
    if (!selectedOrderDetails) return;
    setOrders(prev =>
      prev.map(o => (o.id === selectedOrderDetails.id ? { ...o, courier } : o))
    );
    setSelectedOrderDetails(prev => prev ? { ...prev, courier } : null);
    showToast("Courier Assigned", `Assigned ${selectedOrderDetails.id} to ${courier}.`, "success");
  };

  return (
    <div className="flex bg-[#09090B] dot-grid text-white min-h-screen font-sans overflow-x-hidden select-none">
      {/* 1. Sidebar Panel */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onShowToast={showToast}
      />

      {/* 2. Main Content Board */}
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          onOpenNewOrderModal={() => setIsNewOrderModalOpen(true)}
          onShowToast={showToast}
        />

        {/* Dynamic Inner View Switch */}
        <div className="flex-1 overflow-y-auto p-6 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              orders={orders}
              onOpenNewOrderModal={() => setIsNewOrderModalOpen(true)}
              onShowToast={showToast}
              setActiveTab={setActiveTab}
              onSelectOrder={setSelectedOrderDetails}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              setOrders={setOrders}
              onSelectOrder={setSelectedOrderDetails}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersView
              customers={customers}
              setCustomers={setCustomers}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'courier' && (
            <CourierReturnsView
              onShowToast={showToast}
            />
          )}

          {activeTab === 'catalog' && (
            <ProductCatalogView
              onShowToast={showToast}
            />
          )}

          {activeTab === 'ai_copilot' && (
            <AiCopilotView
              onShowToast={showToast}
            />
          )}

          {activeTab === 'architecture' && (
            <ArchitectureView
              onShowToast={showToast}
            />
          )}
        </div>
      </div>

      {/* 3. Global command palette overlay (Cmd+K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        setActiveTab={setActiveTab}
        onOpenNewOrderModal={() => setIsNewOrderModalOpen(true)}
        onShowToast={showToast}
      />

      {/* 4. Manual Order Capture Modal */}
      <Modal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
        title="Capture Manual CRM Order"
      >
        <form onSubmit={handleCreateOrderSubmit} className="space-y-4 text-left">
          <Input
            label="Buyer Name"
            placeholder="e.g. Fahim Ahmed"
            value={newOrderForm.customerName}
            onChange={(e) => setNewOrderForm(prev => ({ ...prev, customerName: e.target.value }))}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Phone (+880)"
              placeholder="e.g. +8801711223344"
              value={newOrderForm.phone}
              onChange={(e) => setNewOrderForm(prev => ({ ...prev, phone: e.target.value }))}
              required
            />
            <Input
              label="Amount (BDT ৳)"
              placeholder="e.g. 4500"
              type="number"
              value={newOrderForm.amount}
              onChange={(e) => setNewOrderForm(prev => ({ ...prev, amount: e.target.value }))}
              required
            />
          </div>

          <Input
            label="Shipping Address"
            placeholder="House, Road, Apartment Details..."
            value={newOrderForm.location}
            onChange={(e) => setNewOrderForm(prev => ({ ...prev, location: e.target.value }))}
          />

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Shipping District
              </label>
              <select
                value={newOrderForm.district}
                onChange={(e) => setNewOrderForm(prev => ({ ...prev, district: e.target.value }))}
                className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="Dhaka">Dhaka</option>
                <option value="Chittagong">Chittagong</option>
                <option value="Sylhet">Sylhet</option>
                <option value="Rajshahi">Rajshahi</option>
                <option value="Bogra">Bogra</option>
                <option value="Khulna">Khulna</option>
                <option value="Barisal">Barisal</option>
                <option value="Rangpur">Rangpur</option>
                <option value="Mymensingh">Mymensingh</option>
                <option value="Cox's Bazar">Cox's Bazar</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Assign Courier
              </label>
              <select
                value={newOrderForm.courier}
                onChange={(e) => setNewOrderForm(prev => ({ ...prev, courier: e.target.value as any }))}
                className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="Unassigned">Unassigned (Decide Later)</option>
                <option value="Pathao">Pathao</option>
                <option value="Steadfast">Steadfast</option>
                <option value="RedX">RedX</option>
                <option value="Paperfly">Paperfly</option>
                <option value="eCourier">eCourier</option>
              </select>
            </div>
          </div>

          <Input
            label="Product Items Breakdown"
            placeholder="e.g. Leather Wallet x1, Cotton Chino x1"
            value={newOrderForm.items}
            onChange={(e) => setNewOrderForm(prev => ({ ...prev, items: e.target.value }))}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Verification Notes
            </label>
            <textarea
              placeholder="e.g. Call before dispatching..."
              value={newOrderForm.notes}
              onChange={(e) => setNewOrderForm(prev => ({ ...prev, notes: e.target.value }))}
              rows={2}
              className="bg-[#18181B] border border-[#27272A] rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="flex gap-2 justify-end pt-3">
            <Button variant="ghost" type="button" onClick={() => setIsNewOrderModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Capture & Verify
            </Button>
          </div>
        </form>
      </Modal>

      {/* 5. Collapsible Order Details Drawer Sidebar */}
      <Drawer
        isOpen={selectedOrderDetails !== null}
        onClose={() => setSelectedOrderDetails(null)}
        title={`Review Order Details`}
      >
        {selectedOrderDetails && (
          <div className="space-y-6 text-left">
            {/* Top Order Summary Box */}
            <div className="bg-[#111827] border border-[#27272A] rounded-xl p-4 space-y-3 relative">
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono font-bold text-white">{selectedOrderDetails.id}</span>
                <Badge
                  variant={
                    selectedOrderDetails.status === 'Delivered' ? 'success' :
                    selectedOrderDetails.status === 'Returned' ? 'danger' :
                    selectedOrderDetails.status === 'Approved' ? 'primary' :
                    selectedOrderDetails.status === 'Hold' ? 'warning' :
                    selectedOrderDetails.status === 'Fraud Alert' ? 'danger' : 'neutral'
                  }
                >
                  {selectedOrderDetails.status}
                </Badge>
              </div>

              <div>
                <span className="text-[9px] text-[#A1A1AA] uppercase tracking-wider font-bold">Invoiced Amount</span>
                <h4 className="text-xl font-bold text-white font-mono mt-0.5">৳{selectedOrderDetails.amount.toLocaleString()} BDT</h4>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                <Calendar className="w-3.5 h-3.5" />
                <span>Received: {new Date(selectedOrderDetails.date).toLocaleString()}</span>
              </div>
            </div>

            {/* Quick State modifiers (Dropboxes) */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Update Pipeline</label>
                <select
                  value={selectedOrderDetails.status}
                  onChange={(e) => updateDrawerOrderStatus(e.target.value as any)}
                  className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-2 py-1.5 text-xs text-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Dispatched">Dispatched</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Returned">Returned</option>
                  <option value="Hold">On Hold</option>
                  <option value="Fraud Alert">Fraud Alert</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Assign Courier</label>
                <select
                  value={selectedOrderDetails.courier}
                  onChange={(e) => updateDrawerOrderCourier(e.target.value as any)}
                  className="w-full bg-[#09090B] border border-[#27272A] rounded-lg px-2 py-1.5 text-xs text-white"
                >
                  <option value="Unassigned">Unassigned</option>
                  <option value="Pathao">Pathao</option>
                  <option value="Steadfast">Steadfast</option>
                  <option value="RedX">RedX</option>
                  <option value="Paperfly">Paperfly</option>
                  <option value="eCourier">eCourier</option>
                </select>
              </div>
            </div>

            {/* Fraud Shield Analysis Accordion */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider block">Security Audit</label>
              <div className={`p-3.5 border rounded-xl flex items-start gap-3 ${
                selectedOrderDetails.fraudScore > 75
                  ? 'bg-[#DC2626]/5 border-[#DC2626]/30'
                  : 'bg-green-500/5 border-green-500/20'
              }`}>
                <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${
                  selectedOrderDetails.fraudScore > 75 ? 'text-[#DC2626]' : 'text-[#16A34A]'
                }`} />
                <div>
                  <h5 className="text-xs font-bold text-white">AeroShield Score: {selectedOrderDetails.fraudScore}%</h5>
                  <p className="text-[11px] text-[#A1A1AA] leading-normal mt-1">
                    {selectedOrderDetails.fraudScore > 75
                      ? "HIGH RISK: Fraud indicator triggered by duplicate buyer coordinates. Recommended action: block and decline."
                      : "SAFE PROFILE: Phone prefix verified, IP location maps accurately to shipping destination."}
                  </p>
                </div>
              </div>
            </div>

            {/* Customer coordinates */}
            <div className="space-y-3.5 border-t border-[#27272A] pt-4">
              <h5 className="text-xs font-bold text-white uppercase tracking-wider">Buyer Coordinates</h5>
              <div className="space-y-2 text-xs text-[#A1A1AA]">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">Name:</span>
                  <span>{selectedOrderDetails.customerName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">Phone:</span>
                  <span>{selectedOrderDetails.phone}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                  <span>{selectedOrderDetails.location}, {selectedOrderDetails.district} ({selectedOrderDetails.division} Division)</span>
                </div>
              </div>
            </div>

            {/* Product description list */}
            <div className="space-y-3 border-t border-[#27272A] pt-4">
              <h5 className="text-xs font-bold text-white uppercase tracking-wider">Package Contents</h5>
              <div className="bg-[#09090B] border border-[#27272A] rounded-lg p-3 text-xs text-[#A1A1AA] leading-relaxed">
                {selectedOrderDetails.items}
              </div>
            </div>

            {/* Accordion: Carrier shipping settings */}
            <Accordion title="Merchant Shipment Rules">
              <span>
                All deliveries inside Dhaka are assigned to Pathao on priority.
                Chittagong and Sylhet divisions automatically dispatch via Steadfast
                for optimum Cash On Delivery (COD) liquidation times.
              </span>
            </Accordion>

            {/* Drawer actions */}
            <div className="flex gap-2 pt-4 border-t border-[#27272A]">
              {selectedOrderDetails.status === 'Fraud Alert' && (
                <Button variant="danger" className="flex-1 cursor-pointer" onClick={() => {
                  setOrders(prev => prev.filter(o => o.id !== selectedOrderDetails.id));
                  setSelectedOrderDetails(null);
                  showToast("Order Blacklisted", "Removed transaction and flagged telephone number.", "danger");
                }}>
                  Decline & Block
                </Button>
              )}
              {selectedOrderDetails.status === 'Pending' && (
                <Button variant="success" className="flex-1 cursor-pointer" onClick={() => updateDrawerOrderStatus('Approved')}>
                  Approve Order
                </Button>
              )}
              <Button variant="secondary" className="flex-1 cursor-pointer" onClick={() => setSelectedOrderDetails(null)}>
                Close Panel
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* 6. Notification Toasts system (Anchored bottom right) */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-2.5 z-50">
        <AnimatePresence>
          {toasts.map((toast) => (
            <Toast key={toast.id} message={toast} onClose={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
