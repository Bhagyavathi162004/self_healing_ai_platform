import React, { useEffect, useState } from 'react';
import { getRecoveryHistory, triggerHealAction } from '../services/api';
import { HeartPulse, ShieldAlert, RefreshCw, Play } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HealingDashboard() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [service, setService] = useState("auth-service");
  const [triggerEvent, setTriggerEvent] = useState("High CPU load > 85%");
  const [action, setAction] = useState("Restarted container pod");
  const [submitting, setSubmitting] = useState(false);

  const fetchHistory = async () => {
    try {
      const res = await getRecoveryHistory();
      setHistory(res.history);
      setLoading(false);
    } catch (err) {
      setError("Failed to connect to self-healing metrics server.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleManualHeal = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await triggerHealAction(service, triggerEvent, action);
      fetchHistory();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#090D16]">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 p-8 bg-[#090D16] flex items-center justify-center">
        <div className="glass-panel p-8 rounded-2xl max-w-md w-full border-rose-500/20 text-center">
          <ShieldAlert className="mx-auto text-rose-500 mb-4" size={48} />
          <h2 className="text-lg font-bold text-white mb-2">Remediation Controller Offline</h2>
          <p className="text-gray-400 text-sm mb-6">{error}</p>
        </div>
      </div>
    );
  }

  const totalHeals = history.length;
  const successCount = history.filter(h => h.status === 'success').length;
  const successRate = totalHeals > 0 ? Math.round((successCount / totalHeals) * 100) : 100;

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-[#090D16]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <HeartPulse className="text-indigo-400 animate-pulse" size={24} /> Autonomous Self-Healing
          </h1>
          <p className="text-sm text-gray-400">Kubernetes event mitigation logs, container recycling controls, and SRE policy controllers</p>
        </div>
        <button 
          onClick={fetchHistory}
          className="p-2.5 bg-[#111827] border border-[#1E293B] hover:bg-[#161D30] rounded-xl text-gray-400 hover:text-gray-200 transition"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-panel p-5 rounded-2xl">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Total Auto-Mitigations</p>
          <h3 className="text-3xl font-extrabold text-white">{totalHeals}</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Recovery Success Rate</p>
          <h3 className="text-3xl font-extrabold text-emerald-400">{successRate}%</h3>
        </div>
        <div className="glass-panel p-5 rounded-2xl">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Mean Time to Recover (MTTR)</p>
          <h3 className="text-3xl font-extrabold text-indigo-400">42 seconds</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-base font-bold text-white">Recovery Event Timeline</h2>
          <div className="space-y-4">
            {history.map((event) => (
              <div 
                key={event.id}
                className="glass-panel p-5 rounded-2xl border-l-4 border-l-indigo-500 flex flex-col gap-3 hover:bg-[#161D30]/20 transition"
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-[10px] text-gray-500 font-semibold">{new Date(event.timestamp).toLocaleString()}</span>
                    <h4 className="font-bold text-sm text-white mt-1">Service: {event.service}</h4>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    event.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                  }`}>
                    {event.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <span className="text-gray-500 font-semibold block">Incident Trigger</span>
                    <span className="text-gray-300">{event.trigger}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 font-semibold block">Remediation Action</span>
                    <span className="text-gray-300">{event.action}</span>
                  </div>
                </div>

                {event.explanation && (
                  <div className="mt-2 p-3.5 bg-[#090D16] border border-[#1E293B] rounded-xl text-[11px] text-gray-400 leading-relaxed font-sans">
                    <span className="text-xs font-bold text-indigo-400 block mb-1">🤖 AI Diagnostics Explainer</span>
                    {event.explanation.replace(/###.*?\n/g, "")}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-base font-bold text-white mb-4">Manual Healing override</h2>
          <div className="glass-panel p-6 rounded-2xl">
            <form onSubmit={handleManualHeal} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1.5 block">Service Target</label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="auth-service">auth-service</option>
                  <option value="payment-service">payment-service</option>
                  <option value="order-service">order-service</option>
                  <option value="inventory-service">inventory-service</option>
                  <option value="database-primary">database-primary</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1.5 block">Trigger Alert Cause</label>
                <input
                  type="text"
                  value={triggerEvent}
                  onChange={(e) => setTriggerEvent(e.target.value)}
                  required
                  placeholder="e.g. High CPU load > 85%"
                  className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1.5 block">Remediation Policy</label>
                <select
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Restarted container pod">Restart Container Pod</option>
                  <option value="Scaled replica count to 3">Scale Replicas to 3 (Scaling load)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl py-3 text-xs font-bold tracking-wider uppercase transition flex items-center justify-center gap-2"
              >
                <Play size={12} /> {submitting ? 'Healing...' : 'Execute Recovery Policy'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
