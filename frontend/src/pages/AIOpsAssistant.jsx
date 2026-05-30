import React, { useEffect, useState } from 'react';
import { askAIOpsAssistant, getIncidentSummary } from '../services/api';
import { Brain, Send, ShieldAlert, Cpu, Terminal, ShieldQuestion, CheckCircle2 } from 'lucide-react';

export default function AIOpsAssistant() {
  const [messages, setMessages] = useState([
    { sender: 'assistant', text: "Hello! I am ChangeIntel's AI Ops assistant. Ask me questions about cluster health, logs, anomalies, or command me to restart container services." }
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      const res = await getIncidentSummary();
      setSummary(res.summary);
      setSummaryLoading(false);
    } catch (err) {
      setSummary("Failed to fetch SRE root cause summary insights.");
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMsg = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await askAIOpsAssistant(input);
      setMessages(prev => [...prev, { sender: 'assistant', text: res.response }]);
    } catch (err) {
      setMessages(prev => [...prev, { sender: 'assistant', text: "Error communicating with AI model broker. Please check container connectivity." }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex-1 p-8 flex flex-col h-full bg-[#090D16] overflow-hidden">
      <div className="mb-6 shrink-0">
        <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Brain className="text-indigo-400" size={24} /> AI Ops Assistant & Incident RCA
        </h1>
        <p className="text-sm text-gray-400">Generative incident explanations, root cause analysis panels, and interactive conversational shell</p>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-0">
        <div className="lg:col-span-2 flex flex-col h-full glass-panel rounded-2xl overflow-hidden min-h-0">
          <div className="p-4 border-b border-[#1E293B] bg-[#111827]/50 flex items-center gap-2.5">
            <Terminal size={16} className="text-indigo-400" />
            <span className="text-xs font-bold text-gray-300">Interactive SRE Chat Shell</span>
          </div>

          <div className="flex-1 p-6 overflow-y-auto space-y-4 font-sans text-xs">
            {messages.map((m, idx) => (
              <div 
                key={idx}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-xl p-4 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                    m.sender === 'user' 
                      ? 'bg-indigo-600 text-white rounded-br-none' 
                      : 'bg-[#111827] border border-[#1E293B] text-gray-300 rounded-bl-none'
                  }`}
                >
                  <p className="font-bold text-[9px] uppercase tracking-wider mb-1 opacity-60">
                    {m.sender === 'user' ? 'Operator' : 'ChangeIntel AI'}
                  </p>
                  <span className="text-xs">{m.text}</span>
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="bg-[#111827] border border-[#1E293B] p-4 rounded-2xl rounded-bl-none text-gray-400">
                  <div className="flex gap-1.5 items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce delay-100"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce delay-200"></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="p-4 border-t border-[#1E293B] bg-[#111827]/30 flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI to diagnose memory leak or trigger restart..."
              className="flex-1 bg-[#090D16] border border-[#1E293B] px-4 py-2.5 rounded-xl text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <Send size={12} /> Send
            </button>
          </form>
        </div>

        <div className="flex flex-col h-full gap-6 overflow-y-auto">
          <h2 className="text-base font-bold text-white flex items-center gap-1.5">
            <ShieldQuestion size={18} className="text-indigo-400" /> Root-Cause Analysis
          </h2>

          <div className="glass-panel p-5 rounded-2xl flex-1 space-y-4">
            {summaryLoading ? (
              <div className="text-center py-12">
                <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <span className="text-[10px] text-gray-500 font-semibold">Generating Diagnostics...</span>
              </div>
            ) : (
              <div className="text-xs text-gray-300 space-y-4 leading-relaxed">
                <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-[10px] uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1.5">
                  <Cpu size={12} /> Real-time Diagnostic Summary
                </div>
                
                <div className="space-y-3 font-sans">
                  {summary.split("\n\n").map((para, i) => {
                    if (para.startsWith("###") || para.startsWith("**")) {
                      return <h4 key={i} className="font-bold text-white text-xs mt-3">{para.replace(/[#\*]/g, "")}</h4>;
                    }
                    return <p key={i} className="text-gray-400 leading-normal">{para}</p>;
                  })}
                </div>

                <div className="mt-4 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-emerald-400" />
                  <span className="text-[10px] text-gray-400 font-semibold">Autonomous policies verified</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
