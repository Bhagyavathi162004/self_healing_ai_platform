import React, { useEffect, useState } from 'react';
import { getStatus } from '../services/api';
import { Cpu, HardDrive, AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getStatus();
        setData(res);
        setLoading(false);
      } catch (err) {
        setError("Failed to connect to backend telemetry service.");
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#090D16]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400 text-sm font-semibold tracking-wide">Syncing Telemetry Engine...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-8 bg-[#090D16] flex items-center justify-center">
        <div className="glass-panel p-8 rounded-2xl max-w-md w-full border-rose-500/20 text-center">
          <ShieldAlert className="mx-auto text-rose-500 mb-4" size={48} />
          <h2 className="text-lg font-bold text-white mb-2">Backend Connection Failed</h2>
          <p className="text-gray-400 text-sm mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const { status, containers, alerts, metrics_summary } = data;
  const activeAlerts = alerts.filter(a => a.status === 'firing');

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-[#090D16]">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Infrastructure Overview</h1>
          <p className="text-sm text-gray-400">Real-time status of compute clusters, services and alerts</p>
        </div>
        
        <div className="flex items-center gap-3 bg-[#111827] border border-[#1E293B] px-4 py-2.5 rounded-xl">
          <span className="relative flex h-3 w-3">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              status === 'operational' ? 'bg-emerald-400' : status === 'degraded' ? 'bg-amber-400' : 'bg-rose-400'
            }`}></span>
            <span className={`relative inline-flex rounded-full h-3 w-3 ${
              status === 'operational' ? 'bg-emerald-500' : status === 'degraded' ? 'bg-amber-500' : 'bg-rose-500'
            }`}></span>
          </span>
          <span className="text-sm font-semibold capitalize text-gray-200">
            System Status: {status}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-panel p-6 rounded-2xl glow-hover relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">CPU Cluster Load</p>
              <h3 className="text-3xl font-extrabold text-white">{metrics_summary.cpu_usage}%</h3>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Cpu size={20} />
            </div>
          </div>
          <div className="w-full bg-[#1F2937] rounded-full h-1.5 mt-6">
            <div 
              className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" 
              style={{ width: `${metrics_summary.cpu_usage}%` }}
            ></div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="glass-panel p-6 rounded-2xl glow-hover relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">RAM Capacity</p>
              <h3 className="text-3xl font-extrabold text-white">{metrics_summary.memory_usage}%</h3>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
              <HardDrive size={20} />
            </div>
          </div>
          <div className="w-full bg-[#1F2937] rounded-full h-1.5 mt-6">
            <div 
              className="bg-blue-500 h-1.5 rounded-full transition-all duration-500" 
              style={{ width: `${metrics_summary.memory_usage}%` }}
            ></div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="glass-panel p-6 rounded-2xl glow-hover relative overflow-hidden"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Disk Storage</p>
              <h3 className="text-3xl font-extrabold text-white">{metrics_summary.disk_usage}%</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <HardDrive size={20} />
            </div>
          </div>
          <div className="w-full bg-[#1F2937] rounded-full h-1.5 mt-6">
            <div 
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" 
              style={{ width: `${metrics_summary.disk_usage}%` }}
            ></div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-white">Kubernetes / Docker Containers</h2>
            <span className="text-xs text-indigo-400 font-semibold">{containers.length} active instances</span>
          </div>
          <div className="glass-panel rounded-2xl overflow-hidden divide-y divide-[#1E293B]">
            {containers.map((container) => (
              <div key={container.name} className="p-4 flex items-center justify-between hover:bg-[#161D30]/20 transition">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    container.status === 'running' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                  }`}></div>
                  <div>
                    <h4 className="font-semibold text-sm text-gray-200">{container.name}</h4>
                    <p className="text-[10px] text-gray-500">Uptime: {container.uptime}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-gray-300">CPU</p>
                    <p className="text-[11px] text-gray-500">{container.cpu_usage}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-gray-300">Memory</p>
                    <p className="text-[11px] text-gray-500">{container.memory_usage} MB</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    container.status === 'running' 
                      ? 'bg-emerald-500/10 text-emerald-400' 
                      : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {container.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold text-white mb-4">Active System Alerts</h2>
          <div className="space-y-4">
            {activeAlerts.length === 0 ? (
              <div className="glass-panel p-6 rounded-2xl text-center">
                <CheckCircle2 size={36} className="mx-auto text-emerald-500 mb-2" />
                <p className="text-sm font-semibold text-gray-200">System Healthy</p>
                <p className="text-xs text-gray-400">No firing alert rules registered.</p>
              </div>
            ) : (
              activeAlerts.map(alert => (
                <div 
                  key={alert.id}
                  className={`glass-panel p-5 rounded-2xl border-l-4 ${
                    alert.severity === 'CRITICAL' ? 'border-l-rose-500' : 'border-l-amber-500'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={alert.severity === 'CRITICAL' ? 'text-rose-500' : 'text-amber-500'} size={16} />
                      <h4 className="font-bold text-sm text-white">{alert.title}</h4>
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      alert.severity === 'CRITICAL' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">{alert.description}</p>
                  <div className="flex justify-between items-center text-[10px] text-gray-500 font-semibold">
                    <span>Source: {alert.service}</span>
                    <span>{new Date(alert.time_triggered).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
