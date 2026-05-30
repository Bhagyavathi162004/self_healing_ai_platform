import React, { useEffect, useState } from 'react';
import { getDeploymentImpact } from '../services/api';
import { GitBranch, ShieldAlert, GitCommit, Play, AlertTriangle } from 'lucide-react';
import axios from 'axios';

export default function DeploymentImpact() {
  const [correlations, setCorrelations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [repo, setRepo] = useState("auth-service");
  const [commit, setCommit] = useState("df892c1");
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const res = await getDeploymentImpact();
      setCorrelations(res.correlations);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch change intelligence deployment impact statistics.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateDeployment = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      await axios.post(`${API_BASE_URL}/api/v1/ml/deploy`, { repo, commit });
      setCommit(Math.random().toString(36).substring(3, 10));
      fetchData();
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
          <h2 className="text-lg font-bold text-white mb-2">Change Intelligence Offline</h2>
          <p className="text-gray-400 text-sm mb-6">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-[#090D16]">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <GitBranch className="text-indigo-400" size={24} /> Deployment Impact (Change Intelligence)
        </h1>
        <p className="text-sm text-gray-400">Correlating GitHub deployment release checkpoints with post-release metric drift and container anomalies</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-base font-bold text-white">Release Impact Timeline</h2>
          <div className="space-y-4">
            {correlations.map(({ deployment, anomalies_count, severity_index }) => {
              const score = deployment.impact_score;
              let scoreColor = "text-emerald-400";
              let borderColor = "border-l-emerald-500";
              let riskLabel = "Low Risk";
              if (score > 60) {
                scoreColor = "text-rose-500";
                borderColor = "border-l-rose-500";
                riskLabel = "CRITICAL METRIC SHIFT";
              } else if (score > 30) {
                scoreColor = "text-amber-500";
                borderColor = "border-l-amber-500";
                riskLabel = "Moderate Shift";
              }
              
              return (
                <div 
                  key={deployment.id}
                  className={`glass-panel p-5 rounded-2xl border-l-4 ${borderColor} flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-[#161D30]/20 transition`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                        <GitCommit size={16} />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-white">{deployment.repo}</h4>
                        <p className="text-[11px] font-mono text-gray-400">commit: {deployment.commit}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500">
                      Released: {new Date(deployment.timestamp).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-left md:text-right">
                      <p className="text-[10px] text-gray-500 uppercase font-semibold">Anomalies (30m)</p>
                      <p className="text-sm font-bold text-gray-200">{anomalies_count} failures</p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-[10px] text-gray-500 uppercase font-semibold">CPU Shift</p>
                      <p className={`text-sm font-bold ${deployment.metric_shift_cpu > 15 ? 'text-rose-400' : 'text-gray-200'}`}>
                        {deployment.metric_shift_cpu > 0 ? `+${deployment.metric_shift_cpu}%` : `${deployment.metric_shift_cpu}%`}
                      </p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-[10px] text-gray-500 uppercase font-semibold">Impact Index</p>
                      <div className="flex items-baseline gap-1 md:justify-end">
                        <span className={`text-base font-extrabold ${scoreColor}`}>{score}</span>
                        <span className="text-[9px] text-gray-400">/100</span>
                      </div>
                      <span className="text-[9px] font-bold text-gray-500 block uppercase">{riskLabel}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-base font-bold text-white">Simulate GitHub Release</h2>
          <div className="glass-panel p-6 rounded-2xl">
            <form onSubmit={handleSimulateDeployment} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 font-semibold mb-1.5 block">Repository Name</label>
                <select
                  value={repo}
                  onChange={(e) => setRepo(e.target.value)}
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
                <label className="text-xs text-gray-400 font-semibold mb-1.5 block">Commit Hash (SHA)</label>
                <input
                  type="text"
                  value={commit}
                  onChange={(e) => setCommit(e.target.value)}
                  required
                  placeholder="e.g. fd892c1"
                  className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl py-3 text-xs font-bold tracking-wider uppercase transition flex items-center justify-center gap-2"
              >
                <Play size={12} /> {submitting ? 'Registering...' : 'Trigger Git Release'}
              </button>
            </form>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-indigo-500/10">
            <h4 className="font-semibold text-xs text-indigo-400 mb-2 flex items-center gap-1.5">
              <AlertTriangle size={14} /> Risk Evaluator Profile
            </h4>
            <p className="text-[10px] text-gray-400 leading-relaxed">
              When a release is triggered, the engine measures telemetry delta inside the 30-minute post-deployment window. If metric drift exceeds thresholds or container status becomes degraded, a high impact score is logged to MLflow.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
