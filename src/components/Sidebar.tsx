/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Truck,
  MessageSquareCode,
  Search,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Building2,
  ChevronDown,
  Layers,
  Box
} from 'lucide-react';
import { Tooltip } from './ui/CustomUI';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  onOpenCommandPalette: () => void;
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  onOpenCommandPalette,
  onShowToast
}) => {
  const [currentWorkspace, setCurrentWorkspace] = useState('AeroTech Bangladesh');
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);

  const workspaces = [
    'AeroTech Bangladesh',
    'Elite Saree Emporium',
    'bKash Merch Hub',
    'Dhaka Leather Co.'
  ];

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders CRM', icon: ShoppingCart, badge: '12' },
    { id: 'catalog', label: 'Product Catalog', icon: Box },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'courier', label: 'Courier & Returns', icon: Truck },
    { id: 'ai_copilot', label: 'AI Sales Copilot', icon: MessageSquareCode, isAi: true },
    { id: 'architecture', label: 'Architecture Specs', icon: Layers }
  ];

  const handleWorkspaceChange = (name: string) => {
    setCurrentWorkspace(name);
    setShowWorkspaceMenu(false);
    onShowToast("Workspace Switched", `Switched to ${name} merchant account.`, "success");
  };

  return (
    <motion.div
      animate={{ width: isCollapsed ? '72px' : '260px' }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="h-screen bg-[#09090B] border-r border-[#27272A] flex flex-col justify-between relative select-none"
    >
      {/* Collapse Trigger Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 bg-[#18181B] border border-[#27272A] rounded-full flex items-center justify-center text-[#A1A1AA] hover:text-white transition-colors cursor-pointer z-40"
      >
        {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      <div>
        {/* Logo / Workspace Selector */}
        <div className="p-4 border-b border-[#27272A] relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 bg-gradient-to-tr from-[#2563EB] to-purple-600 rounded-lg flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              {!isCollapsed && (
                <div className="text-left">
                  <h1 className="font-display font-bold text-white text-base tracking-tight leading-none">AeroCRM</h1>
                  <span className="text-[10px] text-[#A1A1AA] uppercase tracking-wider font-semibold">Enterprise</span>
                </div>
              )}
            </div>
          </div>

          {/* Workspace Switcher */}
          {!isCollapsed && (
            <div className="mt-4">
              <button
                onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
                className="w-full flex items-center justify-between bg-[#18181B] border border-[#27272A] rounded-lg px-3 py-2 text-left hover:border-zinc-500 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <Building2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span className="text-xs font-medium text-white truncate">{currentWorkspace}</span>
                </div>
                <ChevronDown className="w-3 h-3 text-[#A1A1AA] shrink-0" />
              </button>

              {/* Dropdown Menu */}
              {showWorkspaceMenu && (
                <div className="absolute left-4 right-4 mt-1 bg-[#18181B] border border-[#27272A] rounded-lg shadow-xl py-1.5 z-50">
                  {workspaces.map((workspace) => (
                    <button
                      key={workspace}
                      onClick={() => handleWorkspaceChange(workspace)}
                      className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-left transition-colors cursor-pointer ${
                        currentWorkspace === workspace
                          ? 'text-[#2563EB] bg-[#2563EB]/5'
                          : 'text-[#A1A1AA] hover:text-white hover:bg-zinc-800'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{workspace}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Search Bar - triggers command palette */}
        <div className="p-3">
          {isCollapsed ? (
            <div className="flex justify-center">
              <Tooltip content="Quick Search (Ctrl+K)">
                <button
                  onClick={onOpenCommandPalette}
                  className="w-10 h-10 bg-[#18181B] border border-[#27272A] hover:bg-zinc-800 rounded-lg flex items-center justify-center text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          ) : (
            <button
              onClick={onOpenCommandPalette}
              className="w-full flex items-center justify-between bg-[#18181B] border border-[#27272A] hover:border-zinc-700 hover:bg-zinc-900 rounded-lg px-3 py-2 text-left text-xs text-[#A1A1AA] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-zinc-500" />
                <span>Search everything...</span>
              </div>
              <kbd className="bg-[#27272A] text-[9px] px-1.5 py-0.5 rounded border border-zinc-700 font-mono text-zinc-400">
                ⌘K
              </kbd>
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <div className="px-2 py-2 flex flex-col gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <div key={item.id} className="relative group">
                {isCollapsed ? (
                  <div className="flex justify-center py-1">
                    <Tooltip content={item.label}>
                      <button
                        onClick={() => setActiveTab(item.id)}
                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all relative cursor-pointer ${
                          isActive
                            ? 'bg-[#2563EB] text-white'
                            : 'text-[#A1A1AA] hover:text-white hover:bg-zinc-800'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${item.isAi && !isActive ? 'text-blue-400' : ''}`} />
                        {/* Dot badge */}
                        {item.badge && (
                          <span className="absolute top-1 right-1 w-2 h-2 bg-[#DC2626] rounded-full" />
                        )}
                      </button>
                    </Tooltip>
                  </div>
                ) : (
                  <button
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer relative ${
                      isActive
                        ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-900/20'
                        : 'text-[#A1A1AA] hover:text-white hover:bg-zinc-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 shrink-0 ${item.isAi && !isActive ? 'text-blue-400' : ''}`} />
                      <span className="truncate">{item.label}</span>
                      {item.isAi && (
                        <span className="bg-[#2563EB]/20 text-[#3B82F6] text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider scale-90">
                          AI
                        </span>
                      )}
                    </div>
                    {item.badge && !isActive && (
                      <span className="bg-[#DC2626]/20 text-[#EF4444] text-[10px] px-1.5 py-0.5 rounded font-bold">
                        {item.badge}
                      </span>
                    )}

                    {/* Active Line Indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="absolute left-0 w-1 h-1/2 bg-white rounded-r"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sidebar Footer (Profile / Logout) */}
      <div className="p-4 border-t border-[#27272A]">
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-4">
            <Tooltip content="Sabbir Hasan (Admin)">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-green-500 to-blue-500 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow">
                SH
              </div>
            </Tooltip>
            <Tooltip content="Logout">
              <button
                onClick={() => onShowToast("Logged Out", "Session ended successfully.", "info")}
                className="text-[#A1A1AA] hover:text-[#DC2626] transition-colors p-2 hover:bg-zinc-950 rounded-lg cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </Tooltip>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* Profile widget */}
            <div className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-zinc-900 transition-colors">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-green-500 to-blue-500 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow">
                SH
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs font-semibold text-white truncate">Sabbir Hasan</p>
                <p className="text-[10px] text-[#A1A1AA] truncate">SaaS Administrator</p>
              </div>
            </div>

            {/* Support Actions */}
            <div className="flex items-center justify-between text-[#A1A1AA] text-xs">
              <button
                onClick={() => onShowToast("CRM Settings", "General dashboard configuration loaded.", "info")}
                className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Settings</span>
              </button>
              <button
                onClick={() => onShowToast("Logged Out", "Session ended successfully.", "info")}
                className="flex items-center gap-1.5 hover:text-[#DC2626] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
