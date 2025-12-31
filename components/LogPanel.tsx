
import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface LogPanelProps {
  logs: LogEntry[];
}

const LogPanel: React.FC<LogPanelProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-black rounded-lg border border-slate-800 h-64 flex flex-col shadow-inner">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-800 bg-slate-900/80">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
        </div>
        <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500 ml-2">Automation Console</span>
      </div>
      <div 
        ref={scrollRef}
        className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-1"
      >
        {logs.length === 0 ? (
          <span className="text-slate-600 animate-pulse">Waiting for process initiation...</span>
        ) : (
          logs.map((log, i) => (
            <div key={i} className="flex gap-3 leading-relaxed">
              <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
              <span className={`
                ${log.level === 'error' ? 'text-red-400' : ''}
                ${log.level === 'success' ? 'text-green-400 font-bold' : ''}
                ${log.level === 'warn' ? 'text-amber-400' : ''}
                ${log.level === 'info' ? 'text-slate-300' : ''}
              `}>
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LogPanel;
