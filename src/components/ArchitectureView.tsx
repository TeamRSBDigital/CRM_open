/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Database,
  Layers,
  Network,
  Cpu,
  Workflow,
  Copy,
  Check,
  Shield,
  Users,
  Boxes,
  FileText,
  Clock,
  Sparkles,
  GitPullRequest,
  CheckCircle2,
  ChevronRight,
  Eye,
  Settings,
  HelpCircle,
  Lock,
  Key,
  Briefcase,
  Activity,
  AlertTriangle,
  Fingerprint,
  FolderTree,
  Palette,
  DollarSign,
  Percent
} from 'lucide-react';

interface ArchitectureViewProps {
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const ArchitectureView: React.FC<ArchitectureViewProps> = ({ onShowToast }) => {
  const [activeTab, setActiveTab] = useState<'ia' | 'db' | 'prd' | 'iam' | 'ux' | 'flows' | 'auth' | 'product' | 'tech_spec' | 'pim_ux' | 'catalog_tech_spec' | 'pricing_engine'>('ia');
  const [copiedTextId, setCopiedTextId] = useState<string | null>(null);
  const [selectedEntity, setSelectedEntity] = useState<string | null>('Company');

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTextId(id);
    onShowToast("Blueprint Copied", "Specification saved to your clipboard.", "success");
    setTimeout(() => setCopiedTextId(null), 2000);
  };

  const triggerCacheInvalidationSim = () => {
    setCacheState('evicted');
    onShowToast("Write Mutation Triggered", "Catalog structure changed. Invalidating Redis keyspace...", "warning");
    setTimeout(() => {
      setCacheState('hydrating');
      setTimeout(() => {
        setCacheState('warm');
        onShowToast("Cache Warm", "Redis keyspaces repopulated with updated taxonomy trees.", "success");
      }, 1500);
    }, 1500);
  };

  const triggerDfsCycleSim = () => {
    setDfsCycleState('proposed');
    onShowToast("Cycle Checking", "Initiating Non-Recursive Depth-First cycle validation...", "info");
    setTimeout(() => {
      setDfsCycleState('blocked');
      onShowToast("Hierarchy Violation", "ERR_VAL_CIRCULAR_REF: Self-referential loop detected. Commit aborted.", "danger");
    }, 2000);
  };

