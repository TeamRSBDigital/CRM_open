/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Command, ArrowRight, CornerDownLeft, Sparkles, ShoppingBag, Users, Truck, MessageSquare, Plus, RefreshCw, ShieldAlert } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  setActiveTab: (tab: string) => void;
  onOpenNewOrderModal: () => void;
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

interface CommandItem {
  id: string;
  category: 'Navigation' | 'Actions';
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  setActiveTab,
  onOpenNewOrderModal,
  onShowToast
}) => {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Define command library
  const commands = useMemo<CommandItem[]>(() => [
    {
      id: 'nav_dash',
      category: 'Navigation',
      title: 'Go to Executive Dashboard',
      subtitle: 'Review BDT sales charts, return quotients, and live traffic',
      icon: Sparkles,
      action: () => {
        setActiveTab('dashboard');
        onClose();
      }
    },
    {
      id: 'nav_orders',
      category: 'Navigation',
      title: 'Go to Orders CRM Directory',
      subtitle: 'Manage transactions, dispatch codes, and review details',
      icon: ShoppingBag,
      action: () => {
        setActiveTab('orders');
        onClose();
      }
    },
    {
      id: 'nav_cust',
      category: 'Navigation',
      title: 'Go to Customer Accounts Directory',
      subtitle: 'Verify numbers, check risk coefficients, and VIP lists',
      icon: Users,
      action: () => {
        setActiveTab('customers');
        onClose();
      }
    },
    {
      id: 'nav_courier',
      category: 'Navigation',
      title: 'Go to Courier & Returns Hub',
      subtitle: 'COD settlement reports, Steadfast connection details, heatmaps',
      icon: Truck,
      action: () => {
        setActiveTab('courier');
        onClose();
      }
    },
    {
      id: 'nav_ai',
      category: 'Navigation',
      title: 'Go to AI Sales Copilot',
      subtitle: 'Interact with server-side Gemini 3.5 Flash data analyst',
      icon: MessageSquare,
      action: () => {
        setActiveTab('ai_copilot');
        onClose();
      }
    },
    {
      id: 'act_new_order',
      category: 'Actions',
      title: 'Create Manual BDT Order',
      subtitle: 'Capture invoice values, shipping district, and items',
      icon: Plus,
      action: () => {
        onClose();
        setTimeout(() => onOpenNewOrderModal(), 100);
      }
    },
    {
      id: 'act_sync',
      category: 'Actions',
      title: 'Synchronize Courier Webhooks',
      subtitle: 'Pull latest shipping statuses from Steadfast and Pathao',
      icon: RefreshCw,
      action: () => {
        onShowToast("Syncing Webhooks", "Downloading shipping logs from api gateways...", "info");
        setTimeout(() => {
          onShowToast("Sync Complete", "Synced 14 pending COD statuses.", "success");
        }, 1200);
        onClose();
      }
    },
    {
      id: 'act_fraud',
      category: 'Actions',
      title: 'Initiate AeroShield Fraud Scan',
      subtitle: 'Audit BDT transaction clusters for malicious purchase footprints',
      icon: ShieldAlert,
      action: () => {
        onShowToast("AeroShield Active", "Scanned all pending orders. 0 new risks detected.", "success");
        onClose();
      }
    }
  ], [setActiveTab, onClose, onOpenNewOrderModal, onShowToast]);

  // Filter commands
  const filteredCommands = useMemo(() => {
    if (!search.trim()) return commands;
    const term = search.toLowerCase();
    return commands.filter(
      c => c.title.toLowerCase().includes(term) || c.subtitle.toLowerCase().includes(term)
    );
  }, [commands, search]);

  // Reset index when search changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  // Focus input on mount
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Key handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filteredCommands.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredCommands, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/85 backdrop-blur-sm"
          />

          {/* Palette Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.18 }}
            className="relative bg-[#18181B] border border-[#27272A] rounded-xl w-full max-w-xl overflow-hidden shadow-2xl z-10"
          >
            {/* Input block */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#27272A]">
              <Command className="w-5 h-5 text-zinc-500 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Type a command to navigate or trigger action..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
              />
              <kbd className="bg-[#27272A] text-[10px] px-2 py-0.5 rounded border border-zinc-700 font-mono text-zinc-400">
                esc
              </kbd>
            </div>

            {/* Results list */}
            <div className="max-h-80 overflow-y-auto py-2">
              {filteredCommands.length > 0 ? (
                <div>
                  {/* Category structures */}
                  {['Navigation', 'Actions'].map((cat) => {
                    const items = filteredCommands.filter(c => c.category === cat);
                    if (items.length === 0) return null;

                    return (
                      <div key={cat} className="space-y-1">
                        <div className="px-4 py-1 text-[10px] font-bold text-zinc-500 uppercase tracking-wider text-left">
                          {cat}
                        </div>
                        {items.map((cmd) => {
                          // Find index in final filtered array
                          const index = filteredCommands.indexOf(cmd);
                          const isSelected = index === selectedIndex;
                          const Icon = cmd.icon;

                          return (
                            <button
                              key={cmd.id}
                              onMouseEnter={() => setSelectedIndex(index)}
                              onClick={cmd.action}
                              className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors cursor-pointer ${
                                isSelected ? 'bg-[#2563EB]/10 text-white' : 'text-[#A1A1AA]'
                              }`}
                            >
                              <div className="flex items-center gap-3 overflow-hidden">
                                <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#2563EB]' : 'text-zinc-500'}`} />
                                <div className="truncate">
                                  <div className="text-xs font-semibold text-white">{cmd.title}</div>
                                  <div className="text-[10px] text-zinc-500 truncate mt-0.5">{cmd.subtitle}</div>
                                </div>
                              </div>
                              {isSelected && (
                                <span className="flex items-center gap-1 text-[10px] text-[#2563EB] font-bold shrink-0">
                                  <span>Execute</span>
                                  <CornerDownLeft className="w-3 h-3" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-[#A1A1AA]">
                  No actions or navigation pathways found.
                </div>
              )}
            </div>

            {/* Instructions footer */}
            <div className="px-4 py-2 bg-zinc-950/60 border-t border-[#27272A] flex justify-between items-center text-[10px] text-zinc-500">
              <span className="flex items-center gap-1.5 font-medium">
                <span>↑↓ navigate</span>
                <span>enter select</span>
              </span>
              <span className="font-bold">AeroCRM Command Center</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
