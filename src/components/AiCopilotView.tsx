/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import {
  Send,
  Sparkles,
  RefreshCw,
  MessageSquare,
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
  Cpu,
  CornerDownLeft,
  Loader2
} from 'lucide-react';
import { Card, Badge, Button } from './ui/CustomUI';
import { Message } from '../types';

interface AiCopilotViewProps {
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const AiCopilotView: React.FC<AiCopilotViewProps> = ({
  onShowToast
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I am **AeroCRM Copilot**, your server-side enterprise commerce analyst.\n\nI have indexed your July database (৳3.45M GMV, 1,284 orders), active courier statistics (Pathao vs. Steadfast), and buyer profiles. Ask me anything, or try some of the executive presets below!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const presets = [
    {
      label: "Analyze regional return rates",
      prompt: "Show me a detailed breakdown of which Bangladeshi districts have the highest return rates and what actions we should implement.",
      icon: TrendingUp
    },
    {
      label: "Draft bKash delivery SMS",
      prompt: "Draft a polite BDT cash-on-delivery success bKash follow-up SMS template for customer Tanvir Rahman (ORD-9284) in Dhanmondi.",
      icon: MessageSquare
    },
    {
      label: "Check for fraud profiles",
      prompt: "Identify fraudulent or high-risk transaction patterns in our current July orders. Who should we block?",
      icon: AlertTriangle
    }
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Structure chat history to exclude the current message and format for server
      const chatHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory
        })
      });

      if (!res.ok) {
        throw new Error("Server responded with an error.");
      }

      const data = await res.json();
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error(err);
      onShowToast("Gemini Error", "Could not reach the server-side AI analyst. Please try again.", "danger");
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "⚠️ **Service Interruption**: I could not process your query. Please check your network connection or try reloading.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Hello! I am **AeroCRM Copilot**, your server-side enterprise commerce analyst.\n\nI have indexed your July database (৳3.45M GMV, 1,284 orders), active courier statistics (Pathao vs. Steadfast), and buyer profiles. Ask me anything, or try some of the executive presets below!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    onShowToast("Chat Cleared", "AI session history has been cleared.", "info");
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col justify-between gap-4">
      {/* View Header */}
      <div className="flex items-center justify-between border-b border-[#27272A] pb-3 text-left">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-center justify-center text-[#2563EB]">
            <Cpu className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              AeroCRM Sales Copilot
              <Badge variant="primary" className="scale-90 font-bold uppercase tracking-wider">Gemini 3.5 Flash</Badge>
            </h2>
            <p className="text-[11px] text-[#A1A1AA]">SaaS transaction auditor & automation engine.</p>
          </div>
        </div>
        <button
          onClick={clearChat}
          className="text-xs text-zinc-500 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset Session</span>
        </button>
      </div>

      {/* Main chat log */}
      <div className="flex-1 bg-[#111827] border border-[#27272A] rounded-xl p-5 overflow-y-auto space-y-5" ref={scrollRef}>
        {messages.map((m, idx) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={idx}
              className={`flex gap-3 text-left max-w-[85%] ${
                isUser ? 'ml-auto flex-row-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold text-white select-none ${
                isUser ? 'bg-zinc-700' : 'bg-gradient-to-tr from-[#2563EB] to-purple-600'
              }`}>
                {isUser ? 'ME' : 'AI'}
              </div>

              {/* Message box */}
              <div className="space-y-1">
                <div className={`px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                  isUser
                    ? 'bg-[#2563EB] text-white rounded-tr-none'
                    : 'bg-[#18181B] border border-[#27272A] text-[#A1A1AA] rounded-tl-none'
                }`}>
                  {/* Markdown Renderer */}
                  <div className="markdown-body space-y-2 prose prose-invert prose-xs max-w-none">
                    <Markdown>{m.content}</Markdown>
                  </div>
                </div>
                <span className={`text-[9px] text-zinc-500 block ${isUser ? 'text-right' : 'text-left'}`}>
                  {m.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex gap-3 text-left max-w-[85%]">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-gradient-to-tr from-[#2563EB] to-purple-600 text-xs font-bold text-white">
              AI
            </div>
            <div className="bg-[#18181B] border border-[#27272A] rounded-2xl rounded-tl-none px-4 py-3 text-xs text-[#A1A1AA] flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
              <span>AeroCRM analyst is computing ledger models...</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer controls: Pill Prompts & Text input */}
      <div className="space-y-3">
        {/* Pills row (Rendered only on empty/first few messages for tidy interface) */}
        {messages.length < 3 && !isLoading && (
          <div className="flex flex-wrap gap-2 text-left">
            {presets.map((preset, idx) => {
              const Icon = preset.icon;
              return (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(preset.prompt)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-[#18181B] border border-[#27272A] hover:bg-zinc-800 rounded-full text-[11px] text-[#A1A1AA] hover:text-white transition-all cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* TextInput Box */}
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Query BDT statistics, draft automated notifications, inspect fraud logs..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage(inputValue);
            }}
            className="w-full bg-[#18181B] border border-[#27272A] rounded-xl px-4 py-3.5 pr-12 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
          />
          <button
            disabled={!inputValue.trim() || isLoading}
            onClick={() => handleSendMessage(inputValue)}
            className="absolute right-3.5 p-1.5 bg-[#2563EB] hover:bg-blue-600 text-white rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
