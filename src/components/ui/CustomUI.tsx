/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, X, AlertTriangle, Info, Loader2 } from 'lucide-react';

// ==========================================
// 1. BUTTON
// ==========================================
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyle = "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-[#2563EB] hover:bg-blue-600 text-white focus:ring-[#2563EB]/50",
    secondary: "bg-[#27272A] hover:bg-[#3f3f46] text-white focus:ring-zinc-700",
    outline: "border border-[#27272A] hover:bg-[#18181B] text-white focus:ring-zinc-700",
    danger: "bg-[#DC2626] hover:bg-red-700 text-white focus:ring-[#DC2626]/50",
    success: "bg-[#16A34A] hover:bg-green-700 text-white focus:ring-[#16A34A]/50",
    ghost: "bg-transparent hover:bg-[#18181B] text-[#A1A1AA] hover:text-white"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
    icon: "p-2 text-sm h-9 w-9"
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {children}
    </button>
  );
};

// ==========================================
// 2. INPUT
// ==========================================
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  className = '',
  id,
  ...props
}) => {
  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <div className="absolute left-3 text-[#A1A1AA] pointer-events-none">
            {icon}
          </div>
        )}
        <input
          id={id}
          className={`w-full bg-[#18181B] border ${error ? 'border-[#DC2626]' : 'border-[#27272A]'} rounded-lg px-3 py-2 ${icon ? 'pl-10' : 'pl-3'} text-sm text-white placeholder-[#A1A1AA]/50 focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all ${className}`}
          {...props}
        />
      </div>
      {error && <span className="text-xs text-[#DC2626] font-medium">{error}</span>}
    </div>
  );
};

// ==========================================
// 3. BADGE
// ==========================================
interface BadgeProps {
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'secondary' | 'neutral';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'neutral',
  children,
  className = ''
}) => {
  const styles = {
    primary: "bg-[#2563EB]/10 border border-[#2563EB]/20 text-[#3B82F6]",
    success: "bg-[#16A34A]/10 border border-[#16A34A]/20 text-[#22C55E]",
    warning: "bg-[#F59E0B]/10 border border-[#F59E0B]/20 text-[#F59E0B]",
    danger: "bg-[#DC2626]/10 border border-[#DC2626]/20 text-[#EF4444]",
    secondary: "bg-[#111827] border border-[#27272A] text-[#A1A1AA]",
    neutral: "bg-zinc-800/50 border border-zinc-700/50 text-zinc-300"
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
};

// ==========================================
// 4. CARD
// ==========================================
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverEffect = false,
  ...props
}) => {
  return (
    <div
      className={`bg-[#18181B] border border-[#27272A] rounded-xl p-5 ${hoverEffect ? 'hover:border-[#3f3f46] hover:bg-[#1c1c21] transition-all duration-200' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

// ==========================================
// 5. MODAL
// ==========================================
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children
}) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />
          
          {/* Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className="relative bg-[#18181B] border border-[#27272A] rounded-xl w-full max-w-lg overflow-hidden shadow-2xl z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#27272A]">
              <h3 className="font-semibold text-white text-base">{title}</h3>
              <button
                onClick={onClose}
                className="text-[#A1A1AA] hover:text-white p-1 hover:bg-[#27272A] rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-5 max-h-[70vh] overflow-y-auto">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// ==========================================
// 6. DRAWER (COLLAPSIBLE DETAILS DRAWER)
// ==========================================
interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  onClose,
  title,
  children
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', ease: 'easeInOut', duration: 0.25 }}
            className="relative bg-[#18181B] border-l border-[#27272A] w-full max-w-md h-full flex flex-col shadow-2xl z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#27272A]">
              <h3 className="font-semibold text-white text-lg">{title}</h3>
              <button
                onClick={onClose}
                className="text-[#A1A1AA] hover:text-white p-1 hover:bg-[#27272A] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// ==========================================
// 7. TOAST NOTIFICATION CONTAINER & SYSTEM
// ==========================================
export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'info' | 'success' | 'warning' | 'danger';
}

export const Toast: React.FC<{ message: ToastMessage; onClose: (id: string) => void }> = ({
  message,
  onClose
}) => {
  const icons = {
    info: <Info className="w-5 h-5 text-[#2563EB]" />,
    success: <Check className="w-5 h-5 text-[#16A34A]" />,
    warning: <AlertTriangle className="w-5 h-5 text-[#F59E0B]" />,
    danger: <AlertTriangle className="w-5 h-5 text-[#DC2626]" />
  };

  const borders = {
    info: "border-[#2563EB]/20 bg-[#2563EB]/5",
    success: "border-[#16A34A]/20 bg-[#16A34A]/5",
    warning: "border-[#F59E0B]/20 bg-[#F59E0B]/5",
    danger: "border-[#DC2626]/20 bg-[#DC2626]/5"
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(message.id);
    }, 4000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
      className={`flex gap-3 p-4 border rounded-xl shadow-xl w-80 backdrop-blur-md bg-zinc-950/90 ${borders[message.type]}`}
    >
      <div className="mt-0.5">{icons[message.type]}</div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-white">{message.title}</h4>
        {message.description && (
          <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">{message.description}</p>
        )}
      </div>
      <button
        onClick={() => onClose(message.id)}
        className="text-[#A1A1AA] hover:text-white self-start p-0.5 hover:bg-zinc-800 rounded"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
};

// ==========================================
// 8. SKELETON LOADING
// ==========================================
export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`animate-pulse bg-[#27272A] rounded ${className}`} />
  );
};

// ==========================================
// 9. TOOLTIP
// ==========================================
interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children }) => {
  const [show, setShow] = useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-40 bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 text-xs font-medium text-white bg-zinc-950 border border-[#27272A] rounded shadow-lg whitespace-nowrap"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// 10. ACCORDION
// ==========================================
interface AccordionProps {
  title: string;
  children: React.ReactNode;
}

export const Accordion: React.FC<AccordionProps> = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-[#27272A] rounded-lg bg-[#18181B] overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors text-left"
      >
        <span>{title}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          ▼
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#27272A]"
          >
            <div className="p-4 text-xs text-[#A1A1AA] leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
