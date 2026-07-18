/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  SlidersHorizontal,
  Download,
  Trash2,
  CheckCircle,
  Truck,
  Eye,
  ChevronDown,
  ArrowUpDown,
  Filter,
  Columns,
  RefreshCw,
  Edit2,
  X,
  AlertTriangle
} from 'lucide-react';
import { Card, Badge, Button, Input, Tooltip } from './ui/CustomUI';
import { Order } from '../types';

interface OrdersViewProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  onSelectOrder: (order: Order) => void;
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  setOrders,
  onSelectOrder,
  onShowToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [courierFilter, setCourierFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<keyof Order>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Column toggle state
  const [visibleColumns, setVisibleColumns] = useState({
    id: true,
    customer: true,
    location: true,
    amount: true,
    items: true,
    courier: true,
    fraudScore: true,
    status: true,
    actions: true
  });
  const [showColumnDropdown, setShowColumnDropdown] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Selected orders for bulk actions
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);

  // Inline edit state
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineStatus, setInlineStatus] = useState<Order['status']>('Pending');
  const [inlineCourier, setInlineCourier] = useState<Order['courier']>('Unassigned');

  // Handle Sort
  const handleSort = (field: keyof Order) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Filter & Sort math
  const filteredAndSortedOrders = useMemo(() => {
    let result = [...orders];

    // Search filter
    if (searchTerm.trim() !== '') {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        o =>
          o.id.toLowerCase().includes(term) ||
          o.customerName.toLowerCase().includes(term) ||
          o.phone.includes(term) ||
          o.items.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      result = result.filter(o => o.status === statusFilter);
    }

    // Courier filter
    if (courierFilter !== 'ALL') {
      result = result.filter(o => o.courier === courierFilter);
    }

    // Sorting
    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      // Handle undefined/nulls
      if (valA === undefined) valA = '';
      if (valB === undefined) valB = '';

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strB) return sortOrder === 'asc' ? -1 : 1;
      if (strA > strB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [orders, searchTerm, statusFilter, courierFilter, sortField, sortOrder]);

  // Paginated subset
  const paginatedOrders = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedOrders.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedOrders, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedOrders.length / itemsPerPage);

  // Bulk selectors
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const idsOnPage = paginatedOrders.map(o => o.id);
      setSelectedOrderIds(prev => Array.from(new Set([...prev, ...idsOnPage])));
    } else {
      const idsOnPage = paginatedOrders.map(o => o.id);
      setSelectedOrderIds(prev => prev.filter(id => !idsOnPage.includes(id)));
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedOrderIds(prev => [...prev, id]);
    } else {
      setSelectedOrderIds(prev => prev.filter(item => item !== id));
    }
  };

  // Bulk actions triggers
  const handleBulkApprove = () => {
    if (selectedOrderIds.length === 0) return;
    setOrders(prev =>
      prev.map(o => (selectedOrderIds.includes(o.id) ? { ...o, status: 'Approved' } : o))
    );
    onShowToast(
      "Bulk Action Success",
      `Approved ${selectedOrderIds.length} selected order(s) successfully.`,
      "success"
    );
    setSelectedOrderIds([]);
  };

  const handleBulkAssignCourier = (courierName: Order['courier']) => {
    if (selectedOrderIds.length === 0) return;
    setOrders(prev =>
      prev.map(o =>
        selectedOrderIds.includes(o.id)
          ? { ...o, courier: courierName, status: o.status === 'Pending' ? 'Approved' : o.status }
          : o
      )
    );
    onShowToast(
      "Bulk Courier Assignment",
      `Assigned ${selectedOrderIds.length} orders to ${courierName}.`,
      "success"
    );
    setSelectedOrderIds([]);
  };

  const handleBulkDelete = () => {
    if (selectedOrderIds.length === 0) return;
    setOrders(prev => prev.filter(o => !selectedOrderIds.includes(o.id)));
    onShowToast(
      "Bulk Action Success",
      `Removed ${selectedOrderIds.length} selected records.`,
      "danger"
    );
    setSelectedOrderIds([]);
  };

  // Inline edits saver
  const saveInlineEdit = (id: string) => {
    setOrders(prev =>
      prev.map(o =>
        o.id === id ? { ...o, status: inlineStatus, courier: inlineCourier } : o
      )
    );
    setInlineEditId(null);
    onShowToast("Order Updated", `Order ${id} details updated inline.`, "success");
  };

  const startInlineEdit = (order: Order) => {
    setInlineEditId(order.id);
    setInlineStatus(order.status);
    setInlineCourier(order.courier);
  };

  // Export simulator
  const handleExportCSV = () => {
    onShowToast("Preparing CSV Export", "Structuring metadata and courier tracking codes...", "info");
    setTimeout(() => {
      onShowToast(
        "Export Complete",
        `Downloaded ${filteredAndSortedOrders.length} order records formatted for BDT ledger systems.`,
        "success"
      );
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Orders CRM Directory</h2>
          <p className="text-xs text-[#A1A1AA]">Manage transactions, assign couriers, trigger verification triggers, and track fraud logs.</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Column Toggle Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowColumnDropdown(!showColumnDropdown)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-white text-xs cursor-pointer"
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Columns</span>
            </button>
            {showColumnDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-[#18181B] border border-[#27272A] rounded-xl shadow-2xl py-2 z-50 text-left">
                <div className="px-3 py-1 border-b border-[#27272A] mb-1">
                  <span className="text-[9px] font-bold text-[#A1A1AA] uppercase tracking-wider">Show/Hide columns</span>
                </div>
                {Object.keys(visibleColumns).map((col) => (
                  <label
                    key={col}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-white cursor-pointer hover:bg-zinc-800"
                  >
                    <input
                      type="checkbox"
                      checked={(visibleColumns as any)[col]}
                      onChange={(e) =>
                        setVisibleColumns(prev => ({ ...prev, [col]: e.target.checked }))
                      }
                      className="rounded border-[#27272A] bg-[#09090B] text-[#2563EB]"
                    />
                    <span className="capitalize">{col.replace(/([A-Z])/g, ' $1')}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <Button variant="secondary" size="sm" onClick={handleExportCSV} className="cursor-pointer">
            <Download className="w-3.5 h-3.5 mr-1.5" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Control bar: Search & Filters */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Text Search */}
          <div className="flex-1">
            <Input
              placeholder="Search by ID, Customer name, items, phone..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              icon={<Search className="w-4 h-4 text-zinc-500" />}
            />
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap gap-2.5 items-center">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#A1A1AA] uppercase">Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-[#09090B] border border-[#27272A] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="ALL">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Dispatched">Dispatched</option>
                <option value="Delivered">Delivered</option>
                <option value="Returned">Returned</option>
                <option value="Hold">On Hold</option>
                <option value="Fraud Alert">Fraud Alert</option>
              </select>
            </div>

            {/* Courier Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#A1A1AA] uppercase">Courier:</span>
              <select
                value={courierFilter}
                onChange={(e) => {
                  setCourierFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-[#09090B] border border-[#27272A] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#2563EB]"
              >
                <option value="ALL">All Couriers</option>
                <option value="Pathao">Pathao</option>
                <option value="Steadfast">Steadfast</option>
                <option value="RedX">RedX</option>
                <option value="Paperfly">Paperfly</option>
                <option value="eCourier">eCourier</option>
                <option value="Unassigned">Unassigned</option>
              </select>
            </div>

            {/* Total Results */}
            <span className="text-xs font-mono text-zinc-500 ml-auto font-medium">
              Matches: {filteredAndSortedOrders.length}
            </span>
          </div>
        </div>
      </Card>

      {/* Bulk action toolbar (Animated when orders are selected) */}
      <AnimatePresence>
        {selectedOrderIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -20, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-[#2563EB]/10 border border-[#2563EB]/30 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 text-left">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 bg-[#2563EB] rounded-full text-white text-xs font-bold flex items-center justify-center">
                  {selectedOrderIds.length}
                </span>
                <span className="text-xs font-semibold text-white">Order(s) Selected for Bulk Operation</span>
              </div>

              <div className="flex items-center flex-wrap gap-2">
                <button
                  onClick={handleBulkApprove}
                  className="flex items-center gap-1 bg-[#16A34A]/20 hover:bg-[#16A34A]/30 border border-[#16A34A]/30 text-[#16A34A] text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Bulk Approve</span>
                </button>

                {/* Courier Assigning Shortcuts */}
                <div className="relative group">
                  <button className="flex items-center gap-1 bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Assign Carrier</span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                  <div className="absolute left-0 bottom-full mb-1 bg-[#18181B] border border-[#27272A] rounded-lg shadow-xl py-1 hidden group-hover:block z-50 text-left min-w-[130px]">
                    {(['Pathao', 'Steadfast', 'RedX', 'Paperfly', 'eCourier'] as const).map((courier) => (
                      <button
                        key={courier}
                        onClick={() => handleBulkAssignCourier(courier)}
                        className="w-full text-left px-3 py-1.5 text-xs text-[#A1A1AA] hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        {courier}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleBulkDelete}
                  className="flex items-center gap-1 bg-[#DC2626]/20 hover:bg-[#DC2626]/30 border border-[#DC2626]/30 text-[#DC2626] text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Records</span>
                </button>

                <button
                  onClick={() => setSelectedOrderIds([])}
                  className="text-xs font-semibold text-[#A1A1AA] hover:text-white px-2 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table: Main Directory */}
      <Card className="p-0 overflow-hidden border-[#27272A]">
        <div className="overflow-x-auto max-h-[500px]">
          <table className="w-full text-left border-collapse text-xs relative">
            {/* Sticky Header */}
            <thead className="sticky top-0 bg-[#18181B] z-30 shadow-md">
              <tr className="border-b border-[#27272A] text-[#A1A1AA] uppercase tracking-wider font-semibold text-[10px]">
                {/* Bulk Select checkbox */}
                <th className="py-3.5 pl-4 w-10">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={
                      paginatedOrders.length > 0 &&
                      paginatedOrders.every(o => selectedOrderIds.includes(o.id))
                    }
                    className="rounded border-[#27272A] bg-[#09090B] text-[#2563EB]"
                  />
                </th>

                {visibleColumns.id && (
                  <th className="py-3.5 px-3 cursor-pointer select-none hover:text-white" onClick={() => handleSort('id')}>
                    <div className="flex items-center gap-1">
                      <span>Order ID</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                )}

                {visibleColumns.customer && (
                  <th className="py-3.5 px-3 cursor-pointer select-none hover:text-white" onClick={() => handleSort('customerName')}>
                    <div className="flex items-center gap-1">
                      <span>Customer details</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                )}

                {visibleColumns.location && <th className="py-3.5 px-3">Shipping Point</th>}

                {visibleColumns.amount && (
                  <th className="py-3.5 px-3 cursor-pointer select-none hover:text-white" onClick={() => handleSort('amount')}>
                    <div className="flex items-center gap-1">
                      <span>Amount (BDT)</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                )}

                {visibleColumns.items && <th className="py-3.5 px-3">Products</th>}

                {visibleColumns.courier && <th className="py-3.5 px-3">Carrier</th>}

                {visibleColumns.fraudScore && (
                  <th className="py-3.5 px-3 cursor-pointer select-none hover:text-white" onClick={() => handleSort('fraudScore')}>
                    <div className="flex items-center gap-1">
                      <span>Fraud Indicator</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                )}

                {visibleColumns.status && <th className="py-3.5 px-3">Order Pipeline</th>}

                {visibleColumns.actions && <th className="py-3.5 pr-4 text-right">Operations</th>}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#27272A]">
              {paginatedOrders.map((order) => {
                const isSelected = selectedOrderIds.includes(order.id);
                const isEditing = inlineEditId === order.id;

                return (
                  <tr
                    key={order.id}
                    className={`group transition-all ${
                      isSelected ? 'bg-[#2563EB]/5' : 'hover:bg-zinc-800/20'
                    }`}
                  >
                    {/* Checkbox column */}
                    <td className="py-3.5 pl-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => handleSelectOne(order.id, e.target.checked)}
                        className="rounded border-[#27272A] bg-[#09090B] text-[#2563EB]"
                      />
                    </td>

                    {/* Order ID */}
                    {visibleColumns.id && (
                      <td className="py-3.5 px-3 font-mono font-bold text-white relative">
                        {order.id}
                        {order.notes && (
                          <span className="absolute left-1 top-1 w-1.5 h-1.5 bg-blue-500 rounded-full" title="Contains Order Notes" />
                        )}
                      </td>
                    )}

                    {/* Customer */}
                    {visibleColumns.customer && (
                      <td className="py-3.5 px-3 text-left">
                        <div className="font-semibold text-white">{order.customerName}</div>
                        <div className="text-[10px] text-[#A1A1AA] mt-0.5">{order.phone}</div>
                      </td>
                    )}

                    {/* Location */}
                    {visibleColumns.location && (
                      <td className="py-3.5 px-3 text-left">
                        <div className="text-white max-w-[140px] truncate">{order.location}</div>
                        <div className="text-[10px] text-[#A1A1AA] font-semibold mt-0.5">{order.district}</div>
                      </td>
                    )}

                    {/* Amount */}
                    {visibleColumns.amount && (
                      <td className="py-3.5 px-3 font-mono font-bold text-white">
                        ৳{order.amount.toLocaleString()}
                      </td>
                    )}

                    {/* Items */}
                    {visibleColumns.items && (
                      <td className="py-3.5 px-3 max-w-[150px] truncate text-left text-[#A1A1AA] font-medium" title={order.items}>
                        {order.items}
                      </td>
                    )}

                    {/* Courier (With Inline Edit) */}
                    {visibleColumns.courier && (
                      <td className="py-3.5 px-3">
                        {isEditing ? (
                          <select
                            value={inlineCourier}
                            onChange={(e) => setInlineCourier(e.target.value as any)}
                            className="bg-[#09090B] border border-[#27272A] rounded px-1.5 py-1 text-[11px] text-white focus:outline-none"
                          >
                            <option value="Unassigned">Unassigned</option>
                            <option value="Pathao">Pathao</option>
                            <option value="Steadfast">Steadfast</option>
                            <option value="RedX">RedX</option>
                            <option value="Paperfly">Paperfly</option>
                            <option value="eCourier">eCourier</option>
                          </select>
                        ) : (
                          <Badge variant="secondary">{order.courier}</Badge>
                        )}
                      </td>
                    )}

                    {/* Fraud Score */}
                    {visibleColumns.fraudScore && (
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <div className="w-12 h-1.5 bg-zinc-800 rounded-full overflow-hidden shrink-0">
                            <div
                              className={`h-full rounded-full ${
                                order.fraudScore > 75 ? 'bg-[#DC2626]' :
                                order.fraudScore > 40 ? 'bg-[#F59E0B]' : 'bg-[#16A34A]'
                              }`}
                              style={{ width: `${order.fraudScore}%` }}
                            />
                          </div>
                          <span className={`font-mono font-bold text-[10px] ${
                            order.fraudScore > 75 ? 'text-[#DC2626]' :
                            order.fraudScore > 40 ? 'text-[#F59E0B]' : 'text-[#A1A1AA]'
                          }`}>
                            {order.fraudScore}%
                          </span>
                        </div>
                      </td>
                    )}

                    {/* Status (With Inline Edit) */}
                    {visibleColumns.status && (
                      <td className="py-3.5 px-3">
                        {isEditing ? (
                          <select
                            value={inlineStatus}
                            onChange={(e) => setInlineStatus(e.target.value as any)}
                            className="bg-[#09090B] border border-[#27272A] rounded px-1.5 py-1 text-[11px] text-white focus:outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Returned">Returned</option>
                            <option value="Hold">On Hold</option>
                            <option value="Fraud Alert">Fraud Alert</option>
                          </select>
                        ) : (
                          <Badge
                            variant={
                              order.status === 'Delivered' ? 'success' :
                              order.status === 'Returned' ? 'danger' :
                              order.status === 'Approved' ? 'primary' :
                              order.status === 'Hold' ? 'warning' :
                              order.status === 'Fraud Alert' ? 'danger' : 'neutral'
                            }
                          >
                            {order.status}
                          </Badge>
                        )}
                      </td>
                    )}

                    {/* Actions */}
                    {visibleColumns.actions && (
                      <td className="py-3.5 pr-4 text-right">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => saveInlineEdit(order.id)}
                              className="bg-[#16A34A]/20 hover:bg-[#16A34A]/30 text-[#16A34A] p-1 rounded cursor-pointer"
                              title="Save Changes"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setInlineEditId(null)}
                              className="bg-[#DC2626]/20 hover:bg-[#DC2626]/30 text-[#DC2626] p-1 rounded cursor-pointer"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1.5">
                            <Tooltip content="Quick Edit">
                              <button
                                onClick={() => startInlineEdit(order)}
                                className="text-zinc-500 hover:text-white p-1 hover:bg-[#27272A] rounded transition-colors cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            </Tooltip>
                            <Tooltip content="Review details">
                              <button
                                onClick={() => onSelectOrder(order)}
                                className="text-zinc-500 hover:text-blue-400 p-1 hover:bg-[#27272A] rounded transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </Tooltip>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}

              {paginatedOrders.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-[#A1A1AA]">
                      <AlertTriangle className="w-8 h-8 text-zinc-600 mb-2" />
                      <span className="text-xs font-semibold">No transactions match your filters.</span>
                      <span className="text-[10px] text-zinc-500 mt-1">Try resetting search keywords or status indicators.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-[#27272A]">
            <span className="text-xs text-[#A1A1AA]">
              Showing page <strong className="text-white">{currentPage}</strong> of{' '}
              <strong className="text-white">{totalPages}</strong> ({filteredAndSortedOrders.length} orders total)
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                className="cursor-pointer"
              >
                Previous
              </Button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pNum = idx + 1;
                return (
                  <button
                    key={pNum}
                    onClick={() => setCurrentPage(pNum)}
                    className={`w-7 h-7 rounded text-xs font-bold transition-colors cursor-pointer ${
                      currentPage === pNum
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#A1A1AA] hover:text-white hover:bg-zinc-800'
                    }`}
                  >
                    {pNum}
                  </button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                className="cursor-pointer"
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
