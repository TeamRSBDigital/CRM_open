/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Bell,
  Search,
  Sparkles,
  Command,
  TrendingUp,
  PlusCircle,
  RefreshCw,
  Moon,
  Sun,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { Tooltip, Badge } from './ui/CustomUI';

interface TopbarProps {
  onOpenCommandPalette: () => void;
  onOpenNewOrderModal: () => void;
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onOpenCommandPalette,
  onOpenNewOrderModal,
  onShowToast
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const notifications = [
    { id: 1, title: "High Fraud Risk Flagged", text: "ORD-9275 from Khulna scored 98% risk.", time: "10m ago", read: false },
    { id: 2, title: "bKash Collection Synced", text: "৳12,500 settled via Steadfast API.", time: "40m ago", read: true },
    { id: 3, title: "Pathao Shipment Returned", text: "ORD-9280 was refused at doorstep in Rajshahi.", time: "1h ago", read: false },
  ];

  const handleSync = () => {
    onShowToast("Syncing Couriers", "Contacting Steadfast & Pathao API gateways...", "info");
    setTimeout(() => {
      onShowToast("Courier Sync Complete", "Successfully synchronized 14 pending COD statuses.", "success");
    }, 1500);
    setShowQuickActions(false);
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    onShowToast(
      isDarkMode ? "SaaS Light Mode" : "SaaS Dark Mode",
      isDarkMode ? "AeroCRM operates best in Dark Premium UI." : "Returned to default Dark First luxury visual styling.",
      "info"
    );
  };

  return (
    <div className="h-16 border-b border-[#27272A] bg-[#09090B]/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Left: Global Search activation */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#18181B] border border-[#27272A] text-zinc-400 hover:text-white hover:border-zinc-700 text-xs transition-colors cursor-pointer"
        >
          <Command className="w-3.5 h-3.5 text-zinc-500" />
          <span>Quick Actions</span>
          <span className="text-[10px] font-mono bg-zinc-800 text-zinc-400 px-1 py-0.5 rounded border border-zinc-700 ml-1">
            Ctrl+K
          </span>
        </button>

        {/* Live system state */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
          <span className="text-[10px] font-semibold text-[#16A34A] uppercase tracking-wider">AeroShield Active</span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* Quick Actions Menu */}
        <div className="relative">
          <button
            onClick={() => setShowQuickActions(!showQuickActions)}
            className="flex items-center gap-1.5 bg-[#2563EB] hover:bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-lg shadow-blue-900/10"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick Actions</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {showQuickActions && (
            <div className="absolute right-0 mt-2 w-56 bg-[#18181B] border border-[#27272A] rounded-xl shadow-2xl py-2 z-50 overflow-hidden">
              <div className="px-3 py-1.5 border-b border-[#27272A] mb-1">
                <span className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider">Operational shortcuts</span>
              </div>
              <button
                onClick={() => {
                  onOpenNewOrderModal();
                  setShowQuickActions(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white hover:bg-zinc-800 text-left transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-[#2563EB]" />
                <span>Capture Manual Order</span>
              </button>
              <button
                onClick={handleSync}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white hover:bg-zinc-800 text-left transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4 text-[#16A34A]" />
                <span>Sync Courier Webhooks</span>
              </button>
              <button
                onClick={() => {
                  onShowToast("AeroShield Scanned", "Checked all pending transactions for BDT/IP fraud profiles.", "success");
                  setShowQuickActions(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-white hover:bg-zinc-800 text-left transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                <span>Run Fraud Engine Scan</span>
              </button>
            </div>
          )}
        </div>

        {/* Theme Toggle Indicator */}
        <Tooltip content="Toggle Theme Visual">
          <button
            onClick={toggleTheme}
            className="w-9 h-9 bg-[#18181B] border border-[#27272A] rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {isDarkMode ? <Moon className="w-4 h-4 text-yellow-400" /> : <Sun className="w-4 h-4 text-orange-400" />}
          </button>
        </Tooltip>

        {/* Notification Panel */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 bg-[#18181B] border border-[#27272A] rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-white hover:bg-zinc-800 transition-colors relative cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#DC2626] rounded-full animate-ping" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#DC2626] rounded-full" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-[#18181B] border border-[#27272A] rounded-xl shadow-2xl overflow-hidden z-50">
              <div className="p-4 border-b border-[#27272A] flex justify-between items-center">
                <span className="font-semibold text-white text-sm">Notifications</span>
                <button
                  onClick={() => {
                    onShowToast("Notifications Cleared", "Cleared inbox feed.", "info");
                    setShowNotifications(false);
                  }}
                  className="text-[10px] text-[#2563EB] hover:underline"
                >
                  Mark all as read
                </button>
              </div>

              <div className="divide-y divide-[#27272A] max-h-80 overflow-y-auto">
                {notifications.map((notif) => (
                  <div key={notif.id} className="p-4 hover:bg-zinc-800/40 transition-colors text-left">
                    <div className="flex justify-between items-start mb-1">
                      <span className={`text-xs font-semibold ${notif.read ? 'text-[#A1A1AA]' : 'text-white'}`}>
                        {notif.title}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-medium">{notif.time}</span>
                    </div>
                    <p className="text-xs text-[#A1A1AA] line-clamp-2 leading-normal">{notif.text}</p>
                  </div>
                ))}
              </div>

              <div className="p-2 border-t border-[#27272A] text-center">
                <button
                  onClick={() => setShowNotifications(false)}
                  className="w-full py-1.5 text-xs text-zinc-400 hover:text-white transition-colors"
                >
                  Close panel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live conversion ticker (small BDT ticker) */}
        <div className="hidden lg:flex flex-col items-end border-l border-[#27272A] pl-4 text-right">
          <div className="flex items-center gap-1 text-sm font-bold text-white leading-none font-display">
            <TrendingUp className="w-3.5 h-3.5 text-[#16A34A]" />
            <span className="tracking-tight">৳3,450,000</span>
          </div>
          <span className="text-[9px] font-bold text-[#A1A1AA] uppercase tracking-wider mt-1">July GMV</span>
        </div>
      </div>
    </div>
  );
};
