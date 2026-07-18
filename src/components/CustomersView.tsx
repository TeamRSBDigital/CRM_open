/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Search,
  UserPlus,
  Verified,
  AlertTriangle,
  Mail,
  Phone,
  MapPin,
  TrendingUp,
  FileText,
  BadgeAlert,
  Crown
} from 'lucide-react';
import { Card, Badge, Button, Input } from './ui/CustomUI';
import { Customer } from '../types';

interface CustomersViewProps {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  setCustomers,
  onShowToast
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Filtered customers
  const filteredCustomers = useMemo(() => {
    return customers.filter(cust => {
      const matchesSearch =
        cust.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cust.phone.includes(searchQuery) ||
        cust.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cust.district.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' ? true : cust.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, searchQuery, statusFilter]);

  // Summarize aggregates
  const totalLtv = customers.reduce((sum, c) => sum + c.totalSpent, 0);
  const vipCount = customers.filter(c => c.status === 'VIP').length;
  const flaggedCount = customers.filter(c => c.status === 'Flagged').length;
  const avgSuccessRate = Math.round(
    customers.reduce((sum, c) => sum + c.deliverySuccessRate, 0) / customers.length
  );

  const handleVerifyPhone = (id: string, name: string) => {
    setCustomers(prev =>
      prev.map(c => (c.id === id ? { ...c, phoneVerified: true, riskScore: Math.max(0, c.riskScore - 20) } : c))
    );
    onShowToast(
      "Customer Verified",
      `Triggered OTP validation code. ${name}'s identity successfully verified via SMS.`,
      "success"
    );
  };

  const handleFlagCustomer = (id: string, name: string, isFlagged: boolean) => {
    setCustomers(prev =>
      prev.map(c => (c.id === id ? { ...c, status: isFlagged ? 'Flagged' : 'Active' } : c))
    );
    onShowToast(
      isFlagged ? "Customer Flagged" : "Flag Removed",
      isFlagged
        ? `Added ${name} to AeroShield merchant blocklist. Future transactions require manual approval.`
        : `Restored ${name}'s profile to default status.`,
      isFlagged ? "warning" : "info"
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Customer Directory CRM</h2>
          <p className="text-xs text-[#A1A1AA]">Manage client life-time spent, historical delivery percentages, and verify identity states.</p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => onShowToast("Add Customer", "Form launched. Integration with CRM contact import active.", "info")}
          className="cursor-pointer"
        >
          <UserPlus className="w-4 h-4 mr-1.5" />
          <span>Add New Profile</span>
        </Button>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* LTV */}
        <Card className="flex items-center gap-4 text-left">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-[#2563EB]">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Total LTV Value</span>
            <h4 className="text-lg font-bold text-white mt-0.5">৳{totalLtv.toLocaleString()} BDT</h4>
          </div>
        </Card>

        {/* Avg delivery success */}
        <Card className="flex items-center gap-4 text-left">
          <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-[#16A34A]">
            <Verified className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Avg Deliver success</span>
            <h4 className="text-lg font-bold text-white mt-0.5">{avgSuccessRate}% Ratio</h4>
          </div>
        </Card>

        {/* VIP */}
        <Card className="flex items-center gap-4 text-left">
          <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-[#F59E0B]">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">VIP Merchant Accounts</span>
            <h4 className="text-lg font-bold text-white mt-0.5">{vipCount} Customers</h4>
          </div>
        </Card>

        {/* Flagged */}
        <Card className="flex items-center gap-4 text-left">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-[#DC2626]">
            <BadgeAlert className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Quarantined Risk Profiles</span>
            <h4 className="text-lg font-bold text-white mt-0.5">{flaggedCount} Accounts</h4>
          </div>
        </Card>
      </div>

      {/* Control Filters */}
      <Card className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input
            placeholder="Search by client name, email, phone number, district..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<Search className="w-4 h-4 text-zinc-500" />}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2563EB]"
        >
          <option value="ALL">All Categories</option>
          <option value="VIP">VIP Accounts</option>
          <option value="Active">Active Accounts</option>
          <option value="Flagged">Flagged / High Risk</option>
        </select>
      </Card>

      {/* Customers List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCustomers.map((cust) => (
          <Card key={cust.id} hoverEffect className="flex flex-col justify-between text-left relative overflow-hidden group">
            {/* Status Corner Badge */}
            <div className="absolute top-4 right-4">
              <Badge
                variant={
                  cust.status === 'VIP' ? 'primary' :
                  cust.status === 'Flagged' ? 'danger' : 'neutral'
                }
              >
                {cust.status === 'VIP' ? 'VIP Customer' : cust.status}
              </Badge>
            </div>

            {/* Profile Overview */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-zinc-700 to-zinc-800 flex items-center justify-center font-bold text-white text-sm uppercase">
                  {cust.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm flex items-center gap-1.5">
                    {cust.name}
                    {cust.phoneVerified && <Verified className="w-4 h-4 text-blue-500 fill-blue-500/10" />}
                  </h3>
                  <span className="text-[10px] text-zinc-500 font-mono font-bold uppercase tracking-wider">{cust.id}</span>
                </div>
              </div>

              {/* Contact Metadata */}
              <div className="grid grid-cols-2 gap-2 border-t border-[#27272A] pt-3.5 text-xs">
                <div className="flex items-center gap-2 text-[#A1A1AA]">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{cust.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-[#A1A1AA]">
                  <Mail className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{cust.email}</span>
                </div>
                <div className="flex items-center gap-2 text-[#A1A1AA] col-span-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#DC2626]" />
                  <span className="truncate">{cust.district} District</span>
                </div>
              </div>

              {/* CRM Loyalty Metas */}
              <div className="grid grid-cols-3 gap-2 bg-[#111827] border border-[#27272A] rounded-lg p-2.5 text-center">
                <div>
                  <span className="text-[9px] text-[#A1A1AA] uppercase font-bold block">Spent</span>
                  <span className="text-xs font-bold text-white font-mono">৳{cust.totalSpent.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[9px] text-[#A1A1AA] uppercase font-bold block">Orders</span>
                  <span className="text-xs font-bold text-white font-mono">{cust.orderCount}</span>
                </div>
                <div>
                  <span className="text-[9px] text-[#A1A1AA] uppercase font-bold block">COD Success</span>
                  <span className={`text-xs font-bold font-mono ${
                    cust.deliverySuccessRate > 80 ? 'text-[#16A34A]' :
                    cust.deliverySuccessRate > 50 ? 'text-[#F59E0B]' : 'text-[#DC2626]'
                  }`}>{cust.deliverySuccessRate}%</span>
                </div>
              </div>

              {/* Custom logs/notes */}
              {cust.notes && (
                <div className="flex gap-1.5 p-2 bg-yellow-500/5 border border-yellow-500/10 rounded-lg text-xs text-[#A1A1AA]">
                  <FileText className="w-4 h-4 text-[#F59E0B] shrink-0" />
                  <span className="leading-relaxed line-clamp-2">{cust.notes}</span>
                </div>
              )}
            </div>

            {/* Quick Actions Footer */}
            <div className="flex items-center justify-between border-t border-[#27272A] pt-3 mt-4 text-xs">
              <span className="text-zinc-500 flex items-center gap-1 font-semibold">
                Risk Factor:{' '}
                <strong className={cust.riskScore > 50 ? 'text-[#DC2626]' : 'text-zinc-400'}>
                  {cust.riskScore}%
                </strong>
              </span>

              <div className="flex items-center gap-2">
                {!cust.phoneVerified && (
                  <Button variant="outline" size="sm" onClick={() => handleVerifyPhone(cust.id, cust.name)} className="cursor-pointer">
                    Verify ID
                  </Button>
                )}
                {cust.status === 'Flagged' ? (
                  <Button variant="outline" size="sm" onClick={() => handleFlagCustomer(cust.id, cust.name, false)} className="cursor-pointer">
                    Unflag
                  </Button>
                ) : (
                  <button
                    onClick={() => handleFlagCustomer(cust.id, cust.name, true)}
                    className="text-zinc-500 hover:text-[#DC2626] font-semibold hover:underline cursor-pointer"
                  >
                    Flag Account
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}

        {filteredCustomers.length === 0 && (
          <div className="col-span-2 py-16 text-center border border-dashed border-[#27272A] rounded-xl bg-zinc-900/10">
            <AlertTriangle className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <span className="text-xs font-semibold text-[#A1A1AA]">No client accounts found.</span>
            <span className="text-[10px] text-zinc-500 block mt-1">Refine search text or select another category filter.</span>
          </div>
        )}
      </div>
    </div>
  );
};
