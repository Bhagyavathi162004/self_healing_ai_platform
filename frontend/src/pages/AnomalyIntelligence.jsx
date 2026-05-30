import React, { useEffect, useState } from 'react';
import { getAnomalyDetection, getHealthScore, getFailurePrediction, getDriftStatus, getModelMetrics } from '../services/api';
import { Brain, Activity, ShieldAlert, LineChart, RefreshCw, Layers } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function AnomalyIntelligence() {
  const [anomaly, setAnomaly] = useState(null);
  const [health, setHealth] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [drift, setDrift] = useState(null);
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      const [anomRes, healthRes, predRes, driftRes, runsRes] = await Promise.all([
        getAnomalyDetection(),
        getHealthScore(),
        getFailurePrediction(),
        getDriftStatus(),
        getModelMetrics()
      ]);
      setAnomaly(anomRes);
      setHealth(healthRes);
      setPrediction(predRes);
      setDrift(driftRes);
      setRuns(runsRes.runs);
      setLoading(false);
    } catch (err) {
      setError("Failed to fetch machine learning telemetry.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, []);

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
          <h2 className="text-lg font-bold text-white mb-2">ML Pipeline Offline</h2>
          <p className="text-gray-400 text-sm mb-6">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-[#090D16]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Brain className="text-indigo-400" size={24} /> AI Anomaly Intelligence
          </h1>
          <p className="text-sm text-gray-400">Isolation Forest diagnostics, statistical drift analysis, and predictive model registry</p>
        </div>
        <button 
          onClick={fetchData}
          className="p-2.5 bg-[#111827] border border-[#1E293B] hover:bg-[#161D30] rounded-xl text-gray-400 hover:text-gray-200 transition"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Cluster Health Score</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-extrabold text-white">{health?.health_score}%</h3>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              health?.health_score > 85 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
            }`}>
              {health?.health_score > 85 ? 'Healthy' : 'Degraded'}
            </span>
          </div>
          <div className="w-full bg-[#1F2937] rounded-full h-1.5 mt-4">
            <div 
              className={`h-1.5 rounded-full transition-all duration-500 ${
                health?.health_score > 85 ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
              style={{ width: `${health?.health_score}%` }}
            ></div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Isolation Forest Outlier Score</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-extrabold text-white">{anomaly?.anomaly_score}</h3>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              anomaly?.is_anomaly ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
            }`}>
              {anomaly?.is_anomaly ? 'Anomaly Detected' : 'Nominal'}
            </span>
          </div>
          <div className="w-full bg-[#1F2937] rounded-full h-1.5 mt-4">
            <div 
              className={`h-1.5 rounded-full transition-all duration-500 ${
                anomaly?.is_anomaly ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${anomaly?.anomaly_score}%` }}
            ></div>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Failure Probability (30m)</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-extrabold text-white">{prediction?.failure_probability}%</h3>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
              prediction?.failure_probability > 50 ? 'bg-rose-500/10 text-rose-400 animate-pulse' : 'bg-emerald-500/10 text-emerald-400'
            }`}>
              {prediction?.failure_probability > 50 ? 'High Risk' : 'Low Risk'}
            </span>
          </div>
          <div className="w-full bg-[#1F2937] rounded-full h-1.5 mt-4">
            <div 
              className={`h-1.5 rounded-full transition-all duration-500 ${
                prediction?.failure_probability > 50 ? 'bg-rose-500' : 'bg-indigo-500'
              }`}
              style={{ width: `${prediction?.failure_probability}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <h3 className="font-bold text-base text-gray-200 mb-6 flex items-center gap-2">
            <LineChart size={18} className="text-indigo-400" /> Projected Resource Load (CPU)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={prediction?.cpu_forecast.forecast} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="foreGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="step" stroke="#4B5563" fontSize={10} />
                <YAxis stroke="#4B5563" fontSize={10} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="value" stroke="#6366F1" strokeWidth={2} fillOpacity={1} fill="url(#foreGlow)" name="Forecasted Load" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-gray-200 mb-4 flex items-center gap-2">
              <Activity size={18} className="text-emerald-400" /> Statistical Drift (KS Test)
            </h3>
            <p className="text-xs text-gray-400 mb-6">Evaluating distribution variance against 24-hour historical baseline metrics profiles.</p>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-[#1E293B]">
                <span className="text-xs text-gray-400">Drift Detected</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  drift?.drift_detected ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                }`}>
                  {drift?.drift_detected ? 'DRIFT DETECTED' : 'STABLE'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-[#1E293B]">
                <span className="text-xs text-gray-400">p-value Score</span>
                <span className="text-xs font-mono text-gray-200">{drift?.p_value}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-[#1E293B]">
                <span className="text-xs text-gray-400">KS Statistic</span>
                <span className="text-xs font-mono text-gray-200">{drift?.drift_magnitude}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-[#090D16] border border-[#1E293B] flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${drift?.drift_detected ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
            <p className="text-[10px] text-gray-400 leading-normal">
              {drift?.drift_detected 
                ? "Distribution shift detected. Models should be retrained on the registered MLflow platform." 
                : "No telemetry drift has occurred. Current model parameters are valid."}
            </p>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 rounded-2xl">
        <h3 className="font-bold text-base text-gray-200 mb-6 flex items-center gap-2">
          <Layers size={18} className="text-indigo-400" /> MLflow Models & Experiments Registry
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1E293B] text-gray-400 uppercase tracking-wider font-semibold">
                <th className="pb-3 pl-2">Run ID</th>
                <th className="pb-3">Experiment Run</th>
                <th className="pb-3">Model Type</th>
                <th className="pb-3">Contamination</th>
                <th className="pb-3">Decision Boundary / Accuracy</th>
                <th className="pb-3 text-right pr-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B] text-gray-300">
              {runs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-gray-500">No MLflow runs recorded. Start containers or trigger API to log metrics.</td>
                </tr>
              ) : (
                runs.slice(0, 5).map((run) => (
                  <tr key={run.run_id} className="hover:bg-[#161D30]/20 transition">
                    <td className="py-3.5 pl-2 font-mono text-gray-500">{run.run_id.slice(0, 8)}...</td>
                    <td className="py-3.5 font-semibold text-gray-200">{run.run_name}</td>
                    <td className="py-3.5">{run.params.model_type}</td>
                    <td className="py-3.5 font-mono">{run.metrics.contamination || run.params.contamination || '0.05'}</td>
                    <td className="py-3.5 font-mono">
                      {run.metrics.accuracy ? `${run.metrics.accuracy}` : 'N/A'}
                    </td>
                    <td className="py-3.5 text-right pr-2">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-500/10 text-indigo-400">
                        {run.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