  // Local states for PIM UI simulation
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'apparel': true,
    'womens': true
  });
  const [selectedPimItem, setSelectedPimItem] = useState<string>('tops');
  const [selectedSwatchColor, setSelectedSwatchColor] = useState<string>('#3B82F6');
  const [activePimSidebar, setActivePimSidebar] = useState<string>('categories');

  // Interactive Catalog Tech Spec Simulation States
  const [cacheState, setCacheState] = useState<'warm' | 'evicted' | 'hydrating'>('warm');
  const [dfsCycleState, setDfsCycleState] = useState<'none' | 'proposed' | 'blocked'>('none');
  const [simulatedSearchQuery, setSimulatedSearchQuery] = useState<string>('');

  // Interactive Pricing Engine Simulation States
  const [pricingBasePrice, setPricingBasePrice] = useState<number>(1200);
  const [pricingCostPrice, setPricingCostPrice] = useState<number>(650);
  const [pricingCustomerGroup, setPricingCustomerGroup] = useState<'retail' | 'vip' | 'wholesale' | 'dealer'>('retail');
  const [pricingCouponCode, setPricingCouponCode] = useState<string>('');
  const [pricingCampaignActive, setPricingCampaignActive] = useState<boolean>(false);
  const [pricingCampaignExclusivity, setPricingCampaignExclusivity] = useState<boolean>(false);
  const [pricingVatInclusive, setPricingVatInclusive] = useState<boolean>(true);

  // Page definitions for Information Architecture tab
  const iaPages = [
    { module: 'FOUNDATION', pages: ['CEO Dashboard', 'Agent Dashboard', 'Workspace Settings', 'Multi-tenant Org Control', 'Global Search & Search Index'] },
    { module: 'AUTHENTICATION', pages: ['Enterprise Login', 'Register (Self-Serve Tenant)', 'MFA OTP Verification', 'Active Session & Device Manager'] },
    { module: 'TEAM MANAGEMENT', pages: ['Role Engine & Permissions', 'Agent Performance Leaderboard', 'Attendance logs', 'Activity Logger (SIEM)'] },
    { module: 'CUSTOMER CRM', pages: ['Customer Profile & LTV Hub', 'Timeline & Logs', 'Risk Assessment (AeroShield)', 'Communication History'] },
    { module: 'PRODUCT CATALOG', pages: ['Dynamic Stock Variant Matrix', 'Warehouse & Transfer Tracker', 'Supplier Logistics', 'Barcoding Engine'] },
    { module: 'ORDER CHECKOUT', pages: ['Multi-item Checkout', 'Splits & Pre-payments', 'Invoice PDF Generator', 'Interactive Courier Consignment Dispatch'] },
    { module: 'OMNICHANNEL CHAT', pages: ['Shared WhatsApp Box', 'Meta Messenger & IG Comments', 'Auto-Replies & Automation Triggers', 'Internal Team Whispers'] },
    { module: 'SHIELD FRAUD ENGINE', pages: ['Duplicate Buyer Detection', 'Automated Address Sanctity Score', 'Blacklist Database Query'] },
    { module: 'ANALYTICS & BI', pages: ['Live BDT GVM Ticker', 'Cohort LTV & Churn Forecasting', 'CSV/Excel Export Engine'] }
  ];

  // Schema Definitions
  const schemaEntities = {
    Company: {
      desc: "Root level tenant container. All data of a company resides within this container, isolated by 'companyId'.",
      fields: [
        { name: "id", type: "UUID (Primary Key)", desc: "Unique identifier for the tenant" },
        { name: "name", type: "VARCHAR(255)", desc: "Legal organization name" },
        { name: "subdomain", type: "VARCHAR(100)", desc: "Custom vanity domain for routing" },
        { name: "status", type: "ENUM ('Active', 'Suspended')", desc: "Billing status state flag" },
        { name: "createdAt", type: "TIMESTAMP", desc: "Creation date" }
      ],
      relations: "One-to-Many with Workspace, User, Customer, Product, Order."
    },
    User: {
      desc: "Accounts authorized to access the system, linked to roles and workspace permissions.",
      fields: [
        { name: "id", type: "UUID (Primary Key)", desc: "User system identifier" },
        { name: "email", type: "VARCHAR(255)", desc: "Login email identifier" },
        { name: "passwordHash", type: "VARCHAR(512)", desc: "Secure password credential hash" },
        { name: "companyId", type: "UUID (Foreign Key)", desc: "Owner tenant company ID" },
        { name: "roleId", type: "UUID (Foreign Key)", desc: "Access level configuration role" }
      ],
      relations: "Many-to-One with Company, Many-to-One with Role."
    },
    Customer: {
      desc: "Direct buyer profiles detailing lifetime value (LTV), risk factor, and communications logs.",
      fields: [
        { name: "id", type: "UUID (Primary Key)", desc: "Customer identity tracking number" },
        { name: "name", type: "VARCHAR(255)", desc: "Buyer's name" },
        { name: "phone", type: "VARCHAR(20)", desc: "Primary phone number (Unique key)" },
        { name: "riskScore", type: "INTEGER", desc: "Calculated risk percentage (0 to 100)" },
        { name: "totalSpent", type: "DECIMAL(12,2)", desc: "Sum of all non-refunded orders" }
      ],
      relations: "One-to-Many with Orders, Addresses, CommunicationTimeline."
    },
    ProductVariant: {
      desc: "Physical SKUs describing customized size, color, design iterations of inventory items.",
      fields: [
        { name: "id", type: "UUID (Primary Key)", desc: "SKU-level product identifier" },
        { name: "productId", type: "UUID (Foreign Key)", desc: "Parent product index" },
        { name: "sku", type: "VARCHAR(100)", desc: "Stock keeping unit code (Unique)" },
        { name: "price", type: "DECIMAL(12,2)", desc: "Retail unit value" },
        { name: "stock", type: "INTEGER", desc: "Available count in associated warehouse" }
      ],
      relations: "Many-to-One with Product, One-to-Many with OrderItem."
    },
    Order: {
      desc: "Enterprise transaction tracking invoice value, fulfillment status, and logistics partner consignment code.",
      fields: [
        { name: "id", type: "UUID (Primary Key)", desc: "Invoice order identifier (e.g., ORD-2901)" },
        { name: "companyId", type: "UUID (Foreign Key)", desc: "Tenant identifier" },
        { name: "customerId", type: "UUID (Foreign Key)", desc: "Buyer identifier" },
        { name: "amount", type: "DECIMAL(12,2)", desc: "Total price after adjustments" },
        { name: "status", type: "ENUM ('Pending', 'Approved', 'Dispatched', 'Delivered', 'Returned')", desc: "Current state in lifecycle" },
        { name: "courierCompany", type: "ENUM ('Pathao', 'Steadfast', 'RedX')", desc: "Logistics pipeline" },
        { name: "consignmentId", type: "VARCHAR(100)", desc: "Partner tracking number reference" }
      ],
      relations: "One-to-Many with OrderItem, Many-to-One with Customer, Many-to-One with Company."
    }
  };

  const prismaSchemaCode = `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Company {
  id         String      @id @default(uuid()) @db.Uuid
  name       String      @db.VarChar(255)
  subdomain  String      @unique @db.VarChar(100)
  status     String      @default("Active") @db.VarChar(30)
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt
  deletedAt  DateTime?
  
  workspaces Workspace[]
  users      User[]
  customers  Customer[]
  products   Product[]
  orders     Order[]
  logs       AuditLog[]
}

model User {
  id           String      @id @default(uuid()) @db.Uuid
  email        String      @unique @db.VarChar(255)
  passwordHash String      @db.VarChar(512)
  companyId    String      @db.Uuid
  roleId       String      @db.Uuid
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
  
  company      Company     @relation(fields: [companyId], references: [id], onDelete: Cascade)
  role         Role        @relation(fields: [roleId], references: [id])
}

model Customer {
  id                  String      @id @default(uuid()) @db.Uuid
  companyId           String      @db.Uuid
  name                String      @db.VarChar(255)
  phone               String      @unique @db.VarChar(20)
  email               String?     @db.VarChar(255)
  riskScore           Int         @default(0)
  totalSpent          Decimal     @default(0.00) @db.Decimal(12, 2)
  deliverySuccessRate Int         @default(100)
  createdAt           DateTime    @default(now())
  updatedAt           DateTime    @updatedAt
  
  company             Company     @relation(fields: [companyId], references: [id])
  orders              Order[]
}

model Order {
  id             String      @id @default(uuid()) @db.Uuid
  companyId      String      @db.Uuid
  customerId     String      @db.Uuid
  amount         Decimal     @db.Decimal(12, 2)
  status         String      @default("Pending") @db.VarChar(50)
  courierCompany String?     @db.VarChar(50)
  consignmentId  String?     @db.VarChar(100)
  notes          String?     @db.Text
  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt

  company        Company     @relation(fields: [companyId], references: [id])
  customer       Customer    @relation(fields: [customerId], references: [id])
  items          OrderItem[]
}`;

  return (
    <div className="space-y-6">
      {/* Tab Switcher Panel */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[#27272A] pb-5 text-left">
        <div className="text-left">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#2563EB]/10 text-[#3B82F6] rounded-lg">
              <Layers className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight font-display">
              Commerce Intelligence Architecture Suite
            </h2>
          </div>
          <p className="text-xs text-[#A1A1AA] mt-1">
            Enterprise blueprints detailing information mapping, schema definitions, PRD rules, and security controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center bg-[#18181B] border border-[#27272A] p-1 rounded-lg gap-1">
          <button
            onClick={() => setActiveTab('ia')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'ia' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5 inline mr-1" />
            UX & IA
          </button>
          <button
            onClick={() => setActiveTab('db')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'db' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5 inline mr-1" />
            Prisma & DB
          </button>
          <button
            onClick={() => setActiveTab('prd')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'prd' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5 inline mr-1" />
            Enterprise PRD
          </button>
          <button
            onClick={() => setActiveTab('iam')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'iam' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5 inline mr-1" />
            IAM & Permissions
          </button>
          <button
            onClick={() => setActiveTab('ux')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'ux' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 inline mr-1" />
            Wireframes
          </button>
          <button
            onClick={() => setActiveTab('flows')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'flows' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Workflow className="w-3.5 h-3.5 inline mr-1" />
            System Flows
          </button>
          <button
            onClick={() => setActiveTab('auth')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'auth' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Lock className="w-3.5 h-3.5 inline mr-1" />
            Identity & Auth Specs
          </button>
          <button
            onClick={() => setActiveTab('product')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'product' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Boxes className="w-3.5 h-3.5 inline mr-1" />
            Product & Stock Specs
          </button>
          <button
            onClick={() => setActiveTab('tech_spec')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'tech_spec' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 inline mr-1" />
            Product Tech Specs
          </button>
          <button
            onClick={() => setActiveTab('pim_ux')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'pim_ux' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <FolderTree className="w-3.5 h-3.5 inline mr-1" />
            Catalog UX & PIM Specs
          </button>
          <button
            onClick={() => setActiveTab('catalog_tech_spec')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'catalog_tech_spec' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 inline mr-1" />
            Catalog Tech Specs
          </button>
          <button
            onClick={() => setActiveTab('pricing_engine')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
              activeTab === 'pricing_engine' ? 'bg-[#2563EB] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 inline mr-1" />
            Pricing Engine Specs
          </button>
        </div>
      </div>

      {/* Dynamic Tab Content rendering */}
      {activeTab === 'ia' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
        >
          {/* Information Architecture Map */}
          <div className="lg:col-span-2 bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-6">
            <div>
              <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                <Layers className="w-4.5 h-4.5 text-[#2563EB]" />
                Software Pages & Information Hierarchy
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Every screen is structurally isolated but logically bound by tenant boundaries.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {iaPages.map((mod, i) => (
                <div key={i} className="bg-[#18181B]/50 border border-[#27272A] rounded-xl p-4 space-y-2">
                  <span className="text-[10px] font-bold text-[#2563EB] tracking-widest uppercase">{mod.module}</span>
                  <ul className="space-y-1.5">
                    {mod.pages.map((p, idx) => (
                      <li key={idx} className="text-xs text-zinc-300 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-600 shrink-0" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* User Experience Roles & Paths */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-6">
            <div>
              <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                <Users className="w-4.5 h-4.5 text-purple-400" />
                User Profiles & Path Mapping
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Role-based accessibility levels and workflows.
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-[#18181B] border-l-2 border-green-500 rounded-r-lg p-3.5 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">CEO (Executive Mode)</span>
                  <span className="bg-green-500/10 text-green-400 text-[9px] font-semibold px-2 py-0.5 rounded">All Orgs</span>
                </div>
                <p className="text-[11px] text-[#A1A1AA]">
                  Dashboard ➔ Realtime BDT Ticker ➔ Division Sales cohort analysis ➔ Operational Settings.
                </p>
              </div>

              <div className="bg-[#18181B] border-l-2 border-[#2563EB] rounded-r-lg p-3.5 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">CRM Admin (Operations Manager)</span>
                  <span className="bg-blue-500/10 text-[#3B82F6] text-[9px] font-semibold px-2 py-0.5 rounded">Tenant Owner</span>
                </div>
                <p className="text-[11px] text-[#A1A1AA]">
                  Products setup ➔ Warehouse Stocks ➔ Risk Auditing ➔ Manual Order Approvals ➔ Multi-channel logs.
                </p>
              </div>

              <div className="bg-[#18181B] border-l-2 border-purple-500 rounded-r-lg p-3.5 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Commerce Agent (Shared Inbox)</span>
                  <span className="bg-purple-500/10 text-purple-400 text-[9px] font-semibold px-2 py-0.5 rounded">Workspace staff</span>
                </div>
                <p className="text-[11px] text-[#A1A1AA]">
                  WhatsApp Threads ➔ Customer Profile ➔ Fraud Check ➔ Instant BDT Invoice creation ➔ Pathao Courier consignment dispatch.
                </p>
              </div>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-4 space-y-2 text-center">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">System Identity Label</span>
              <h4 className="text-sm font-bold text-white">Commerce Intelligence OS</h4>
              <p className="text-[11px] text-[#A1A1AA]">
                Built for massive transaction bandwidth matching Bangladesh's digital landscape.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'db' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
        >
          {/* Entity List & Database Schema Inspector */}
          <div className="lg:col-span-1 bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-4 overflow-y-auto max-h-[640px]">
            <div>
              <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                <Database className="w-4.5 h-4.5 text-[#2563EB]" />
                Entity Directory
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Click to inspect database fields and cascade relationships.
              </p>
            </div>

            <div className="space-y-1.5">
              {Object.keys(schemaEntities).map((entName) => (
                <button
                  key={entName}
                  onClick={() => setSelectedEntity(entName)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer ${
                    selectedEntity === entName
                      ? 'bg-[#2563EB]/10 border-[#2563EB] text-white shadow-md'
                      : 'bg-[#18181B]/40 border-[#27272A] text-zinc-400 hover:text-white hover:bg-zinc-800/40'
                  }`}
                >
                  <span className="font-mono">{entName}</span>
                  <ChevronRight className="w-4.5 h-4.5 text-zinc-600" />
                </button>
              ))}
            </div>

            {selectedEntity && (
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-4 space-y-3">
                <span className="text-[9px] font-bold text-[#2563EB] tracking-widest uppercase block">Selected Entity Specs</span>
                <h4 className="text-sm font-bold text-white font-mono">{selectedEntity}</h4>
                <p className="text-[11px] text-[#A1A1AA] leading-relaxed">
                  {schemaEntities[selectedEntity as keyof typeof schemaEntities].desc}
                </p>

                <div className="border-t border-[#27272A] pt-3.5 space-y-2.5">
                  <span className="text-[9px] font-bold text-[#A1A1AA] uppercase tracking-wider block">Fields</span>
                  {schemaEntities[selectedEntity as keyof typeof schemaEntities].fields.map((f, i) => (
                    <div key={i} className="flex flex-col gap-0.5 border-b border-zinc-800 pb-1.5 last:border-0 last:pb-0">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-mono font-bold text-white">{f.name}</span>
                        <span className="font-mono text-zinc-500">{f.type}</span>
                      </div>
                      <span className="text-[10px] text-zinc-400">{f.desc}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#27272A] pt-3 text-[10px] text-zinc-300">
                  <span className="font-semibold text-[#2563EB]">Relationships: </span>
                  {schemaEntities[selectedEntity as keyof typeof schemaEntities].relations}
                </div>
              </div>
            )}
          </div>

          {/* Prisma Code View */}
          <div className="lg:col-span-2 bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-4">
            <div className="flex justify-between items-center border-b border-[#27272A] pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <FileText className="w-4.5 h-4.5 text-emerald-400" />
                  Prisma Enterprise Schema Model
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Ready-to-deploy schema designed for PostgreSQL relational multi-tenancy.
                </p>
              </div>

              <button
                onClick={() => handleCopy('prisma', prismaSchemaCode)}
                className="bg-[#18181B] border border-[#27272A] hover:bg-zinc-800 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedTextId === 'prisma' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedTextId === 'prisma' ? 'Copied' : 'Copy Schema'}
              </button>
            </div>

            <div className="relative rounded-xl border border-[#27272A] overflow-hidden bg-[#09090B]">
              <pre className="text-xs font-mono text-zinc-300 p-5 overflow-auto max-h-[500px] leading-relaxed select-all">
                {prismaSchemaCode}
              </pre>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'prd' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
        >
          {/* Complete Product Requirements Document Section */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 space-y-6 text-left">
            <div className="flex justify-between items-start border-b border-[#27272A] pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-400" />
                  Product Requirements Document (PRD) Specifications
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Primary business rules, target benchmarks, WooCommerce sync mechanics, and edge cases.
                </p>
              </div>
              <button
                onClick={() => handleCopy('prd_spec', "Mission: Build the most complete Commerce CRM for Bangladesh.\nTarget latency: Search < 300ms, Dashboard < 1s, API < 300ms.")}
                className="bg-[#18181B] border border-[#27272A] text-zinc-300 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer hover:bg-zinc-800"
              >
                {copiedTextId === 'prd_spec' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Short Rules
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-blue-400 font-semibold">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-bold uppercase tracking-wider font-display text-white">Target Benchmarks</span>
                </div>
                <div className="space-y-3 text-xs text-[#A1A1AA]">
                  <p>
                    The platform enforces strict SLA boundaries across all microservices to optimize operational speeds:
                  </p>
                  <ul className="space-y-2 font-mono text-[11px] text-zinc-300">
                    <li className="flex justify-between border-b border-zinc-800 pb-1">
                      <span>Dashboard Render:</span>
                      <span className="text-green-400 font-bold">&lt; 1,000 ms</span>
                    </li>
                    <li className="flex justify-between border-b border-zinc-800 pb-1">
                      <span>Global Query Match:</span>
                      <span className="text-green-400 font-bold">&lt; 300 ms</span>
                    </li>
                    <li className="flex justify-between border-b border-zinc-800 pb-1">
                      <span>Internal API Routing:</span>
                      <span className="text-green-400 font-bold">&lt; 300 ms</span>
                    </li>
                    <li className="flex justify-between">
                      <span>WhatsApp WebSocket lag:</span>
                      <span className="text-green-400 font-bold">&lt; 500 ms</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                  <Network className="w-4 h-4" />
                  <span className="text-sm font-bold uppercase tracking-wider font-display text-white">WooCommerce Connector</span>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Commerce Intelligence OS is strictly independent of WordPress. The official connector maps orders, 
                  product inventory, variations, and status updates via high-throughput REST APIs.
                </p>
                <div className="bg-[#09090B] border border-zinc-800 rounded-lg p-3 text-[10px] text-zinc-400 font-mono space-y-1.5">
                  <div className="text-zinc-300 font-bold">Data Payload Logic:</div>
                  <div>➔ Event-driven Webhooks bypass cron checks</div>
                  <div>➔ Instant inventory updates prevent overselling</div>
                  <div>➔ Standard BDT values formatting enforced</div>
                </div>
              </div>

              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-amber-500 font-semibold">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-sm font-bold uppercase tracking-wider font-display text-white">Bangladesh Edge Cases</span>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Engineered specifically for low-bandwidth mobile operations and Cash-on-Delivery (COD) dynamics in Bangladesh:
                </p>
                <div className="bg-[#09090B] border border-zinc-800 rounded-lg p-3 text-[10px] text-zinc-400 font-mono space-y-1.5">
                  <div>➔ Offline cache queues local data syncs</div>
                  <div>➔ Auto-completes address based on Thana maps</div>
                  <div>➔ Validates 11-digit mobile carrier prefixes</div>
                </div>
              </div>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-3">
              <h4 className="text-sm font-bold text-white font-display">Durable Tenant Data Privacy Rules</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                All companies have separate, isolated database pools. Tenant A must never access, view, or aggregate data 
                from Tenant B. All files, attachments, and WhatsApp message logs contain cryptographic tenant headers. 
                Soft deletes preserve records for legal audits, with automatic permanent cleanup configured after 30 days.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'iam' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
        >
          {/* Identity & Access Management System Section */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 space-y-6 text-left">
            <div className="flex justify-between items-start border-b border-[#27272A] pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-400" />
                  Enterprise Authorization (IAM) Architecture
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Complete Role Hierarchy, granular Permission Matrix, dynamic Field Masking, and Secure Sessions rules.
                </p>
              </div>
              <button
                onClick={() => handleCopy('iam_spec', "Roles: Platform Owner -> Super Admin -> Company CEO -> Admin -> Manager -> Agent -> Read-only.")}
                className="bg-[#18181B] border border-[#27272A] text-zinc-300 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer hover:bg-zinc-800"
              >
                {copiedTextId === 'iam_spec' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedTextId === 'iam_spec' ? 'Copied' : 'Copy IAM Tree'}
              </button>
            </div>

            {/* Permission Matrix Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Role Inheritances & Hierarchy */}
              <div className="lg:col-span-1 bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <span className="text-[10px] font-bold text-purple-400 tracking-wider uppercase block">Access Hierarchy</span>
                <h4 className="text-sm font-bold text-white font-display">Inheritance Rules</h4>
                <div className="space-y-3 font-mono text-[11px] text-[#A1A1AA]">
                  <div className="flex items-center gap-2 text-zinc-200">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <span>Platform Owner (SaaS Master)</span>
                  </div>
                  <div className="pl-4 border-l border-zinc-800 space-y-3">
                    <div className="flex items-center gap-2 text-orange-400">
                      <span>└ Super Admin (Compliance)</span>
                    </div>
                    <div className="pl-4 border-l border-zinc-800 space-y-3">
                      <div className="flex items-center gap-2 text-emerald-400">
                        <span>└ Company CEO (Full Tenant)</span>
                      </div>
                      <div className="pl-4 border-l border-zinc-800 space-y-3">
                        <div className="flex items-center gap-2 text-blue-400">
                          <span>└ Admin (Fulfillment Manager)</span>
                        </div>
                        <div className="pl-4 border-l border-zinc-800 space-y-3">
                          <div className="flex items-center gap-2 text-purple-400">
                            <span>└ Agent (Assigned Tasks)</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Granular Module Permission Table */}
              <div className="lg:col-span-2 bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4 overflow-x-auto">
                <span className="text-[10px] font-bold text-[#2563EB] tracking-wider uppercase block">Granular Security</span>
                <h4 className="text-sm font-bold text-white font-display">Permission Matrix</h4>
                
                <table className="w-full text-[11px] text-zinc-300 text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#27272A] text-[#A1A1AA] uppercase tracking-wider text-[10px]">
                      <th className="py-2 pr-4">Module</th>
                      <th className="py-2 px-2">Create</th>
                      <th className="py-2 px-2">Read</th>
                      <th className="py-2 px-2">Update</th>
                      <th className="py-2 px-2">Delete</th>
                      <th className="py-2 px-2">Export</th>
                      <th className="py-2 px-2">Approve</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[#27272A]/50">
                      <td className="py-2.5 font-bold text-white">Products</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-red-500">❌</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-green-400">✔</td>
                    </tr>
                    <tr className="border-b border-[#27272A]/50">
                      <td className="py-2.5 font-bold text-white">Inventory</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-red-500">❌</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-zinc-500">-</td>
                    </tr>
                    <tr className="border-b border-[#27272A]/50">
                      <td className="py-2.5 font-bold text-white">Orders CRM</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-red-500">❌</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-green-400">✔</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 font-bold text-white">Audit Logs</td>
                      <td className="px-2 text-red-500">❌</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-red-500">❌</td>
                      <td className="px-2 text-red-500">❌</td>
                      <td className="px-2 text-green-400">✔</td>
                      <td className="px-2 text-zinc-500">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Field-level masking rules */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-3">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4 text-orange-400" />
                  Cost & Supplier Field Masking Rules
                </h5>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Only users with explicit permission bits can view sensitive data fields. Agents and junior staff 
                  will see masked characters (e.g., <span className="font-mono text-zinc-300">৳ ***.**</span>) for Cost Price, 
                  profit margins, supplier address info, and customer phone numbers. Masking logic operates at the 
                  backend ORM serializer to prevent data leaks via browser DevTools.
                </p>
              </div>

              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-3">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-[#2563EB]" />
                  Active Device Session Enforcements
                </h5>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  To protect business endpoints, the platform tracks active user sessions. If a user logs in from 
                  a new device, an OTP verification request is dispatched immediately. Support is enabled for Google Authenticator 
                  MFA tokens, secure session expiry after 12 hours of inactivity, and manual remote session revocation.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'ux' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
        >
          {/* Wireframe Specification Grid */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 space-y-6 text-left">
            <div>
              <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                <Cpu className="w-4.5 h-4.5 text-[#2563EB]" />
                Visual Layout Specifications & Wireframes
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                A blueprint detailing page design, margins, controls, and accessibility.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {/* Card 1 */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-blue-500/10 text-[#3B82F6] flex items-center justify-center font-bold text-xs">01</span>
                  <h4 className="text-sm font-bold text-white">CEO Dashboard Layout</h4>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Desktop-first spacious bento-grid. Contains a live BDT GMV ticker in display typography ("Space Grotesk").
                  Includes real-time active users counter, district-level shipping performance charts (using d3 curves), and executive SIEM action logs.
                </p>
                <div className="bg-[#09090B] border border-zinc-800 rounded-lg p-3 text-[10px] text-zinc-400 font-mono space-y-1">
                  <div>➔ Grid: 4-column layout</div>
                  <div>➔ Left margins: 24px padding</div>
                  <div>➔ Focal Point: Big ৳ Lakh display</div>
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-green-500/10 text-green-400 flex items-center justify-center font-bold text-xs">02</span>
                  <h4 className="text-sm font-bold text-white">Order CRM & Table Layout</h4>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Interactive multi-tenant ledger. Fixed headers, sortable columns, customizable view configurations (columns show/hide), inline status modifier dropdowns, and batch status update operations.
                </p>
                <div className="bg-[#09090B] border border-zinc-800 rounded-lg p-3 text-[10px] text-zinc-400 font-mono space-y-1">
                  <div>➔ Table Height: auto-resizing scroll</div>
                  <div>➔ Columns: ID, Buyer, District, Courier, BDT</div>
                  <div>➔ Hover states: bg-zinc-900 duration-150</div>
                </div>
              </div>

              {/* Card 3 */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold text-xs">03</span>
                  <h4 className="text-sm font-bold text-white">Shared WhatsApp Hub</h4>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Three-column chat board. Column 1: Conversations (sorted by time/urgency). Column 2: Live Message body. Column 3: Instant Customer card, notes, and BDT Checkout generator.
                </p>
                <div className="bg-[#09090B] border border-zinc-800 rounded-lg p-3 text-[10px] text-zinc-400 font-mono space-y-1">
                  <div>➔ Left: Chat thread list (320px)</div>
                  <div>➔ Mid: Message thread with auto-replies</div>
                  <div>➔ Right: Customer metadata (360px)</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'flows' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
        >
          {/* Interconnected flow visualization */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 space-y-8 text-left">
            <div>
              <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                <Workflow className="w-4.5 h-4.5 text-[#2563EB]" />
                Interconnected Module Operations Flow
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                Visualizing how data seamlessly streams through CRM, Security Shield, and third-party logistics.
              </p>
            </div>

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-x-auto pb-4">
              {/* Step 1 */}
              <div className="flex-1 bg-[#18181B] border border-[#27272A] rounded-xl p-4 text-center relative space-y-2">
                <div className="w-8 h-8 bg-[#2563EB]/10 text-[#3B82F6] rounded-full flex items-center justify-center font-bold text-xs mx-auto">
                  01
                </div>
                <h5 className="text-xs font-bold text-white">Omnichannel Query</h5>
                <p className="text-[10px] text-[#A1A1AA] leading-normal">
                  Buyer queries via WhatsApp connection. Message records are appended to company database.
                </p>
              </div>

              <div className="hidden md:block shrink-0">
                <ChevronRight className="w-5 h-5 text-zinc-600" />
              </div>

              {/* Step 2 */}
              <div className="flex-1 bg-[#18181B] border border-[#27272A] rounded-xl p-4 text-center relative space-y-2">
                <div className="w-8 h-8 bg-[#2563EB]/10 text-[#3B82F6] rounded-full flex items-center justify-center font-bold text-xs mx-auto">
                  02
                </div>
                <h5 className="text-xs font-bold text-white">Manual Capture</h5>
                <p className="text-[10px] text-[#A1A1AA] leading-normal">
                  Agent logs BDT invoice value. Checks automatic verification logs and duplicate buyer records.
                </p>
              </div>

              <div className="hidden md:block shrink-0">
                <ChevronRight className="w-5 h-5 text-zinc-600" />
              </div>

              {/* Step 3 */}
              <div className="flex-1 bg-[#18181B] border border-[#27272A] rounded-xl p-4 text-center relative space-y-2">
                <div className="w-8 h-8 bg-[#2563EB]/10 text-[#3B82F6] rounded-full flex items-center justify-center font-bold text-xs mx-auto">
                  03
                </div>
                <h5 className="text-xs font-bold text-white">AeroShield Audit</h5>
                <p className="text-[10px] text-[#A1A1AA] leading-normal">
                  The system calculates a risk score. High-risk entries (e.g. invalid phone prefixes) trigger warnings.
                </p>
              </div>

              <div className="hidden md:block shrink-0">
                <ChevronRight className="w-5 h-5 text-zinc-600" />
              </div>

              {/* Step 4 */}
              <div className="flex-1 bg-[#18181B] border border-[#27272A] rounded-xl p-4 text-center relative space-y-2">
                <div className="w-8 h-8 bg-[#2563EB]/10 text-[#3B82F6] rounded-full flex items-center justify-center font-bold text-xs mx-auto">
                  04
                </div>
                <h5 className="text-xs font-bold text-white">Courier Assignment</h5>
                <p className="text-[10px] text-[#A1A1AA] leading-normal">
                  Once verified, the order gets assigned to Pathao or Steadfast, pushing a consignment webhook request.
                </p>
              </div>
            </div>

            <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-amber-500" />
                Multi-Tenant Data Privacy Safeguards
              </h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Tenant isolation is guaranteed at the raw connection level. Every database query implicitly resolves 
                `WHERE companyId = current_session.companyId`. Foreign key cascades prevent lingering artifacts on soft delete, 
                and all user access maps strictly to role permission bits defined inside PostgreSQL indexes.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'auth' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
        >
          {/* Main Auth Specs Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Column 1: Password Engine & Policy */}
            <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-5">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <Key className="w-4.5 h-4.5 text-[#3B82F6]" />
                  Enterprise Password Rules
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Enforces strict password rules at raw identity gateway inputs.
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-3.5 space-y-2">
                  <span className="text-[10px] font-bold text-blue-400 tracking-wider uppercase block">Active Controls</span>
                  <div className="space-y-1.5 text-xs text-zinc-300">
                    <div className="flex justify-between border-b border-[#27272A] pb-1">
                      <span>Minimum Length:</span>
                      <span className="font-mono text-white font-bold">12 characters</span>
                    </div>
                    <div className="flex justify-between border-b border-[#27272A] pb-1">
                      <span>Characters Matrix:</span>
                      <span className="font-mono text-white">A-Z, a-z, 0-9, special</span>
                    </div>
                    <div className="flex justify-between border-b border-[#27272A] pb-1">
                      <span>Password History:</span>
                      <span className="font-mono text-white">Last 5 hashes</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Forced Rotation:</span>
                      <span className="font-mono text-white">Every 90 days</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#18181B]/40 border border-[#27272A] rounded-xl p-3.5 space-y-2">
                  <span className="text-[10px] font-bold text-orange-400 tracking-wider uppercase block">Lockout Parameters</span>
                  <p className="text-[11px] text-[#A1A1AA] leading-normal">
                    Fails lock-out after <strong>5 attempts</strong> within 5 minutes. Initial block triggers 15 mins hold. Constant execution latency is preserved to counter side-channel timing analysis.
                  </p>
                </div>
              </div>
            </div>

            {/* Column 2: JWT Token Strategy */}
            <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-5">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <Activity className="w-4.5 h-4.5 text-emerald-400" />
                  Dual-Token Architecture
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Rolling sign-on with automatic theft detection algorithms.
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="bg-[#18181B] border border-[#27272A] p-3.5 rounded-xl space-y-3">
                  <div>
                    <span className="text-[9px] font-bold text-emerald-400 tracking-wider uppercase block">Access Token</span>
                    <span className="text-xs text-zinc-300">TTL: 15 minutes | HMAC-SHA512</span>
                  </div>
                  <p className="text-[10px] text-[#A1A1AA]">
                    Holds active scope variables: user ID, active tenant company ID, role context, permission matrix flags, and current session signature.
                  </p>
                </div>

                <div className="bg-[#18181B] border border-[#27272A] p-3.5 rounded-xl space-y-3">
                  <div>
                    <span className="text-[9px] font-bold text-purple-400 tracking-wider uppercase block">Refresh Token</span>
                    <span className="text-xs text-zinc-300">TTL: 7-30 days | HttpOnly Cookie</span>
                  </div>
                  <p className="text-[10px] text-[#A1A1AA]">
                    Requires SameSite=Strict configuration. Any token reuse replay attack instantly voids the *entire* session tree inside Redis.
                  </p>
                </div>
              </div>
            </div>

            {/* Column 3: Device Verification */}
            <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-5">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <Fingerprint className="w-4.5 h-4.5 text-purple-400" />
                  Device Telemetry Profiles
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Enforces device fingerprinting on every API call.
                </p>
              </div>

              <div className="space-y-3">
                <div className="bg-[#18181B] border border-[#27272A] p-3.5 rounded-xl space-y-2.5">
                  <span className="text-[10px] font-bold text-[#3B82F6] tracking-wider uppercase block">Device Telemetry Fields</span>
                  <div className="space-y-1.5 font-mono text-[10px] text-zinc-300">
                    <div className="flex justify-between border-b border-[#27272A] pb-1">
                      <span>Fingerprint:</span>
                      <span className="text-zinc-500">SHA-256 canvas hash</span>
                    </div>
                    <div className="flex justify-between border-b border-[#27272A] pb-1">
                      <span>Parameters:</span>
                      <span className="text-zinc-500">Browser, OS, Geolocation</span>
                    </div>
                    <div className="flex justify-between border-b border-[#27272A] pb-1">
                      <span>Idle Expiration:</span>
                      <span className="text-zinc-500">15 minutes idle timeout</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Force Kill:</span>
                      <span className="text-green-400 font-bold">Redis session delete</span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#18181B]/40 border border-[#27272A] p-3 rounded-xl">
                  <p className="text-[10px] text-[#A1A1AA] leading-normal">
                    <strong>Suspicious Travel Alert:</strong> Lockout occurs if login location drifts faster than humanly possible (e.g., Dhaka to London in under 2 hours).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive QA Testing Verification Checklists */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                <CheckCircle2 className="w-4.5 h-4.5 text-green-400" />
                Enterprise Auth Verification & QA Testing Ledger
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-1">
                A validation matrix mapping required compliance rules, state transitions, and extreme edge conditions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-4 space-y-2.5">
                <span className="text-xs font-bold text-white block">Security & Resilience Metrics</span>
                <ul className="space-y-2 text-xs text-zinc-300">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                    <span>Access Token validation target latency: <strong>&lt; 50 ms</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                    <span>Permission resolution target latency: <strong>&lt; 100 ms</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                    <span>Brute force rate limiting: <strong>5 failed login block</strong></span>
                  </li>
                </ul>
              </div>

              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-4 space-y-2.5">
                <span className="text-xs font-bold text-white block">Critical Attack Prevention Tests</span>
                <ul className="space-y-2 text-xs text-zinc-300">
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                    <span><strong>Token Theft Check:</strong> Replay attack voids entire user active tree</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                    <span><strong>Timing Attack Counter:</strong> Dummy Argon2 runs on invalid usernames</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                    <span><strong>Multi-Tenant Wall:</strong> Cross-organization URL requests return 403</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'product' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
        >
          {/* Header Panel */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-6">
            <div className="flex justify-between items-start border-b border-[#27272A] pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-[#2563EB]" />
                  Enterprise Product & Inventory Specification Hub
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Comprehensive specification modeling physical, variable, bundled stock structures, nested categories, and multi-warehouse balances.
                </p>
              </div>
              <button
                onClick={() => handleCopy('prod_spec_clip', "Product core SLA: Search < 300ms, Create/Update < 500ms, Import 10k products queue.")}
                className="bg-[#18181B] border border-[#27272A] text-zinc-300 hover:bg-zinc-800 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedTextId === 'prod_spec_clip' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Short Benchmarks
              </button>
            </div>

            {/* Core Metrics Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* Product Lifecycles Card */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-[#2563EB]/10 text-[#3B82F6] rounded-lg">
                    <Activity className="w-4 h-4" />
                  </span>
                  <h4 className="text-sm font-bold text-white font-display">Product Lifecycles</h4>
                </div>
                <div className="space-y-3 font-mono text-[11px] text-[#A1A1AA]">
                  <div className="flex items-center justify-between border-b border-[#27272A] pb-1.5">
                    <span className="text-white font-semibold">1. Draft Mode</span>
                    <span className="text-[10px] text-zinc-500">Unvalidated local draft</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#27272A] pb-1.5">
                    <span className="text-amber-400 font-semibold">2. Pending Review</span>
                    <span className="text-[10px] text-zinc-500">Awaiting supervisor approval</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#27272A] pb-1.5">
                    <span className="text-green-400 font-semibold">3. Active / Published</span>
                    <span className="text-[10px] text-zinc-500">Synced to channels</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#27272A] pb-1.5">
                    <span className="text-zinc-400 font-semibold">4. Archived</span>
                    <span className="text-[10px] text-zinc-500">Preserved for order history</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-red-500 font-semibold">5. Soft Delete</span>
                    <span className="text-[10px] text-zinc-500">Restorable bin storage</span>
                  </div>
                </div>
              </div>

              {/* Advanced Pricing Formulas */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <h4 className="text-sm font-bold text-white font-display">Pricing Models</h4>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Calculates real-time margins and net profit previews instantly at the browser layer before final catalog updates.
                </p>
                <div className="bg-[#09090B] border border-zinc-800 rounded-lg p-3 text-[10px] text-zinc-400 font-mono space-y-2">
                  <div className="flex justify-between border-b border-zinc-900 pb-1">
                    <span>Retail NBR VAT:</span>
                    <span className="text-white font-bold">15% or 7.5%</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-900 pb-1">
                    <span>Margin Formula:</span>
                    <span className="text-emerald-400">((Sell - Cost)/Sell)*100</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Pricing Levels:</span>
                    <span className="text-white">Cost, Sell, Wholesale, Promo</span>
                  </div>
                </div>
              </div>

              {/* Warehouse & Stock Allocation */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-purple-500/10 text-purple-400 rounded-lg">
                    <Database className="w-4 h-4" />
                  </span>
                  <h4 className="text-sm font-bold text-white font-display">Stock Allocation Engine</h4>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Balances quantities logically to prevent catalog double-allocation across high-concurrency checkouts.
                </p>
                <div className="bg-[#09090B] border border-zinc-800 rounded-lg p-3 text-[10px] text-zinc-400 font-mono space-y-2">
                  <div className="flex justify-between border-b border-zinc-900 pb-1">
                    <span>Available Stock:</span>
                    <span className="text-green-400 font-bold">Salable balance</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-900 pb-1">
                    <span>Reserved Stock:</span>
                    <span className="text-amber-500">In-cart / Courier Transit</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Wastage/Damaged:</span>
                    <span className="text-red-400">Written-off logs</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Checklist */}
            <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
              <h4 className="text-sm font-bold text-white font-display">Enterprise Catalog Validation Guardrails</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block font-mono">Unique Key Enforcements</span>
                  <span className="text-zinc-400 leading-normal block">
                    Parent SKU must be unique inside the tenant context. Any child variant SKU duplicate check blocks transactional commits instantly.
                  </span>
                </div>
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block font-mono">Supplier & Purchase Integrations</span>
                  <span className="text-zinc-400 leading-normal block">
                    Supports multiple suppliers, tracking land values, vendor SKUs, shipping timelines, and automatic low-stock procurement requests.
                  </span>
                </div>
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block font-mono">Validation Constraints</span>
                  <span className="text-zinc-400 leading-normal block">
                    Product Name is required. Selling & Cost Prices cannot be negative. Promotional Offer Price is locked from exceeding standard MSRP values.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'tech_spec' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
        >
          {/* Main Panel Header */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-6">
            <div className="flex justify-between items-start border-b border-[#27272A] pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-[#2563EB]" />
                  Modular Monolith Technical Specification Hub
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Enforces strict module boundaries, isolated databases, public service boundaries, and asynchronous event streams.
                </p>
              </div>
              <button
                onClick={() => handleCopy('tech_spec_clip', "Product Module communicates strictly through services and events. Direct DB cross-module queries are forbidden.")}
                className="bg-[#18181B] border border-[#27272A] text-zinc-300 hover:bg-zinc-800 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedTextId === 'tech_spec_clip' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Boundary Rule
              </button>
            </div>

            {/* Architecture Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Public API Service Contract */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-blue-500/10 text-blue-400 rounded-lg">
                    <Layers className="w-4 h-4" />
                  </span>
                  <h4 className="text-sm font-bold text-white font-display">Public Service Contracts</h4>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Defines public methods callable by the Checkout, POS, or Order engines. Private domain queries are masked.
                </p>
                <div className="space-y-2 font-mono text-[10px] text-zinc-300">
                  <div className="bg-[#09090B] border border-zinc-800 p-2.5 rounded-lg space-y-1">
                    <span className="text-blue-400 font-bold block">verifyAndReserveStock()</span>
                    <span className="text-zinc-500">Awaits multi-item arrays; latency &lt; 30ms</span>
                  </div>
                  <div className="bg-[#09090B] border border-zinc-800 p-2.5 rounded-lg space-y-1">
                    <span className="text-emerald-400 font-bold block">confirmStockDepletion()</span>
                    <span className="text-zinc-500">Permanently deducts from specified warehouses</span>
                  </div>
                  <div className="bg-[#09090B] border border-zinc-800 p-2.5 rounded-lg space-y-1">
                    <span className="text-purple-400 font-bold block">resolveCatalogItems()</span>
                    <span className="text-zinc-500">Maps tenant SKUs for external CRM syncs</span>
                  </div>
                </div>
              </div>

              {/* Asynchronous Processing Queues */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Network className="w-4 h-4" />
                  </span>
                  <h4 className="text-sm font-bold text-white font-display">Asynchronous Queue Design</h4>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Utilizes BullMQ workers with Redis streams to process batch executions concurrently without slowing down the active API layer.
                </p>
                <div className="space-y-2 font-mono text-[10px] text-zinc-300">
                  <div className="bg-[#09090B] border border-zinc-800 p-2.5 rounded-lg space-y-1">
                    <span className="text-amber-400 font-bold block">image-processing</span>
                    <span className="text-zinc-500">Converts and optimizes uploads to WebP</span>
                  </div>
                  <div className="bg-[#09090B] border border-zinc-800 p-2.5 rounded-lg space-y-1">
                    <span className="text-green-400 font-bold block">import-processing</span>
                    <span className="text-zinc-500">Streams 10k rows using 1,000 batch chunks</span>
                  </div>
                  <div className="bg-[#09090B] border border-zinc-800 p-2.5 rounded-lg space-y-1">
                    <span className="text-purple-400 font-bold block">channels-sync</span>
                    <span className="text-zinc-500">Triggers WooCommerce and Shopify webhook pushes</span>
                  </div>
                </div>
              </div>

              {/* High-Performance Search Architecture */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-purple-500/10 text-purple-400 rounded-lg">
                    <Database className="w-4 h-4" />
                  </span>
                  <h4 className="text-sm font-bold text-white font-display">1M Catalog Indexing</h4>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Maintains sub-300ms query performance on 1,000,000 product variants through structured indexing and key strategies.
                </p>
                <div className="space-y-2 text-xs text-zinc-300">
                  <div className="flex items-center gap-2 border-b border-[#27272A] pb-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                    <span><strong>Postgres GIN Trigram:</strong> Fuzzy logic matches brand, categories, tags.</span>
                  </div>
                  <div className="flex items-center gap-2 border-b border-[#27272A] pb-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                    <span><strong>Tenant ID B-Tree:</strong> Fast context separation locks indexes securely.</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                    <span><strong>Redis Sliding TTL:</strong> Caches hot search parameters to block stampedes.</span>
                  </div>
                </div>
              </div>

            </div>

            {/* QA Testing Pipeline Card */}
            <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
              <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Robust Transaction QA Automation Ledger
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-[11px] font-mono text-[#A1A1AA]">
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">Optimistic Locking Checks</span>
                  <span>Verifies concurrent thread checkouts lock row versions (`version`), preventing item over-allocation.</span>
                </div>
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">ACID Rollback Gate</span>
                  <span>Verifies nested variant SKU failure cancels parent publication immediately, restoring database clean states.</span>
                </div>
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">Idempotent Requests</span>
                  <span>Locks duplicate mutation payloads using sliding Redis keys based on headers.</span>
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      )}

      {activeTab === 'pim_ux' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
          id="pim-ux-container"
        >
          {/* Section Header */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-6" id="pim-header-panel">
            <div className="flex justify-between items-start border-b border-[#27272A] pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <FolderTree className="w-5 h-5 text-[#2563EB]" />
                  Enterprise PIM & Catalog UX Specification Hub
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Interactive multi-column design workspace modeling hierarchical nesting trees, visual attribute swatches, and dynamic brand collections.
                </p>
              </div>
              <button
                onClick={() => handleCopy('pim_ux_clip', "Catalog UI standard: Deep pagination, keyboard navigation, contrast ratio >= 4.5:1, touch targets >= 44px.")}
                className="bg-[#18181B] border border-[#27272A] text-zinc-300 hover:bg-zinc-800 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                id="pim-copy-btn"
              >
                {copiedTextId === 'pim_ux_clip' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy UX Standard
              </button>
            </div>

            {/* Interactive Wireframe Simulation Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-[#09090B] border border-zinc-800 rounded-xl p-5" id="pim-wireframe-workspace">
              
              {/* Column 1: Workspace Sidebar Navigation (Span 3) */}
              <div className="lg:col-span-3 bg-[#121214] border border-zinc-800 rounded-xl p-4 space-y-4" id="pim-wireframe-sidebar">
                <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span className="text-xs font-bold text-white tracking-wider uppercase">PIM Directory</span>
                </div>
                <div className="space-y-1.5">
                  {[
                    { id: 'categories', label: 'Categories & Sub', count: '14' },
                    { id: 'brands', label: 'Brand Registry', count: '8' },
                    { id: 'collections', label: 'Collections', count: '5' },
                    { id: 'attributes', label: 'Variant Attributes', count: '6' },
                    { id: 'tags', label: 'Tag Clouds', count: '48' },
                    { id: 'labels', label: 'Product Labels', count: '12' },
                    { id: 'manufacturers', label: 'Manufacturers', count: '4' },
                    { id: 'import', label: 'CSV/Excel Import', count: 'Queue' },
                    { id: 'export', label: 'Filtered Export', count: 'Active' },
                  ].map((sidebarItem) => (
                    <button
                      key={sidebarItem.id}
                      onClick={() => setActivePimSidebar(sidebarItem.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-all cursor-pointer ${
                        activePimSidebar === sidebarItem.id
                          ? 'bg-[#2563EB]/15 text-white border-l-2 border-blue-500 font-semibold'
                          : 'text-[#A1A1AA] hover:text-white hover:bg-zinc-800/50'
                      }`}
                      id={`pim-sidebar-btn-${sidebarItem.id}`}
                    >
                      <span>{sidebarItem.label}</span>
                      <span className="font-mono text-[9px] bg-[#18181B] border border-zinc-800 px-1.5 py-0.5 rounded text-zinc-500">
                        {sidebarItem.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Column 2: Core Working View (Span 5) */}
              <div className="lg:col-span-5 bg-[#121214] border border-zinc-800 rounded-xl p-4 flex flex-col justify-between min-h-[360px]" id="pim-wireframe-core-view">
                <div>
                  <div className="flex justify-between items-center pb-2.5 border-b border-zinc-800 mb-4">
                    <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-blue-400" />
                      Active: {activePimSidebar.charAt(0).toUpperCase() + activePimSidebar.slice(1)} Workspace
                    </span>
                    <span className="text-[10px] text-zinc-500">Interactive Wireframe</span>
                  </div>

                  {activePimSidebar === 'categories' && (
                    <div className="space-y-3" id="pim-categories-tree-simulator">
                      <p className="text-[11px] text-[#A1A1AA] leading-normal">
                        Click on nodes below to expand nested catalogs or select elements to inspect configurations.
                      </p>
                      
                      {/* Tree Layout Structure */}
                      <div className="space-y-2 bg-[#09090B] border border-zinc-800 p-3 rounded-lg font-mono text-xs">
                        
                        {/* Parent Node 1 */}
                        <div className="space-y-1">
                          <button
                            onClick={() => setExpandedNodes(prev => ({ ...prev, apparel: !prev.apparel }))}
                            className="flex items-center gap-1.5 text-white hover:text-blue-400 font-semibold transition-colors cursor-pointer"
                            id="tree-apparel-toggle"
                          >
                            <span>{expandedNodes.apparel ? '[-]' : '[+]'}</span>
                            <span>Apparel & Wearables</span>
                          </button>

                          {expandedNodes.apparel && (
                            <div className="pl-4 border-l border-zinc-800 space-y-1.5 mt-1">
                              
                              {/* Sub node 1 */}
                              <div className="flex items-center justify-between">
                                <button
                                  onClick={() => setSelectedPimItem('mens')}
                                  className={`hover:text-blue-400 transition-colors cursor-pointer ${selectedPimItem === 'mens' ? 'text-blue-400 font-bold' : 'text-zinc-300'}`}
                                  id="tree-mens-select"
                                >
                                  ├── [X] Men's Wear
                                </button>
                                <span className="text-[9px] text-zinc-500 bg-zinc-900 px-1 rounded">6 SKUs</span>
                              </div>

                              {/* Sub node 2 */}
                              <div className="space-y-1">
                                <button
                                  onClick={() => setExpandedNodes(prev => ({ ...prev, womens: !prev.womens }))}
                                  className="flex items-center gap-1 text-zinc-300 hover:text-blue-400 transition-colors cursor-pointer"
                                  id="tree-womens-toggle"
                                >
                                  <span>└── {expandedNodes.womens ? '[-]' : '[+]'}</span>
                                  <span>Women's Wear</span>
                                </button>

                                {expandedNodes.womens && (
                                  <div className="pl-6 border-l border-zinc-800 space-y-1 mt-1">
                                    <div className="flex items-center justify-between">
                                      <button
                                        onClick={() => setSelectedPimItem('tops')}
                                        className={`hover:text-blue-400 transition-colors cursor-pointer ${selectedPimItem === 'tops' ? 'text-blue-400 font-bold' : 'text-zinc-400'}`}
                                        id="tree-tops-select"
                                      >
                                        ├── [X] Tops & Blouses
                                      </button>
                                      <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1 rounded">Active</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <button
                                        onClick={() => setSelectedPimItem('denim')}
                                        className={`hover:text-blue-400 transition-colors cursor-pointer ${selectedPimItem === 'denim' ? 'text-blue-400 font-bold' : 'text-zinc-400'}`}
                                        id="tree-denim-select"
                                      >
                                        └── [X] Jeans & Denim
                                      </button>
                                      <span className="text-[9px] text-zinc-500 bg-zinc-900 px-1 rounded">8 SKUs</span>
                                    </div>
                                  </div>
                                )}
                              </div>

                            </div>
                          )}
                        </div>

                        {/* Parent Node 2 */}
                        <div className="text-zinc-500 mt-2">
                          <span>[+] Electronics & Accessories</span>
                        </div>

                      </div>
                    </div>
                  )}

                  {activePimSidebar === 'attributes' && (
                    <div className="space-y-4" id="pim-attribute-swatches-simulator">
                      <p className="text-[11px] text-[#A1A1AA]">
                        Configure visual attribute swatches for colors, fabrics, and customer options.
                      </p>

                      <div className="space-y-3">
                        <div className="bg-[#09090B] border border-zinc-800 p-3 rounded-lg space-y-2.5">
                          <span className="text-[10px] font-bold text-zinc-400 block tracking-wider uppercase">1. Color Swatch Picker</span>
                          <div className="flex gap-2.5">
                            {['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'].map(color => (
                              <button
                                key={color}
                                onClick={() => setSelectedSwatchColor(color)}
                                className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${selectedSwatchColor === color ? 'border-white scale-110' : 'border-transparent'}`}
                                style={{ backgroundColor: color }}
                                id={`swatch-color-${color.replace('#', '')}`}
                                title={color}
                              />
                            ))}
                          </div>
                          <div className="text-[10px] text-zinc-500 font-mono">
                            Selected Color Hex: <span className="text-white font-bold">{selectedSwatchColor}</span>
                          </div>
                        </div>

                        <div className="bg-[#09090B] border border-zinc-800 p-3 rounded-lg space-y-2">
                          <span className="text-[10px] font-bold text-zinc-400 block tracking-wider uppercase">2. Standard Text Swatch Badges</span>
                          <div className="flex gap-2">
                            {['S', 'M', 'L', 'XL', 'XXL'].map(size => (
                              <span
                                key={size}
                                className="px-2.5 py-1 bg-[#18181B] border border-zinc-700 text-zinc-300 rounded text-xs font-mono font-semibold"
                              >
                                {size}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Fallback descriptor for other screens */}
                  {activePimSidebar !== 'categories' && activePimSidebar !== 'attributes' && (
                    <div className="space-y-3 text-center py-8">
                      <Palette className="w-10 h-10 text-zinc-600 mx-auto" />
                      <h4 className="text-sm font-semibold text-white font-display">Custom PIM Configurator</h4>
                      <p className="text-xs text-[#A1A1AA] max-w-xs mx-auto">
                        This view models PIM elements like brands, custom collections, labels, and bulk import structures dynamically inside our layout.
                      </p>
                    </div>
                  )}

                </div>

                <div className="border-t border-zinc-800 pt-3.5 mt-4 text-[10px] text-[#A1A1AA] leading-relaxed flex justify-between items-center">
                  <span>Optimistic response lag: <strong className="text-emerald-400">&lt; 100ms</strong></span>
                  <span className="text-zinc-500">Touch target minimum: <strong>44px</strong></span>
                </div>
              </div>

              {/* Column 3: Metadata Inspector & Sync Panel (Span 4) */}
              <div className="lg:col-span-4 bg-[#121214] border border-zinc-800 rounded-xl p-4 space-y-4" id="pim-wireframe-inspector">
                <div className="flex items-center gap-2 pb-2 border-b border-zinc-800">
                  <span className="p-1 bg-[#2563EB]/10 text-blue-400 rounded">
                    <Settings className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-bold text-white tracking-wider uppercase">Metadata Inspector</span>
                </div>

                {activePimSidebar === 'categories' && (
                  <div className="space-y-3.5" id="inspector-categories-details">
                    <div className="bg-[#18181B] border border-zinc-800 p-3 rounded-lg space-y-1">
                      <span className="text-[10px] text-zinc-500 font-mono">SELECTED ITEM REFERENCE</span>
                      <span className="text-xs font-bold text-white block">
                        {selectedPimItem === 'tops' && 'Tops & Blouses'}
                        {selectedPimItem === 'mens' && "Men's Wear"}
                        {selectedPimItem === 'denim' && 'Jeans & Denim'}
                      </span>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="text-zinc-400 font-semibold block mb-1">Taxonomic Slug</label>
                        <input
                          type="text"
                          readOnly
                          value={`/catalog/apparel/${selectedPimItem}`}
                          className="w-full bg-[#09090B] border border-zinc-800 text-zinc-300 font-mono px-2.5 py-1.5 rounded focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="text-zinc-400 font-semibold block mb-1">Parent Relationship</label>
                        <div className="p-2 bg-[#09090B] border border-zinc-800 rounded text-zinc-400 text-[11px] font-mono">
                          {selectedPimItem === 'tops' ? "Apparel ➔ Women's Wear" : "Apparel"}
                        </div>
                      </div>

                      <div className="bg-[#09090B] border border-zinc-800 p-3 rounded-lg space-y-2">
                        <span className="text-[10px] font-bold text-[#3B82F6] tracking-wider uppercase block">Sync Channels</span>
                        <div className="space-y-1 text-[11px] text-zinc-400">
                          <div className="flex justify-between border-b border-zinc-900 pb-1">
                            <span>WooCommerce Status:</span>
                            <span className="text-emerald-400 font-bold font-mono">Synchronized</span>
                          </div>
                          <div className="flex justify-between">
                            <span>POS Integration:</span>
                            <span className="text-zinc-500 font-mono">Awaiting Setup</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activePimSidebar === 'attributes' && (
                  <div className="space-y-3.5" id="inspector-attributes-details">
                    <div className="bg-[#18181B] border border-zinc-800 p-3 rounded-lg space-y-1">
                      <span className="text-[10px] text-zinc-500 font-mono">ATTRIBUTE CONTEXT</span>
                      <span className="text-xs font-bold text-white block">Swatch Styling Engine</span>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="text-zinc-400 font-semibold block mb-1">Visual Swatch Color Code</label>
                        <input
                          type="text"
                          readOnly
                          value={selectedSwatchColor}
                          className="w-full bg-[#09090B] border border-zinc-800 text-zinc-300 font-mono px-2.5 py-1.5 rounded focus:outline-none"
                        />
                      </div>

                      <div className="bg-[#09090B] border border-zinc-800 p-3 rounded-lg space-y-2">
                        <span className="text-[10px] font-bold text-purple-400 tracking-wider uppercase block">A11y Contrast Guard</span>
                        <p className="text-[11px] text-zinc-400 leading-normal">
                          All swatches dynamically assert high-contrast borders (contrast ratio **&gt;= 4.5:1**) when positioned alongside bright canvases.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Generic fallback Inspector info */}
                {activePimSidebar !== 'categories' && activePimSidebar !== 'attributes' && (
                  <div className="p-4 bg-[#09090B] border border-zinc-800 rounded-lg text-center text-xs text-zinc-500 space-y-1">
                    <span>Select Categories or Attributes on left to load active configuration models.</span>
                  </div>
                )}

              </div>

            </div>

            {/* QA Testing Pipeline Card */}
            <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4" id="pim-qa-checklist">
              <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Robust Catalog UI UX QA & Validation Ledger
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-[11px] font-mono text-[#A1A1AA]">
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">Dynamic Asynchronous Load</span>
                  <span>Verifies nested categories fetch child elements on expand instead of pulling full datasets on load.</span>
                </div>
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">WCAG AA Focus States</span>
                  <span>Asserts high-contrast keyboard outlines (`outline-blue-500`) on all active input selections.</span>
                </div>
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">Immediate Undo Loops</span>
                  <span>Ensures drag-and-drop category moves render immediately with an option to restore configurations under 6 seconds.</span>
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      )}

      {activeTab === 'catalog_tech_spec' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
          id="catalog-tech-spec-container"
        >
          {/* Main Specification Panel */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-6" id="catalog-tech-spec-panel">
            <div className="flex justify-between items-start border-b border-[#27272A] pb-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-[#2563EB]" />
                  Modular Monolith PIM Architecture spec
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Exposes normalized, transaction-isolated public service contracts, recursive tree traversal, GIN trigram indexes, and channel mapper adapters.
                </p>
              </div>
              <button
                onClick={() => handleCopy('catalog_tech_clip', "Decoupled Taxonomy Principle: Products reference independent, reusable, and normalized catalog entities rather than owning category logic directly.")}
                className="bg-[#18181B] border border-[#27272A] text-zinc-300 hover:bg-zinc-800 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                id="catalog-copy-btn"
              >
                {copiedTextId === 'catalog_tech_clip' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Core Design Rule
              </button>
            </div>

            {/* Interactive Specs Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="catalog-tech-grid">
              
              {/* Interactive Cache Invalidation Simulator */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4" id="sim-cache-panel">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                  <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
                    <Database className="w-4 h-4 text-blue-400" />
                    Redis Cache Invalidation Ledger
                  </h4>
                  <span className="text-[10px] text-zinc-500 font-mono">Dynamic Mock</span>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Every catalog write (e.g., merge, split, brand schedule) triggers eviction pipelines on the Redis keyspace before database commits.
                </p>

                {/* State Indicators */}
                <div className="space-y-2 font-mono text-[10px]">
                  <div className="flex justify-between items-center bg-[#09090B] border border-zinc-800 p-2.5 rounded-lg">
                    <span className="text-zinc-400">company:12:catalog:category_tree</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      cacheState === 'warm' ? 'bg-emerald-500/10 text-emerald-400' :
                      cacheState === 'evicted' ? 'bg-red-500/20 text-red-400 animate-pulse' :
                      'bg-amber-500/10 text-amber-400'
                    }`}>
                      {cacheState.toUpperCase()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-[#09090B] border border-zinc-800 p-2.5 rounded-lg">
                    <span className="text-zinc-400">company:12:catalog:attributes</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      cacheState === 'warm' ? 'bg-emerald-500/10 text-emerald-400' :
                      cacheState === 'evicted' ? 'bg-red-500/20 text-red-400 animate-pulse' :
                      'bg-amber-500/10 text-amber-400'
                    }`}>
                      {cacheState.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={triggerCacheInvalidationSim}
                    className="flex-1 bg-[#2563EB] hover:bg-blue-700 text-white font-bold py-2 px-3 rounded-lg text-xs transition-colors cursor-pointer"
                    id="trigger-invalidation-btn"
                  >
                    Simulate Catalog Write Action (Evict Cache)
                  </button>
                </div>
              </div>

              {/* Interactive Cycle Prevention Playground */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4" id="sim-cycle-panel">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                  <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
                    <Network className="w-4 h-4 text-emerald-400" />
                    Recursive Cycle Prevention (DFS Tree Guard)
                  </h4>
                  <span className="text-[10px] text-zinc-500 font-mono">Algorithm Simulator</span>
                </div>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Before committing structural relocations, our engine runs a non-recursive depth-first traversal to block circular reference loops.
                </p>

                <div className="bg-[#09090B] border border-zinc-800 p-3 rounded-lg text-xs space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-zinc-500">Proposed Parent Setup:</span>
                    <span className="text-white">Apparel ➔ Tops & Blouses ➔ (Loop back to Apparel)</span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    <span className="text-zinc-500">DFS Status:</span>
                    {dfsCycleState === 'none' && <span className="text-zinc-400">Idle / Awaiting verification</span>}
                    {dfsCycleState === 'proposed' && <span className="text-amber-400 animate-pulse">Running Tracers (Cycle check active)...</span>}
                    {dfsCycleState === 'blocked' && <span className="text-red-400 font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Blocked: ERR_VAL_CIRCULAR_REF
                    </span>}
                  </div>
                </div>

                <button
                  onClick={triggerDfsCycleSim}
                  className="w-full bg-[#1e1b4b] hover:bg-[#312e81] text-indigo-200 border border-[#3730a3] font-semibold py-2 px-3 rounded-lg text-xs transition-colors cursor-pointer"
                  id="trigger-dfs-btn"
                >
                  Propose Loop Relocation (Test Cycle Guard)
                </button>
              </div>

              {/* Fuzzy Trigram Search Autocomplete Sandbox */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4" id="sim-search-panel">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                  <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
                    <Layers className="w-4 h-4 text-purple-400" />
                    Fuzzy Autocomplete Index & Trigram Sandbox
                  </h4>
                  <span className="text-[10px] text-zinc-500 font-mono">Interactive Vector</span>
                </div>
                <p className="text-xs text-[#A1A1AA]">
                  Type keys to simulate 3-character token splits matching our custom PostgreSQL GIN search index.
                </p>

                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Type search terms here (e.g. 'tops', 'denim')..."
                    value={simulatedSearchQuery}
                    onChange={(e) => setSimulatedSearchQuery(e.target.value)}
                    className="w-full bg-[#09090B] border border-zinc-800 text-zinc-300 font-mono px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                    id="search-sandbox-input"
                  />

                  <div className="bg-[#09090B] border border-zinc-800 p-3 rounded-lg space-y-2 font-mono text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Query Tokenized Trigram Splits:</span>
                      <span className="text-white">
                        {simulatedSearchQuery.length >= 3 ? (
                          JSON.stringify(
                            Array.from({ length: simulatedSearchQuery.length - 2 }).map((_, i) =>
                              simulatedSearchQuery.substring(i, i + 3).toLowerCase()
                            )
                          )
                        ) : (
                          'Awaiting minimum 3 characters...'
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-zinc-500">Database Search Mechanism:</span>
                      <span className="text-purple-400 font-bold">
                        {simulatedSearchQuery.length >= 3 ? 'GIN Trigram Match' : 'Await input'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cross-Channel Adapter Mapping Matrix */}
              <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4" id="sim-adapter-panel">
                <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" />
                  Channel Adaptor Translation Registry
                </h4>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  Decoupled internal catalog IDs translate dynamically via adapter schemas to comply with WooCommerce, Google GPC, and Facebook feeds.
                </p>

                <div className="space-y-2 font-mono text-[10px]">
                  <div className="p-2.5 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                    <span className="text-blue-400 font-bold block">Internal Category ID: 102 (Tops)</span>
                    <div className="flex justify-between text-zinc-500 text-[9px]">
                      <span>WooCommerce API Map:</span>
                      <span className="text-zinc-300">/products/categories/102</span>
                    </div>
                    <div className="flex justify-between text-zinc-500 text-[9px]">
                      <span>Google GPC Code:</span>
                      <span className="text-zinc-300">GPC ID: 166 (Apparel ➔ Outerwear)</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* QA Testing Pipeline Card */}
            <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4" id="catalog-tech-qa">
              <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Robust Catalog Transaction QA Automation Ledger
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-[11px] font-mono text-[#A1A1AA]">
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">Optimistic Versioning Locks</span>
                  <span>Asserts version column checking (`version = version + 1`) during nested category tree re-ordering to eliminate race conditions.</span>
                </div>
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">ACID Subtree Rollbacks</span>
                  <span>Guarantees failure in single child-remapping rolls back parent subtree relocations fully, leaving tree models unharmed.</span>
                </div>
                <div className="p-3 bg-[#09090B] border border-zinc-800 rounded-lg space-y-1">
                  <span className="font-bold text-white block">Transactional Bulk Splits</span>
                  <span>Verifies that split actions partition target items across new parent directories cleanly inside single isolated threads.</span>
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      )}

      {activeTab === 'pricing_engine' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 text-left"
          id="pricing-engine-container"
        >
          {/* Main Specification & Simulator Header */}
          <div className="bg-[#121214] border border-[#27272A] rounded-2xl p-6 text-left space-y-6" id="pricing-engine-panel">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-[#27272A] pb-4 gap-4">
              <div>
                <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-[#2563EB]" />
                  Enterprise Pricing Engine Spec & Interactive Sandbox
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  Evaluates priority-based promotional layers, exclusive campaigns, customer tier multipliers, and local VAT constraints.
                </p>
              </div>
              <button
                onClick={() => handleCopy('pricing_policy_clip', "Pricing Engine Principle: Products store only base prices. The dynamic Pricing Engine resolves final selling prices at checkout based on rules, schedules, and customer segments.")}
                className="bg-[#18181B] border border-[#27272A] text-zinc-300 hover:bg-zinc-800 px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer self-start md:self-auto"
                id="pricing-copy-btn"
              >
                {copiedTextId === 'pricing_policy_clip' ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                Copy Pricing Policy Rule
              </button>
            </div>

            {/* Interactive Simulator Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="pricing-sim-grid">
              
              {/* Left Column: Interactive Inputs (5 cols) */}
              <div className="lg:col-span-5 bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-5" id="pricing-sim-inputs">
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                  <h4 className="text-sm font-bold text-white font-display flex items-center gap-2">
                    <Settings className="w-4 h-4 text-blue-400" />
                    Interactive Price Factors
                  </h4>
                  <span className="text-[10px] text-zinc-500 font-mono">Live Rule Inputs</span>
                </div>

                {/* Base & Cost Price Inputs */}
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-zinc-300">Base Catalog Price (Retail)</span>
                      <span className="text-blue-400 font-mono">{pricingBasePrice} BDT</span>
                    </div>
                    <input
                      type="range"
                      min="500"
                      max="5000"
                      step="50"
                      value={pricingBasePrice}
                      onChange={(e) => setPricingBasePrice(Number(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-zinc-300">Default Cost Price (Supply)</span>
                      <span className="text-amber-400 font-mono">{pricingCostPrice} BDT</span>
                    </div>
                    <input
                      type="range"
                      min="300"
                      max="3000"
                      step="50"
                      value={pricingCostPrice}
                      onChange={(e) => setPricingCostPrice(Number(e.target.value))}
                      className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />
                  </div>
                </div>

                {/* Customer Group Tiers */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-zinc-300 block">Customer Account Group</span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(['retail', 'vip', 'wholesale', 'dealer'] as const).map((group) => {
                      const labels = {
                        retail: 'Retail (0%)',
                        vip: 'VIP (-15%)',
                        wholesale: 'Wholesale (-30%)',
                        dealer: 'Dealer (-40%)',
                      };
                      return (
                        <button
                          key={group}
                          onClick={() => setPricingCustomerGroup(group)}
                          className={`py-2 px-2.5 rounded-lg border text-left transition-colors font-semibold cursor-pointer ${
                            pricingCustomerGroup === group
                              ? 'bg-blue-600/10 border-blue-500 text-blue-400'
                              : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                          }`}
                        >
                          {labels[group]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Campaign Overlays */}
                <div className="space-y-3 bg-[#09090B] border border-zinc-800 p-3.5 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">Ramadan Midnight Sale</span>
                      <span className="text-[10px] text-zinc-500">Applies 25% catalog-wide discount</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={pricingCampaignActive}
                      onChange={(e) => setPricingCampaignActive(e.target.checked)}
                      className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>

                  {pricingCampaignActive && (
                    <div className="flex items-center justify-between pt-2.5 border-t border-zinc-800">
                      <div>
                        <span className="text-xs font-semibold text-amber-400 block">Exclusivity Lock</span>
                        <span className="text-[10px] text-zinc-500">Ignores Customer Group discounts</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={pricingCampaignExclusivity}
                        onChange={(e) => setPricingCampaignExclusivity(e.target.checked)}
                        className="w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-amber-600 focus:ring-amber-500 cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                {/* Coupon Sandbox */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-300 block">Apply Coupon Code</label>
                  <input
                    type="text"
                    placeholder="Enter EID20 (20% off) or FIXED100 (100 BDT flat)..."
                    value={pricingCouponCode}
                    onChange={(e) => setPricingCouponCode(e.target.value)}
                    className="w-full bg-[#09090B] border border-zinc-800 text-zinc-300 font-mono px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-blue-500 placeholder-zinc-600 uppercase"
                  />
                </div>

                {/* VAT Calculation Mode */}
                <div className="flex items-center justify-between bg-[#09090B] border border-zinc-800 p-3 rounded-lg">
                  <div>
                    <span className="text-xs font-semibold text-white block">Bangladesh standard VAT (15%)</span>
                    <span className="text-[10px] text-zinc-500">Switch inclusive or exclusive VAT tax mode</span>
                  </div>
                  <button
                    onClick={() => setPricingVatInclusive(!pricingVatInclusive)}
                    className={`text-xs px-3 py-1.5 rounded-md font-semibold border transition-all cursor-pointer ${
                      pricingVatInclusive
                        ? 'bg-zinc-800 border-zinc-700 text-zinc-300'
                        : 'bg-indigo-600/10 border-indigo-500 text-indigo-400'
                    }`}
                  >
                    {pricingVatInclusive ? 'VAT Inclusive' : 'VAT Exclusive'}
                  </button>
                </div>

              </div>

              {/* Right Column: Execution pipeline & Calculations (7 cols) */}
              <div className="lg:col-span-7 space-y-6" id="pricing-sim-results">
                
                {/* Dynamic Calculations Resolver Card */}
                {(() => {
                  let customerGroupDiscount = 0;
                  if (pricingCustomerGroup === 'vip') customerGroupDiscount = 0.15;
                  else if (pricingCustomerGroup === 'wholesale') customerGroupDiscount = 0.30;
                  else if (pricingCustomerGroup === 'dealer') customerGroupDiscount = 0.40;

                  const campaignDiscount = pricingCampaignActive ? 0.25 : 0;
                  let intermediatePrice = pricingBasePrice;
                  let strategyExplanation = "";

                  if (pricingCampaignActive && pricingCampaignExclusivity) {
                    intermediatePrice = pricingBasePrice * (1 - campaignDiscount);
                    strategyExplanation = "Campaign Exclusivity Overruled Customer Group Discount.";
                  } else {
                    intermediatePrice = pricingBasePrice * (1 - customerGroupDiscount) * (1 - campaignDiscount);
                    strategyExplanation = "Applied Compound Stacking (Customer Group * Campaign Discount).";
                  }

                  let couponDiscountAmount = 0;
                  let couponExplanation = "No valid coupon applied.";
                  const cleanCode = pricingCouponCode.trim().toUpperCase();
                  if (cleanCode === 'EID20') {
                    couponDiscountAmount = intermediatePrice * 0.20;
                    couponExplanation = "EID20 applied: -20% on intermediate price.";
                  } else if (cleanCode === 'FIXED100') {
                    couponDiscountAmount = 100;
                    couponExplanation = "FIXED100 applied: -100 BDT flat discount.";
                  } else if (cleanCode !== "") {
                    couponExplanation = `Invalid or expired coupon code: "${pricingCouponCode}"`;
                  }

                  let sellingPrice = intermediatePrice - couponDiscountAmount;
                  if (sellingPrice < 0) sellingPrice = 0;

                  const VAT_RATE = 0.15;
                  let baseVat = 0;
                  let finalWithVat = sellingPrice;
                  if (pricingVatInclusive) {
                    baseVat = sellingPrice * (VAT_RATE / (1 + VAT_RATE));
                  } else {
                    baseVat = sellingPrice * VAT_RATE;
                    finalWithVat = sellingPrice + baseVat;
                  }

                  const netPriceBeforeTax = pricingVatInclusive ? (sellingPrice - baseVat) : sellingPrice;
                  const marginAmount = netPriceBeforeTax - pricingCostPrice;
                  const marginPercentage = netPriceBeforeTax > 0 ? (marginAmount / netPriceBeforeTax) * 100 : -100;
                  const hasMarginAlert = marginPercentage < 15;
                  const isNegativeMargin = marginPercentage < 0;

                  return (
                    <div className="space-y-6">
                      
                      {/* Live Rule Resolution Pipeline ledger */}
                      <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                        <h4 className="text-sm font-bold text-white font-display border-b border-zinc-800 pb-2 flex items-center gap-2">
                          <Activity className="w-4 h-4 text-emerald-400" />
                          Engine Rule Resolution Pipeline
                        </h4>

                        <div className="space-y-3 font-mono text-[11px]">
                          {/* Step 1 */}
                          <div className="flex items-center justify-between p-2 bg-[#09090B] border border-zinc-800 rounded-lg">
                            <span className="text-zinc-500">1. Base Price Input</span>
                            <span className="text-white font-bold">{pricingBasePrice} BDT</span>
                          </div>

                          {/* Step 2 */}
                          <div className="flex items-center justify-between p-2 bg-[#09090B] border border-zinc-800 rounded-lg">
                            <span className="text-zinc-500">
                              2. Customer Group Layer ({pricingCustomerGroup.toUpperCase()})
                            </span>
                            <span className="text-zinc-300">
                              {customerGroupDiscount > 0 ? `-${(customerGroupDiscount * 100)}% (${(pricingBasePrice * customerGroupDiscount).toFixed(0)} BDT)` : '0% discount'}
                            </span>
                          </div>

                          {/* Step 3 */}
                          <div className="flex items-center justify-between p-2 bg-[#09090B] border border-zinc-800 rounded-lg">
                            <span className="text-zinc-500">3. Active Campaign Overlay</span>
                            <span className="text-zinc-300">
                              {pricingCampaignActive ? `-25% (${(pricingBasePrice * 0.25).toFixed(0)} BDT)` : 'None'}
                            </span>
                          </div>

                          {/* Step 4: Stacking strategy indicator */}
                          <div className="text-[10px] text-zinc-500 px-1 italic">
                            ➔ Strategy: {strategyExplanation} (Intermediate: {intermediatePrice.toFixed(2)} BDT)
                          </div>

                          {/* Step 5 */}
                          <div className="flex items-center justify-between p-2 bg-[#09090B] border border-[#27272A] rounded-lg">
                            <span className="text-zinc-500">4. Coupon Processing</span>
                            <span className={couponDiscountAmount > 0 ? "text-emerald-400 font-bold" : "text-zinc-400"}>
                              {couponDiscountAmount > 0 ? `-${couponDiscountAmount.toFixed(0)} BDT` : 'No deduction'}
                            </span>
                          </div>
                          <div className="text-[10px] text-zinc-500 px-1 italic">
                            ➔ Coupon Status: {couponExplanation}
                          </div>
                        </div>
                      </div>

                      {/* Revenue Ledger Card */}
                      <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-5 space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
                          <h4 className="text-sm font-bold text-white font-display">
                            Calculated Transaction Ledger
                          </h4>
                          <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-bold uppercase">
                            RESOLVED OK
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-[#09090B] p-3 border border-zinc-800 rounded-xl space-y-1">
                            <span className="text-[10px] text-zinc-500 font-mono block">FINAL SELLING PRICE</span>
                            <span className="text-2xl font-bold text-white font-display">
                              {finalWithVat.toFixed(2)} <span className="text-xs text-[#A1A1AA]">BDT</span>
                            </span>
                            <span className="text-[9px] text-zinc-400 block font-mono">
                              {pricingVatInclusive ? 'VAT Inclusive' : 'VAT Exclusive'}
                            </span>
                          </div>

                          <div className="bg-[#09090B] p-3 border border-zinc-800 rounded-xl space-y-1">
                            <span className="text-[10px] text-zinc-500 font-mono block">EVALUATED TAX (15% VAT)</span>
                            <span className="text-xl font-bold text-indigo-400 font-display">
                              {baseVat.toFixed(2)} <span className="text-xs text-[#A1A1AA]">BDT</span>
                            </span>
                            <span className="text-[9px] text-zinc-400 block font-mono">
                              Subtotal: {netPriceBeforeTax.toFixed(2)} BDT
                            </span>
                          </div>
                        </div>

                        {/* Cost & Profit Margin Analysis */}
                        <div className="bg-[#09090B] border border-zinc-800 p-4 rounded-xl space-y-3 font-mono">
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-500">Gross Sale revenue (Pre-tax subtotal):</span>
                            <span className="text-white font-bold">{netPriceBeforeTax.toFixed(2)} BDT</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-zinc-500">Product Supply Cost (COGS):</span>
                            <span className="text-amber-400 font-bold">{pricingCostPrice.toFixed(2)} BDT</span>
                          </div>

                          <div className="flex justify-between text-xs pt-2 border-t border-zinc-800">
                            <span className="text-zinc-400 font-bold">Evaluated Merchant Profit Margin:</span>
                            <span className={`font-bold ${isNegativeMargin ? 'text-red-400' : hasMarginAlert ? 'text-amber-400' : 'text-emerald-400'}`}>
                              {marginAmount.toFixed(2)} BDT ({marginPercentage.toFixed(1)}%)
                            </span>
                          </div>

                          {/* Rule compliance indicator badge */}
                          <div className="pt-1">
                            {isNegativeMargin ? (
                              <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-2.5 rounded-lg text-[10px] flex items-center gap-2">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <strong>ERR_PRICING_NEGATIVE:</strong> Selling price violates floor bounds. Checkout blocked!
                              </div>
                            ) : hasMarginAlert ? (
                              <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 p-2.5 rounded-lg text-[10px] flex items-center gap-2">
                                <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                                <strong>WARNING_LOW_MARGIN:</strong> Under 15% minimum platform profit threshold. Triggering audit alert log...
                              </div>
                            ) : (
                              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-2.5 rounded-lg text-[10px] flex items-center gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <strong>COMPLIANCE_OK:</strong> Price margin conforms to standard enterprise profit strategies.
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Real-time Event payload snippet */}
                        <div className="space-y-1.5">
                          <span className="text-[10px] text-zinc-500 font-mono block">PUBLISHED EVENT PACKET PAYLOAD</span>
                          <pre className="bg-[#09090B] border border-zinc-800 p-3 rounded-lg text-[9px] text-[#A1A1AA] font-mono leading-relaxed overflow-x-auto text-left">
                            {JSON.stringify(
                              {
                                event: "PRICING_RULE_EXECUTED",
                                timestamp: "2026-07-18T03:47:00Z",
                                companyId: 24,
                                ruleStack: {
                                  baseCatalogPrice: pricingBasePrice,
                                  customerGroup: pricingCustomerGroup,
                                  customerGroupDiscount: customerGroupDiscount * 100 + "%",
                                  campaignActive: pricingCampaignActive,
                                  campaignExclusivity: pricingCampaignExclusivity,
                                  couponApplied: cleanCode || null,
                                  couponDeduction: couponDiscountAmount,
                                },
                                financialOutcome: {
                                  sellingPriceNet: parseFloat(netPriceBeforeTax.toFixed(2)),
                                  taxVatAmount: parseFloat(baseVat.toFixed(2)),
                                  finalCheckoutPrice: parseFloat(finalWithVat.toFixed(2)),
                                  grossProfitMargin: parseFloat(marginPercentage.toFixed(2)) + "%",
                                  complianceStatus: isNegativeMargin ? "BLOCKED" : hasMarginAlert ? "LOW_MARGIN_ALERT" : "APPROVED"
                                }
                              },
                              null,
                              2
                            )}
                          </pre>
                        </div>

                      </div>

                    </div>
                  );
                })()}

              </div>

            </div>

          </div>
        </motion.div>
      )}

    </div>
  );
};

