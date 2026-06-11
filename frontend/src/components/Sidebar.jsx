import React from 'react';
import { LayoutDashboard, Activity, Terminal, AlertTriangle, ShieldCheck, BrainCircuit, GitBranch, HeartPulse, Brain } from 'lucide-react';
import { motion } from 'framer-motion';

const menuItems = [
  { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
  { id: 'metrics', name: 'Metrics Explorer', icon: Activity },
  { id: 'anomalies', name: 'AI Anomalies', icon: BrainCircuit },
  { id: 'changeintel', name: 'Change Intelligence', icon: GitBranch },
  { id: 'healing', name: 'Self-Healing', icon: HeartPulse },
  { id: 'assistant', name: 'AI Ops Assistant', icon: Brain },
  { id: 'logs', name: 'Log Streams', icon: Terminal },
  { id: 'alerts', name: 'Alert Rules', icon: AlertTriangle },
];

export default function Sidebar({ currentPage, setCurrentPage }) {
  return (
    <div className="w-64 bg-[#0B0F19] border-r border-[#1E293B] flex flex-col h-full z-10">
      <div className="p-6 border-b border-[#1E293B] flex items-center gap-3">
        <div className="p-2 bg-indigo-600 rounded-lg text-white shadow-lg shadow-indigo-600/30">
          <ShieldCheck size={22} />
        </div>
        <div>
          <h1 className="font-bold text-base text-white tracking-wide leading-tight">ChangeIntel</h1>
          <span className="text-[9px] uppercase tracking-widest text-indigo-400 font-bold">Observability Stack</span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                isActive
                  ? 'text-white'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-[#161D30]/50'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-nav"
                  className="absolute inset-0 bg-indigo-600/10 border-l-2 border-indigo-500 rounded-xl"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <Icon size={18} className={isActive ? 'text-indigo-400 z-10' : 'text-gray-400'} />
              <span className="z-10">{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#1E293B] bg-[#070A11]">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <div>
            <p className="text-xs font-semibold text-gray-300">Cluster Status</p>
            <p className="text-[10px] text-gray-500">Local minikube: Running</p>
          </div>
        </div>
      </div>
    </div>
  );
}
