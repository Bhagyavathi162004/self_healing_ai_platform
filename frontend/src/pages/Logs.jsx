import React, { useEffect, useState } from 'react';
import { getLogs } from '../services/api';
import { Terminal, ShieldAlert, Search } from 'lucide-react';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState("ALL");

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await getLogs();
        setLogs(res.logs);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch log streams.");
        setLoading(false);
      }
    };
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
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
          <h2 className="text-lg font-bold text-white mb-2">Logs Unavailable</h2>
          <p className="text-gray-400 text-sm mb-6">{error}</p>
        </div>
      </div>
    );
  }

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(search.toLowerCase()) || 
                          log.service.toLowerCase().includes(search.toLowerCase());
    const matchesLevel = filterLevel === "ALL" || log.level === filterLevel;
    return matchesSearch && matchesLevel;
  });

  return (
    <div className="flex-1 p-8 flex flex-col h-full bg-[#090D16] overflow-hidden">
      <div className="mb-6 shrink-0">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Terminal className="text-indigo-400" size={24} /> Log Streams
        </h1>
        <p className="text-sm text-gray-400">Consolidated real-time service and cluster-level logging</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6 shrink-0">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input
            type="text"
            placeholder="Search logs by keyword or service..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#111827] border border-[#1E293B] pl-10 pr-4 py-2.5 rounded-xl text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition"
          />
        </div>
        <div className="flex gap-2">
          {["ALL", "INFO", "WARNING", "ERROR"].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilterLevel(lvl)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                filterLevel === lvl
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#111827] border border-[#1E293B] text-gray-400 hover:text-gray-200'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 bg-[#070A11] border border-[#1E293B] rounded-2xl p-6 font-mono text-xs overflow-y-auto shadow-inner flex flex-col gap-2.5">
        {filteredLogs.length === 0 ? (
          <div className="text-center text-gray-500 py-12">No matching log lines found.</div>
        ) : (
          filteredLogs.map((log, index) => {
            let lvlColor = 'text-blue-400';
            if (log.level === 'WARNING') lvlColor = 'text-amber-400';
            if (log.level === 'ERROR') lvlColor = 'text-rose-500 font-semibold';
            
            return (
              <div key={index} className="flex gap-4 items-start hover:bg-[#111827]/40 py-1 px-2 rounded transition">
                <span className="text-gray-500 shrink-0 select-none">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className="text-indigo-400 shrink-0 select-none font-bold">
                  [{log.service}]
                </span>
                <span className={`${lvlColor} shrink-0 select-none uppercase tracking-wide text-[10px]`}>
                  {log.level}
                </span>
                <span className="text-gray-300 break-all">
                  {log.message}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
