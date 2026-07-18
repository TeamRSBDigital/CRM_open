/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Truck,
  DollarSign,
  Clock,
  ThumbsUp,
  Percent,
  Map,
  ShieldCheck,
  RefreshCw,
  Search,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Server
} from 'lucide-react';
import { Card, Badge, Button, Tooltip, Input } from './ui/CustomUI';
import { initialCouriers, districtReturnRates } from '../data/mockData';
import { CourierPerformance } from '../types';

interface CourierReturnsViewProps {
  onShowToast: (title: string, desc: string, type: 'info' | 'success' | 'warning' | 'danger') => void;
}

export const CourierReturnsView: React.FC<CourierReturnsViewProps> = ({
  onShowToast
}) => {
  const [couriers, setCouriers] = useState<CourierPerformance[]>(initialCouriers);
  const [filterQuery, setFilterQuery] = useState('');
  
  // Connection state simulator
  const [steafastConnected, setSteadfastConnected] = useState(true);
  const [pathaoConnected, setPathaoConnected] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');

  const filteredDistricts = districtReturnRates.filter(d =>
    d.district.toLowerCase().includes(filterQuery.toLowerCase()) ||
    d.division.toLowerCase().includes(filterQuery.toLowerCase())
  );

  // Trigger simulated API pulls
  const handlePullWebhooks = (carrierName: string) => {
    onShowToast(`Contacting ${carrierName}`, `Pulling latest webhook pings from secure BDT endpoint...`, "info");
    setTimeout(() => {
      onShowToast(`Webhooks Pulled`, `${carrierName} reported 0 new returns; 4 collections synced.`, "success");
    }, 1500);
  };

  const handleTestConnection = (carrierName: string) => {
    onShowToast(`Authenticating ${carrierName}`, `Running OAuth payload verification...`, "info");
    setTimeout(() => {
      if (carrierName === 'Pathao') setPathaoConnected(true);
      onShowToast(`API Online`, `${carrierName} Sandbox handshake verified successfully.`, "success");
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Courier & COD Returns Hub</h2>
          <p className="text-xs text-[#A1A1AA]">Monitor Cash-on-Delivery reconciliation, carrier performance ratios, and high-risk dispatch zones.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handlePullWebhooks('Steadfast')}
            className="cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            <span>Sync All Webhooks</span>
          </Button>
        </div>
      </div>

      {/* Comparative Scorecards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {couriers.map((c) => {
          const colors = {
            Pathao: "border-l-4 border-l-[#2563EB]",
            Steadfast: "border-l-4 border-l-[#16A34A]",
            RedX: "border-l-4 border-l-[#F59E0B]",
            Paperfly: "border-l-4 border-l-[#DC2626]",
            eCourier: "border-l-4 border-l-purple-500"
          };

          return (
            <Card key={c.name} hoverEffect className={`text-left relative overflow-hidden flex flex-col justify-between ${colors[c.name]}`}>
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-white text-base flex items-center gap-2">
                    <Truck className="w-4.5 h-4.5 text-[#2563EB]" />
                    {c.name} Courier
                  </h3>
                  <Badge variant={c.deliverySuccessRate > 90 ? 'success' : c.deliverySuccessRate > 84 ? 'warning' : 'danger'}>
                    {c.deliverySuccessRate}% Success
                  </Badge>
                </div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mt-1">COD Gateway</span>

                {/* Performance stats inside courier */}
                <div className="grid grid-cols-2 gap-x-2 gap-y-4 mt-5 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wide flex items-center gap-1">
                      <Clock className="w-3 h-3 text-zinc-400" /> Avg Transit
                    </span>
                    <span className="font-bold text-white text-sm">{c.avgDeliveryTimeDays} Days</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wide flex items-center gap-1">
                      <DollarSign className="w-3 h-3 text-[#16A34A]" /> COD Pending
                    </span>
                    <span className="font-bold text-white text-sm">৳{c.codPendingAmount.toLocaleString()}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wide flex items-center gap-1">
                      <Percent className="w-3 h-3 text-blue-400" /> Cod Fee
                    </span>
                    <span className="font-bold text-white text-sm">{c.handlingFeePercentage}% BDT</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#A1A1AA] font-bold uppercase tracking-wide flex items-center gap-1">
                      <ThumbsUp className="w-3 h-3 text-yellow-500" /> Carrier Rating
                    </span>
                    <span className="font-bold text-yellow-400 text-sm font-mono">★ {c.rating} / 5.0</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-between border-t border-[#27272A] pt-3.5 mt-5">
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
                  Total Dispatched: <strong>{c.totalOrders}</strong>
                </span>
                <button
                  onClick={() => handlePullWebhooks(c.name)}
                  className="text-xs font-bold text-[#2563EB] hover:text-blue-400 flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <span>Force Sync</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Split: Geographic Risk Heatmap & API Credentials Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* District Return Heatmap */}
        <Card className="flex flex-col justify-between">
          <div className="text-left mb-4">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="font-semibold text-white text-sm flex items-center gap-2">
                  <Map className="w-4.5 h-4.5 text-[#2563EB]" />
                  Geographic Return Coefficients
                </h4>
                <p className="text-xs text-[#A1A1AA]">SaaS return thresholds inside divisions of Bangladesh.</p>
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filter zone..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="bg-[#09090B] border border-[#27272A] rounded-lg px-2.5 py-1 text-xs text-white placeholder-zinc-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#27272A] overflow-y-auto max-h-[280px] pr-1.5 space-y-1">
            {filteredDistricts.map((d) => (
              <div key={d.district} className="py-2 flex items-center justify-between text-left">
                <div>
                  <h5 className="text-xs font-semibold text-white">{d.district}</h5>
                  <span className="text-[10px] text-zinc-500 font-medium">{d.division} Division • {d.totalOrders} orders</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-white font-mono">{d.returnRate}% Returned</span>
                  <Badge
                    variant={
                      d.riskLevel === 'Low' ? 'success' :
                      d.riskLevel === 'Medium' ? 'warning' : 'danger'
                    }
                  >
                    {d.riskLevel} Risk
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Carrier API Credentials Panel */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="text-left mb-4">
              <h4 className="font-semibold text-white text-sm flex items-center gap-2">
                <Server className="w-4.5 h-4.5 text-[#2563EB]" />
                Carrier Gateway Simulator
              </h4>
              <p className="text-xs text-[#A1A1AA]">Configure and handshake with API endpoints to receive shipping webhooks.</p>
            </div>

            {/* Simulated settings inputs */}
            <div className="space-y-4 text-left">
              {/* Steadfast Status */}
              <div className="flex items-center justify-between p-3 bg-zinc-900/40 border border-[#27272A] rounded-lg">
                <div className="flex items-center gap-2.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${steafastConnected ? 'bg-[#16A34A] animate-pulse' : 'bg-zinc-600'}`} />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Steadfast API Gateway</h5>
                    <span className="text-[10px] text-zinc-500">Connected Sandbox • Webhooks Active</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={() => {
                  setSteadfastConnected(!steafastConnected);
                  onShowToast("Steadfast API Toggle", steafastConnected ? "Deactivated connection." : "Handshake active.", "info");
                }} className="cursor-pointer">
                  {steafastConnected ? 'Disconnect' : 'Connect'}
                </Button>
              </div>

              {/* Pathao Status */}
              <div className="flex items-center justify-between p-3 bg-zinc-900/40 border border-[#27272A] rounded-lg">
                <div className="flex items-center gap-2.5">
                  <div className={`w-2.5 h-2.5 rounded-full ${pathaoConnected ? 'bg-[#16A34A] animate-pulse' : 'bg-zinc-600'}`} />
                  <div>
                    <h5 className="text-xs font-semibold text-white">Pathao API Delivery Core</h5>
                    <span className="text-[10px] text-zinc-500">{pathaoConnected ? 'OAuth Token Saved' : 'Key Authentication Pending'}</span>
                  </div>
                </div>
                <Button
                  variant={pathaoConnected ? 'outline' : 'primary'}
                  size="sm"
                  onClick={() => handleTestConnection('Pathao')}
                  className="cursor-pointer"
                >
                  {pathaoConnected ? 'Re-Test' : 'Test Hands'}
                </Button>
              </div>

              {/* Mock Key Field */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#A1A1AA] uppercase tracking-wider block">Merchant Secret Key</label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder="••••••••••••••••••••••••"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    className="flex-1 bg-[#09090B] border border-[#27272A] rounded-lg px-3 py-1.5 text-xs text-white"
                  />
                  <Button variant="secondary" size="sm" onClick={() => {
                    onShowToast("API Credentials Saved", "Merchant secret key stored locally.", "success");
                    setApiKeyInput('');
                  }} className="cursor-pointer">
                    Save Key
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 p-3.5 bg-blue-500/5 border border-blue-500/10 rounded-xl text-xs text-left leading-relaxed text-[#A1A1AA] flex gap-2">
            <Sparkles className="w-5 h-5 text-[#2563EB] shrink-0" />
            <span>
              <strong>Pro-tip:</strong> When dispatching, AeroShield recommends <strong>Steadfast Courier</strong> for Rajshahi/Khulna regions due to their 93.2% success delivery coefficient.
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
};
