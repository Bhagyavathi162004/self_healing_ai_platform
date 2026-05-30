import React, { useEffect, useState } from 'react';
import { getStatus } from '../services/api';
import { AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';

const alertRules = [
  { id: 'rule-1', name: 'High CPU Utilization', metric: 'cpu_usage', threshold: '> 85%', severity: 'WARNING' },
  { id: 'rule-2', name: 'Container Down/OOM', metric: 'container_status', threshold: '== degraded', severity: 'CRITICAL' },
  { id: 'rule-3', name: 'Memory Exhaustion Risk', metric: 'memory_usage', threshold: '> 90%', severity: 'CRITICAL' },
  { id: 'rule-4', name: 'Storage Partition Filled', metric: 'disk_usage', threshold: '> 85%', severity: 'WARNING' },
];

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAlerts = async () => {
    try {
      const res = await getStatus();
      setAlerts(res.alerts);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch current alerts state.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#090D16]">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-[#090D16]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <AlertTriangle className="text-indigo-400" size={24} /> Alert Center
          </h1>
          <p className="text-sm text-gray-400">Triggered and configured infrastructure warning metrics</p>
        </div>
        <button 
          onClick={fetchAlerts}
          className="p-2.5 bg-[#111827] border border-[#1E293B] hover:bg-[#161D30] rounded-xl text-gray-400 hover:text-gray-200 transition"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-base font-bold text-white mb-4">Firing Incidents</h2>
            <div className="space-y-4">
              {alerts.filter(a => a.status === 'firing').length === 0 ? (
                <div className="glass-panel p-8 rounded-2xl text-center">
                  <CheckCircle2 className="mx-auto text-emerald-500 mb-3" size={40} />
                  <p className="text-sm font-semibold text-gray-200">All Systems Nominal</p>
                  <p className="text-xs text-gray-500">No active incidents detected in the cluster.</p>
                </div>
              ) : (
                alerts.filter(a => a.status === 'firing').map((alert) => (
                  <div key={alert.id} className="glass-panel p-5 rounded-2xl border-l-4 border-rose-500">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h4 className="font-bold text-sm text-white">{alert.title}</h4>
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400">
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mb-4">{alert.description}</p>
                    <div className="flex justify-between items-center text-[10px] text-gray-500 font-semibold">
                      <span>Source: {alert.service}</span>
                      <span>Triggered: {new Date(alert.time_triggered).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h2 className="text-base font-bold text-white mb-4">Incident Log (Resolved)</h2>
            <div className="space-y-4">
              {alerts.filter(a => a.status === 'resolved').length === 0 ? (
                <p className="text-xs text-gray-500">No resolved logs present.</p>
              ) : (
                alerts.filter(a => a.status === 'resolved').map((alert) => (
                  <div key={alert.id} className="glass-panel p-5 rounded-2xl opacity-60 border-l-4 border-emerald-500">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h4 className="font-bold text-sm text-white">{alert.title}</h4>
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                        RESOLVED
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mb-4">{alert.description}</p>
                    <div className="flex justify-between items-center text-[10px] text-gray-500 font-semibold">
                      <span>Source: {alert.service}</span>
                      <span>Resolved: {new Date(alert.time_resolved).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-base font-bold text-white mb-4">Prometheus Rules Config</h2>
          <div className="glass-panel rounded-2xl divide-y divide-[#1E293B] overflow-hidden">
            {alertRules.map((rule) => (
              <div key={rule.id} className="p-4 flex flex-col gap-2 hover:bg-[#161D30]/20 transition">
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold text-xs text-gray-200">{rule.name}</h4>
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                    rule.severity === 'CRITICAL' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {rule.severity}
                  </span>
                </div>
                <div className="flex justify-between text-[10px] text-gray-500 font-semibold">
                  <span>Metric: {rule.metric}</span>
                  <span>Threshold: {rule.threshold}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
