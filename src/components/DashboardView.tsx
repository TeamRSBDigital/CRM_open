/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  Users,
  Percent,
  Activity as ActivityIcon,
  ShieldAlert,
  Zap,
  ArrowRight,
  Sparkles,
  Award,
  Truck,
  Plus,
  RefreshCw,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Card, Badge, Tooltip } from './ui/CustomUI';
import { salesTrend, initialCouriers, orderFunnelData, initialActivities, topAgents, initialOrders } from '../data/mockData';
import { Order } from '../types';

interface DashboardViewProps {
  orders: Order[];
  onOpenNewOrderModal: () => void;
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
  setActiveTab: (tab: string) => void;
  onSelectOrder: (order: Order) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  orders,
  onOpenNewOrderModal,
  onShowToast,
  setActiveTab,
  onSelectOrder
}) => {
  const [liveUsers, setLiveUsers] = useState(142);

  // Simulate live user fluctuating naturally
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveUsers((prev) => {
        const diff = Math.floor(Math.random() * 9) - 4; // -4 to +4
        return Math.max(120, prev + diff);
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Compute stats from dynamic orders
  const totalSales = orders.filter(o => o.status !== 'Returned' && o.status !== 'Fraud Alert').reduce((sum, o) => sum + o.amount, 0) + 3450000;
  const totalOrdersCount = orders.length + 1280;
  const avgOrderValue = Math.round(totalSales / totalOrdersCount);
  const fraudAlertsCount = orders.filter(o => o.status === 'Fraud Alert').length;
  const returnedCount = orders.filter(o => o.status === 'Returned').length;
  const returnRate = ((returnedCount + 112) / totalOrdersCount * 100).toFixed(1);

  const courierPieData = initialCouriers.map(c => ({
    name: c.name,
    value: c.totalOrders,
    color: c.name === 'Pathao' ? '#2563EB' :
           c.name === 'Steadfast' ? '#16A34A' :
           c.name === 'RedX' ? '#F59E0B' :
           c.name === 'Paperfly' ? '#DC2626' : '#71717A'
  }));

  const handleManualSync = () => {
    onShowToast("Syncing Database", "Refreshing June & July webhook pipelines...", "info");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-left">
          <h2 className="text-xl font-bold text-white tracking-tight font-display">Executive Dashboard</h2>
          <p className="text-xs text-[#A1A1AA]">Store overview and real-time operations inside Bangladesh's shipping lanes.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleManualSync}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#27272A] bg-[#18181B] text-[#A1A1AA] hover:text-white hover:border-zinc-700 text-xs transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Stats</span>
          </button>
          <button
            onClick={onOpenNewOrderModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Order</span>
          </button>
        </div>
      </div>

      {/* Grid: Executive Metrics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Revenue */}
        <Card hoverEffect className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#2563EB]/10 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex justify-between items-start">
            <div className="text-left">
              <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Gross Merchandise Value</span>
              <h3 className="text-2xl font-bold text-white tracking-tight mt-1 font-display">৳{(totalSales / 100000).toFixed(2)} Lakh</h3>
              <p className="text-xs text-[#A1A1AA] mt-1 flex items-center gap-1">
                <span className="text-[#16A34A] font-semibold flex items-center">
                  <TrendingUp className="w-3 h-3 mr-0.5" /> +14.2%
                </span>
                <span>vs last month</span>
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-[#2563EB]">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
        </Card>

        {/* Metric 2: Orders */}
        <Card hoverEffect className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-green-500/10 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex justify-between items-start">
            <div className="text-left">
              <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Total CRM Orders</span>
              <h3 className="text-2xl font-bold text-white tracking-tight mt-1 font-display">{totalOrdersCount}</h3>
              <p className="text-xs text-[#A1A1AA] mt-1 flex items-center gap-1">
                <span className="text-[#16A34A] font-semibold flex items-center">
                  <TrendingUp className="w-3 h-3 mr-0.5" /> +8.6%
                </span>
                <span>Avg ৳{avgOrderValue} / order</span>
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-[#16A34A]">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
        </Card>

        {/* Metric 3: Return Rate */}
        <Card hoverEffect className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-orange-500/10 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex justify-between items-start">
            <div className="text-left">
              <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">COD Return rate</span>
              <h3 className="text-2xl font-bold text-white tracking-tight mt-1 font-display">{returnRate}%</h3>
              <p className="text-xs text-[#A1A1AA] mt-1 flex items-center gap-1">
                <span className="text-[#16A34A] font-semibold flex items-center">
                  <TrendingDown className="w-3 h-3 mr-0.5" /> -1.8%
                </span>
                <span>national avg: 15%</span>
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-[#F59E0B]">
              <Percent className="w-4 h-4" />
            </div>
          </div>
        </Card>

        {/* Metric 4: Live Traffic / Fraud Score */}
        <Card hoverEffect className="relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-bl-full pointer-events-none" />
          <div className="flex justify-between items-start">
            <div className="text-left">
              <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Live Active Traffic</span>
              <h3 className="text-2xl font-bold text-[#2563EB] tracking-tight mt-1 flex items-center gap-1.5 font-display">
                <Zap className="w-5 h-5 text-yellow-400 fill-yellow-400 animate-pulse" />
                {liveUsers}
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1 flex items-center gap-1.5">
                <Badge variant="danger">{fraudAlertsCount} Alerts</Badge>
                <span>in quarantine</span>
              </p>
            </div>
            <div className="w-9 h-9 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <ActivityIcon className="w-4 h-4" />
            </div>
          </div>
        </Card>
      </div>

      {/* Grid: Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Core Sales Graph Area (ColSpan 2) */}
        <div className="lg:col-span-2">
          <Card className="h-[400px] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div className="text-left">
                <h4 className="font-semibold text-white text-sm">G Gross Sales Revenue Trend</h4>
                <p className="text-xs text-[#A1A1AA]">Year-to-date monthly transaction values in BDT.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-[#2563EB] font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] inline-block" />
                  <span>Sales Revenue</span>
                </span>
              </div>
            </div>

            <div className="flex-1 w-full h-full min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272A" vertical={false} />
                  <XAxis dataKey="month" stroke="#A1A1AA" fontSize={11} axisLine={false} tickLine={false} />
                  <YAxis
                    stroke="#A1A1AA"
                    fontSize={11}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(val) => `৳${(val / 100000).toFixed(0)}L`}
                  />
                  <ChartTooltip
                    contentStyle={{ backgroundColor: '#09090B', borderColor: '#27272A', borderRadius: '8px' }}
                    labelStyle={{ color: '#FFFFFF', fontWeight: 'bold', fontSize: '12px' }}
                    itemStyle={{ color: '#2563EB', fontSize: '12px' }}
                    formatter={(val) => [`৳${val.toLocaleString()}`, 'Monthly GMV']}
                  />
                  <Area type="monotone" dataKey="sales" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Courier Distribution Chart (Radial or Pie) */}
        <div>
          <Card className="h-[400px] flex flex-col justify-between">
            <div className="text-left mb-4">
              <h4 className="font-semibold text-white text-sm">Courier Distribution</h4>
              <p className="text-xs text-[#A1A1AA]">Order allocations across active shipping firms.</p>
            </div>

            <div className="flex-1 flex items-center justify-center relative min-h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={courierPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {courierPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    contentStyle={{ backgroundColor: '#09090B', borderColor: '#27272A', borderRadius: '8px' }}
                    itemStyle={{ fontSize: '11px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Inner Label */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <Truck className="w-5 h-5 text-[#2563EB] mb-0.5" />
                <span className="text-xs font-bold text-white">5 Active</span>
                <span className="text-[10px] text-[#A1A1AA] uppercase tracking-wider">Carriers</span>
              </div>
            </div>

            {/* Legend Grid */}
            <div className="grid grid-cols-2 gap-2 mt-4 border-t border-[#27272A] pt-4 text-left">
              {courierPieData.map((c) => (
                <div key={c.name} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                  <span className="text-[11px] font-medium text-white truncate">{c.name}</span>
                  <span className="text-[10px] text-[#A1A1AA] ml-auto">({c.value})</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Grid: Order Funnel & Top performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Horizontal Order Funnel Conversion */}
        <Card className="flex flex-col justify-between h-[380px]">
          <div className="text-left mb-4">
            <h4 className="font-semibold text-white text-sm">Conversion Funnel</h4>
            <p className="text-xs text-[#A1A1AA]">SaaS transaction journey from traffic to successful delivery.</p>
          </div>

          <div className="space-y-3.5 flex-1 flex flex-col justify-center">
            {orderFunnelData.map((stage, idx) => {
              const percentage = Math.round((stage.value / orderFunnelData[0].value) * 100);
              return (
                <div key={stage.name} className="space-y-1 text-left">
                  <div className="flex justify-between text-[11px] font-semibold text-[#A1A1AA]">
                    <span className="text-white">{stage.name}</span>
                    <span>{stage.value.toLocaleString()} ({percentage}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.1 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: stage.fill }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Top Performing Agents List */}
        <Card className="flex flex-col justify-between h-[380px]">
          <div className="text-left mb-4">
            <h4 className="font-semibold text-white text-sm">Top Support Agents</h4>
            <p className="text-xs text-[#A1A1AA]">Pre-delivery verification & return avoidance ratings.</p>
          </div>

          <div className="divide-y divide-[#27272A] flex-1 flex flex-col justify-center">
            {topAgents.map((agent) => (
              <div key={agent.name} className="py-2.5 flex items-center justify-between text-left">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                    {agent.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-white">{agent.name}</h5>
                    <p className="text-[10px] text-[#A1A1AA]">Solved {agent.salesSolved} leads</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant="success" className="mb-0.5">
                    {agent.returnAvoided} Avoided
                  </Badge>
                  <p className="text-[10px] text-yellow-400 font-semibold font-mono">★ {agent.rating}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Latest Activity Feed Timeline */}
        <Card className="flex flex-col justify-between h-[380px]">
          <div className="text-left mb-3">
            <h4 className="font-semibold text-white text-sm">System Operations log</h4>
            <p className="text-xs text-[#A1A1AA]">Automated webhook pings & transaction timelines.</p>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1 mt-2">
            {initialActivities.map((act) => (
              <div key={act.id} className="flex gap-3 text-left">
                {/* Timeline circle */}
                <div className="relative flex flex-col items-center">
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                    act.severity === 'success' ? 'bg-[#16A34A]' :
                    act.severity === 'danger' ? 'bg-[#DC2626]' :
                    act.severity === 'warning' ? 'bg-[#F59E0B]' : 'bg-[#2563EB]'
                  }`} />
                  <div className="w-[1px] flex-1 bg-[#27272A] mt-1" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white font-medium line-clamp-2 leading-normal">{act.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">{act.user}</span>
                    <span className="text-[9px] text-zinc-600 font-mono">
                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Row: Recent Orders list */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <div className="text-left">
            <h4 className="font-semibold text-white text-sm">Recent Active Orders</h4>
            <p className="text-xs text-[#A1A1AA]">Pending verification & immediate shipping assignments.</p>
          </div>
          <button
            onClick={() => setActiveTab('orders')}
            className="flex items-center gap-1 text-xs text-[#2563EB] hover:underline font-semibold cursor-pointer"
          >
            <span>See all orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#27272A] text-[#A1A1AA] uppercase tracking-wider font-semibold text-[10px]">
                <th className="pb-3 pt-1">Order ID</th>
                <th className="pb-3 pt-1">Customer</th>
                <th className="pb-3 pt-1">Location</th>
                <th className="pb-3 pt-1">Amount</th>
                <th className="pb-3 pt-1">Courier</th>
                <th className="pb-3 pt-1">Fraud Index</th>
                <th className="pb-3 pt-1">Status</th>
                <th className="pb-3 pt-1 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]">
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} className="group hover:bg-zinc-800/20 transition-colors">
                  <td className="py-3 font-mono font-bold text-white">{order.id}</td>
                  <td className="py-3">
                    <div className="font-semibold text-white">{order.customerName}</div>
                    <div className="text-[10px] text-[#A1A1AA]">{order.phone}</div>
                  </td>
                  <td className="py-3">
                    <div className="text-white truncate max-w-[150px]">{order.location}</div>
                    <div className="text-[10px] text-[#A1A1AA] font-medium">{order.district}</div>
                  </td>
                  <td className="py-3 font-mono font-bold text-white">৳{order.amount.toLocaleString()}</td>
                  <td className="py-3">
                    <Badge variant="secondary">{order.courier}</Badge>
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-12 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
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
                  <td className="py-3">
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
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => onSelectOrder(order)}
                      className="text-[#2563EB] hover:text-blue-400 font-semibold hover:underline cursor-pointer flex items-center justify-end gap-1 ml-auto"
                    >
                      <span>Review</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
