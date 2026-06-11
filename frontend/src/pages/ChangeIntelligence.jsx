import React, { useEffect, useState } from 'react';
import { 
  getRecentCommits, 
  getContributors, 
  getChangeHistory, 
  getChangeImpact, 
  simulateRelease 
} from '../services/api';
import { 
  GitBranch, 
  GitCommit, 
  GitPullRequest, 
  Database, 
  Cpu, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  User, 
  Plus, 
  Trash, 
  Play, 
  Users, 
  Calendar, 
  ArrowRight, 
  BrainCircuit, 
  Sparkles, 
  ShieldAlert, 
  TrendingUp,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChangeIntelligence() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Data State
  const [commits, setCommits] = useState([]);
  const [contributors, setContributors] = useState([]);
  const [changeHistory, setChangeHistory] = useState([]);
  const [summaryStats, setSummaryStats] = useState({
    success_rate: 92.5,
    average_commit_risk: 18.4,
    anomalies_correlated: 2,
    total_deployments: 3
  });
  
  // Selected state for detailed timeline view
  const [selectedEventId, setSelectedEventId] = useState(null);
  
  // Simulation form state
  const [simRepo, setSimRepo] = useState('inventory-service');
  const [simCommit, setSimCommit] = useState(Math.random().toString(36).substring(3, 10));
  const [simAuthor, setSimAuthor] = useState('bob-dev');
  const [simMessage, setSimMessage] = useState('perf: optimize connection pool checkouts');
  const [simCpuDrift, setSimCpuDrift] = useState(38.5);
  const [simMemDrift, setSimMemDrift] = useState(45.2);
  const [simFiles, setSimFiles] = useState([
    { filename: 'inventory-service/app/db.py', additions: 85, deletions: 12 }
  ]);
  
  const [newFileName, setNewFileName] = useState('');
  const [newFileAdd, setNewFileAdd] = useState(10);
  const [newFileDel, setNewFileDel] = useState(5);
  
  const [simulating, setSimulating] = useState(false);

  const fetchData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const commitsRes = await getRecentCommits();
      const contribsRes = await getContributors();
      const historyRes = await getChangeHistory();
      const impactRes = await getChangeImpact();
      
      setCommits(commitsRes.commits || []);
      setContributors(contribsRes.contributors || []);
      setChangeHistory(historyRes || []);
      
      if (impactRes && impactRes.summary) {
        setSummaryStats(impactRes.summary);
      }
      
      // Auto-select first timeline event if none selected
      if (historyRes && historyRes.length > 0 && !selectedEventId) {
        setSelectedEventId(historyRes[0].id);
      }
      
      setError(null);
    } catch (err) {
      console.error(err);
      setError("Failed to sync change intelligence telemetry from backend. Please verify that the database is running.");
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(true);
    const interval = setInterval(() => {
      fetchData(false);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAddFile = () => {
    if (!newFileName) return;
    setSimFiles([...simFiles, {
      filename: newFileName,
      additions: parseInt(newFileAdd) || 0,
      deletions: parseInt(newFileDel) || 0
    }]);
    setNewFileName('');
  };

  const handleRemoveFile = (index) => {
    setSimFiles(simFiles.filter((_, i) => i !== index));
  };

  const handleSimulateSubmit = async (e) => {
    e.preventDefault();
    if (simFiles.length === 0) {
      alert("Please add at least one modified file to the simulation.");
      return;
    }
    setSimulating(true);
    try {
      const res = await simulateRelease({
        repo: simRepo,
        commit_hash: simCommit,
        author: simAuthor,
        message: simMessage,
        cpu_drift: parseFloat(simCpuDrift) || 0.0,
        memory_drift: parseFloat(simMemDrift) || 0.0,
        file_changes: simFiles
      });
      
      // Reset simulate states
      setSimCommit(Math.random().toString(36).substring(3, 10));
      
      // Re-fetch data and switch to timeline tab
      await fetchData(false);
      if (res && res.correlation) {
        setSelectedEventId(res.correlation.impact_id);
      }
      setActiveTab('timeline');
    } catch (err) {
      console.error(err);
      alert("Error simulating release: " + err.message);
    } finally {
      setSimulating(false);
    }
  };

  const selectedEvent = changeHistory.find(h => h.id === selectedEventId) || changeHistory[0];

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#090D16]">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto bg-[#090D16]">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <GitBranch className="text-indigo-400" size={26} /> 
            GitHub Change Intelligence
          </h1>
          <p className="text-sm text-gray-400">
            Correlating repository commits, file diffs, and developer risk indices with K8s self-healing remediation timeline events.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#0B0F19] border border-[#1E293B] p-1 rounded-xl">
          {[
            { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
            { id: 'timeline', name: 'Deployment Timeline', icon: Clock },
            { id: 'contributors', name: 'Contributor Analytics', icon: Users }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide uppercase transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Icon size={14} />
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="glass-panel p-5 rounded-2xl border-rose-500/20 text-rose-400 flex items-center gap-3 mb-6">
          <AlertTriangle size={20} />
          <p className="text-xs font-semibold">{error}</p>
        </div>
      )}

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-panel p-6 rounded-2xl glow-hover relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full -mr-8 -mt-8"></div>
          <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Overall Release Health</span>
          <h3 className="text-2xl font-extrabold text-white mt-1.5">{summaryStats.success_rate}%</h3>
          <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1">
            <span className="text-emerald-400 font-bold font-mono">↑ 1.2%</span> from last week
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl glow-hover relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full -mr-8 -mt-8"></div>
          <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Average Commit Risk</span>
          <h3 className="text-2xl font-extrabold text-amber-500 mt-1.5">{summaryStats.average_commit_risk}/100</h3>
          <p className="text-[10px] text-gray-400 mt-2">
            Weighted by line volume & config changes
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl glow-hover relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full -mr-8 -mt-8"></div>
          <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Correlated Anomalies</span>
          <h3 className="text-2xl font-extrabold text-rose-500 mt-1.5">{summaryStats.anomalies_correlated} events</h3>
          <p className="text-[10px] text-gray-400 mt-2">
            Isolation Forest triggers within 30m window
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl glow-hover relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -mr-8 -mt-8"></div>
          <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Monitored Deployments</span>
          <h3 className="text-2xl font-extrabold text-emerald-400 mt-1.5">{summaryStats.total_deployments} total</h3>
          <p className="text-[10px] text-gray-400 mt-2">
            Active checks in production environment
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* TAB 1: CHANGE INTELLIGENCE DASHBOARD */}
        {activeTab === 'dashboard' && (
          <motion.div
            key="dashboard-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Left side - Recent commits and changes */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <GitCommit className="text-indigo-400" size={18} /> Recent Commit Logs
                </h2>
                <span className="text-xs text-gray-500">{commits.length} tracked commits</span>
              </div>
              
              <div className="space-y-4">
                {commits.map(commit => {
                  return (
                    <div 
                      key={commit.hash}
                      className="glass-panel p-5 rounded-2xl glow-hover flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 text-xs font-mono font-bold">
                            {commit.hash}
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-gray-200">{commit.message}</h4>
                            <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                              <span className="font-semibold text-indigo-300">@{commit.author}</span>
                              <span className="text-gray-600">•</span>
                              <span>{new Date(commit.timestamp).toLocaleString()}</span>
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 self-end md:self-auto">
                        <div className="text-right">
                          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Impact Stats</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs font-mono font-bold text-emerald-400">+{commit.additions}</span>
                            <span className="text-xs font-mono font-bold text-rose-500">-{commit.deletions}</span>
                          </div>
                        </div>
                        {commit.files && commit.files.length > 0 && (
                          <div className="border-l border-[#1E293B] pl-4">
                            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">Files</span>
                            <span className="text-xs font-semibold text-gray-400 block">{commit.files.length} changed</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right side - Release simulation */}
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <Sparkles className="text-indigo-400 animate-pulse" size={18} />
                <h2 className="text-base font-bold text-white">SRE Release Simulator</h2>
              </div>
              
              <div className="glass-panel p-6 rounded-2xl border border-indigo-500/10 space-y-4">
                <p className="text-xs text-gray-400 leading-relaxed">
                  Manually simulate a git change release to observe the real-time AI impact correlation, metrics drift calculations, and autonomous self-healing.
                </p>

                <form onSubmit={handleSimulateSubmit} className="space-y-4">
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Target Repository</label>
                    <select
                      value={simRepo}
                      onChange={(e) => setSimRepo(e.target.value)}
                      className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
                    >
                      <option value="inventory-service">inventory-service</option>
                      <option value="auth-service">auth-service</option>
                      <option value="payment-service">payment-service</option>
                      <option value="order-service">order-service</option>
                      <option value="database-primary">database-primary</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Commit SHA</label>
                      <input
                        type="text"
                        value={simCommit}
                        onChange={(e) => setSimCommit(e.target.value)}
                        className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Author</label>
                      <select
                        value={simAuthor}
                        onChange={(e) => setSimAuthor(e.target.value)}
                        className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="bob-dev">Robert Chen (bob-dev)</option>
                        <option value="alice-sre">Alice Vance (alice-sre)</option>
                        <option value="charlie-ops">Charlie Smith (charlie-ops)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Commit Message</label>
                    <input
                      type="text"
                      value={simMessage}
                      onChange={(e) => setSimMessage(e.target.value)}
                      className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500"
                      placeholder="Commit description..."
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">CPU Drift (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={simCpuDrift}
                        onChange={(e) => setSimCpuDrift(e.target.value)}
                        className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1">RAM Drift (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={simMemDrift}
                        onChange={(e) => setSimMemDrift(e.target.value)}
                        className="w-full bg-[#111827] border border-[#1E293B] px-3.5 py-2.5 rounded-xl text-xs text-gray-200 focus:outline-none focus:border-indigo-500 font-mono"
                        required
                      />
                    </div>
                  </div>

                  {/* Config changed files list */}
                  <div className="border-t border-[#1E293B] pt-4">
                    <label className="text-[10px] text-gray-500 uppercase font-bold block mb-2">Files Changed ({simFiles.length})</label>
                    
                    <div className="space-y-2 mb-3 max-h-32 overflow-y-auto pr-1">
                      {simFiles.map((file, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-[#070A11] p-2.5 rounded-lg border border-[#1E293B]">
                          <div className="w-[60%] truncate">
                            <p className="text-[11px] font-mono text-gray-300 truncate">{file.filename}</p>
                          </div>
                          <div className="flex gap-2 items-center">
                            <span className="text-[10px] font-mono text-emerald-400">+{file.additions}</span>
                            <span className="text-[10px] font-mono text-rose-400">-{file.deletions}</span>
                            <button 
                              type="button" 
                              onClick={() => handleRemoveFile(idx)}
                              className="text-gray-500 hover:text-rose-400 transition"
                            >
                              <Trash size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-[#0B0F19] p-3 rounded-xl border border-[#1E293B] space-y-2">
                      <input
                        type="text"
                        placeholder="path/to/file.py"
                        value={newFileName}
                        onChange={(e) => setNewFileName(e.target.value)}
                        className="w-full bg-[#111827] border border-[#1E293B] px-3 py-2 rounded-lg text-[11px] text-gray-200 focus:outline-none focus:border-indigo-500"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          placeholder="Additions"
                          value={newFileAdd}
                          onChange={(e) => setNewFileAdd(e.target.value)}
                          className="bg-[#111827] border border-[#1E293B] px-3 py-2 rounded-lg text-[11px] text-gray-200 focus:outline-none"
                        />
                        <input
                          type="number"
                          placeholder="Deletions"
                          value={newFileDel}
                          onChange={(e) => setNewFileDel(e.target.value)}
                          className="bg-[#111827] border border-[#1E293B] px-3 py-2 rounded-lg text-[11px] text-gray-200 focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddFile}
                        className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg py-2 text-[10px] uppercase font-bold transition flex items-center justify-center gap-1.5"
                      >
                        <Plus size={12} /> Add File to Commit
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={simulating}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl py-3 text-xs font-bold tracking-wider uppercase transition flex items-center justify-center gap-2 mt-4"
                  >
                    <Play size={12} /> {simulating ? 'Processing Release...' : 'Trigger Simulated Release'}
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: DEPLOYMENT TIMELINE */}
        {activeTab === 'timeline' && (
          <motion.div
            key="timeline-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Left list of deployment history */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2 mb-2">
                <Clock className="text-indigo-400" size={18} /> Release Deployments
              </h2>

              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {changeHistory.map(evt => {
                  const isSelected = evt.id === selectedEventId;
                  const hasAnomaly = evt.anomaly_detected === 1;
                  
                  return (
                    <button
                      key={evt.id}
                      onClick={() => setSelectedEventId(evt.id)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 ${
                        isSelected 
                          ? 'bg-[#161D30]/60 border-indigo-500 shadow-md shadow-indigo-500/5' 
                          : 'bg-[#111827]/40 border-l-4 border-l-gray-500 border-white/5 hover:bg-[#161D30]/20'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-indigo-400 font-mono tracking-wider">
                          DEPLOYMENT: {evt.deployment_id}
                        </span>
                        <span className={`text-[9px] uppercase font-extrabold px-2 py-0.5 rounded-full ${
                          hasAnomaly
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 pulse-glow-rose'
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {hasAnomaly ? 'Anomaly Triggered' : 'Stable Release'}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-white line-clamp-1">{evt.message}</h4>
                      
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-2">
                        <span className="font-semibold text-indigo-300">@{evt.author}</span>
                        <span>•</span>
                        <span>{evt.repo}</span>
                      </div>

                      <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5 text-[11px] text-gray-500">
                        <span>CPU Drift: {evt.metric_change_cpu > 0 ? `+${evt.metric_change_cpu}%` : `${evt.metric_change_cpu}%`}</span>
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-gray-300">Impact Score:</span>
                          <span className={`font-bold ${evt.anomaly_score > 60 ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {evt.anomaly_score}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right detailed timeline steps workflow */}
            <div className="lg:col-span-2 space-y-6">
              {selectedEvent ? (
                <div className="glass-panel p-8 rounded-3xl border border-indigo-500/10 space-y-6">
                  {/* Detailed event header */}
                  <div className="flex justify-between items-start pb-6 border-b border-[#1E293B]">
                    <div>
                      <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Correlated SRE Diagnosis</span>
                      <h2 className="text-xl font-bold text-white mt-1">Impact Analysis: {selectedEvent.repo}</h2>
                      <p className="text-xs text-gray-500 mt-1">Correlated Event ID: {selectedEvent.id}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">Anomaly Conf.</span>
                      <span className={`text-xl font-extrabold block ${selectedEvent.anomaly_likelihood > 60 ? 'text-rose-500' : 'text-emerald-400'}`}>
                        {selectedEvent.anomaly_likelihood}%
                      </span>
                    </div>
                  </div>

                  {/* SRE Timeline Steps */}
                  <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-3 before:bottom-3 before:w-0.5 before:bg-[#1E293B]">
                    
                    {/* Step 1: Commit Pushed */}
                    <div className="relative">
                      <div className="absolute -left-[30px] top-1 w-6 h-6 rounded-full bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <GitCommit size={12} />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-bold tracking-wider text-gray-500">1. Commit Pushed</h4>
                        <div className="bg-[#111827]/40 p-4 rounded-2xl border border-white/5 mt-2 space-y-2">
                          <p className="text-sm font-semibold text-gray-200">{selectedEvent.message}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-400">
                            <span>Hash: <span className="font-mono text-indigo-300 font-semibold">{selectedEvent.commit_hash}</span></span>
                            <span>Author: <span className="font-semibold text-gray-300">@{selectedEvent.author}</span></span>
                          </div>
                          <div className="flex gap-2 mt-2">
                            <span className="text-[10px] font-bold font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20">
                              Risk Score: {selectedEvent.risk_score}/100
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step 2: Deployment Triggered */}
                    <div className="relative">
                      <div className="absolute -left-[30px] top-1 w-6 h-6 rounded-full bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <Clock size={12} />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-bold tracking-wider text-gray-500">2. Deployment Executed</h4>
                        <div className="bg-[#111827]/40 p-4 rounded-2xl border border-white/5 mt-2 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-gray-200">Deployment {selectedEvent.deployment_id}</p>
                            <p className="text-xs text-gray-400 mt-0.5">Env: {selectedEvent.environment} • Status: {selectedEvent.deployment_status}</p>
                          </div>
                          <CheckCircle className="text-emerald-400" size={18} />
                        </div>
                      </div>
                    </div>

                    {/* Step 3: Metric Change */}
                    <div className="relative">
                      <div className="absolute -left-[30px] top-1 w-6 h-6 rounded-full bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <Activity size={12} />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-bold tracking-wider text-gray-500">3. Telemetry Resource Shift</h4>
                        <div className="bg-[#111827]/40 p-4 rounded-2xl border border-white/5 mt-2 grid grid-cols-2 gap-4">
                          <div className="bg-[#070A11]/60 p-3 rounded-xl border border-white/5">
                            <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">CPU Drift</span>
                            <div className="flex items-center gap-1.5">
                              <TrendingUp className={selectedEvent.metric_change_cpu > 15 ? 'text-rose-400' : 'text-emerald-400'} size={14} />
                              <span className={`text-sm font-extrabold ${selectedEvent.metric_change_cpu > 15 ? 'text-rose-400' : 'text-gray-200'}`}>
                                {selectedEvent.metric_change_cpu > 0 ? `+${selectedEvent.metric_change_cpu}%` : `${selectedEvent.metric_change_cpu}%`}
                              </span>
                            </div>
                          </div>
                          <div className="bg-[#070A11]/60 p-3 rounded-xl border border-white/5">
                            <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Memory Drift</span>
                            <div className="flex items-center gap-1.5">
                              <TrendingUp className={selectedEvent.metric_change_mem > 15 ? 'text-rose-400' : 'text-emerald-400'} size={14} />
                              <span className={`text-sm font-extrabold ${selectedEvent.metric_change_mem > 15 ? 'text-rose-400' : 'text-gray-200'}`}>
                                {selectedEvent.metric_change_mem > 0 ? `+${selectedEvent.metric_change_mem}%` : `${selectedEvent.metric_change_mem}%`}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step 4: Anomaly Detection */}
                    <div className="relative">
                      <div className="absolute -left-[30px] top-1 w-6 h-6 rounded-full bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <BrainCircuit size={12} />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-bold tracking-wider text-gray-500">4. Anomaly Engine Inference</h4>
                        <div className="bg-[#111827]/40 p-4 rounded-2xl border border-white/5 mt-2 flex justify-between items-center">
                          <div>
                            <p className="text-sm font-semibold text-gray-200">Isolation Forest Score: {selectedEvent.anomaly_score}/100</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {selectedEvent.anomaly_detected === 1 ? 'Outlier cluster deviation detected.' : 'Telemetry is within nominal bounds.'}
                            </p>
                          </div>
                          <div className={`p-2 rounded-xl ${selectedEvent.anomaly_detected === 1 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                            {selectedEvent.anomaly_detected === 1 ? <ShieldAlert size={18} /> : <CheckCircle size={18} />}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Step 5: Recovery Action */}
                    <div className="relative">
                      <div className="absolute -left-[30px] top-1 w-6 h-6 rounded-full bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                        <Database size={12} />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-bold tracking-wider text-gray-500">5. K8s Autonomous Healing Recovery</h4>
                        <div className="bg-[#111827]/40 p-4 rounded-2xl border border-white/5 mt-2">
                          <p className="text-sm font-semibold text-gray-200">{selectedEvent.recovery_action}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {selectedEvent.recovery_action !== "None" ? 'Self-healing triggered. System normalized successfully.' : 'No remediation necessary.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Step 6: Gemini explanation */}
                    <div className="relative">
                      <div className="absolute -left-[30px] top-1 w-6 h-6 rounded-full bg-indigo-600 border border-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                        <Sparkles size={12} />
                      </div>
                      <div>
                        <h4 className="text-xs uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1.5">
                          6. Gemini AI Explanation Summary
                        </h4>
                        <div className="bg-indigo-950/20 p-5 rounded-2xl border border-indigo-500/25 mt-2 space-y-3 relative overflow-hidden">
                          <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-indigo-500/5 rounded-full"></div>
                          <p className="text-sm text-gray-200 leading-relaxed font-medium italic">
                            "{selectedEvent.ai_explanation}"
                          </p>
                          <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-indigo-500/10">
                            <span>Model: Gemini 1.5 Flash</span>
                            <span className="font-semibold text-indigo-300">Confidence: {selectedEvent.anomaly_likelihood}%</span>
                          </div>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
              ) : (
                <div className="glass-panel p-8 rounded-3xl text-center text-gray-500">
                  Select a deployment event from the list to view its complete telemetry timeline analysis.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB 3: CONTRIBUTOR ANALYTICS */}
        {activeTab === 'contributors' && (
          <motion.div
            key="contributors-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="text-indigo-400" size={18} /> Code Contributor Risk Profiles
              </h2>
              <span className="text-xs text-gray-500">{contributors.length} active profiles</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contributors.map(c => {
                let riskColor = "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
                if (c.risk_level === "HIGH") {
                  riskColor = "text-rose-400 border-rose-500/20 bg-rose-500/5 pulse-glow-rose";
                } else if (c.risk_level === "MEDIUM") {
                  riskColor = "text-amber-400 border-amber-500/20 bg-amber-500/5";
                }

                return (
                  <div key={c.username} className="glass-panel p-6 rounded-2xl glow-hover space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <img 
                          src={c.avatar_url || `https://api.dicebear.com/7.x/adventurer/svg?seed=${c.username}`} 
                          alt={c.name} 
                          className="w-10 h-10 rounded-xl bg-gray-800 border border-white/10"
                        />
                        <div>
                          <h4 className="font-bold text-sm text-white">{c.name}</h4>
                          <span className="text-xs text-indigo-400 font-mono">@{c.username}</span>
                        </div>
                      </div>

                      <span className={`text-[9px] uppercase font-extrabold px-2.5 py-1 rounded-full border ${riskColor}`}>
                        {c.risk_level} Risk
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-[#070A11]/60 p-3 rounded-xl border border-white/5 text-center">
                      <div>
                        <span className="text-[9px] text-gray-500 font-bold uppercase block">Commits</span>
                        <span className="text-xs font-extrabold text-gray-200">{c.commit_count}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 font-bold uppercase block">Additions</span>
                        <span className="text-xs font-extrabold text-emerald-400">+{c.additions}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 font-bold uppercase block">Deletions</span>
                        <span className="text-xs font-extrabold text-rose-400">-{c.deletions}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-xs pt-1">
                      <span className="text-gray-500 font-semibold">Change Risk Index:</span>
                      <span className="font-extrabold text-gray-300 font-mono">{c.risk_score} / 100</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
