import React, { useEffect, useRef } from 'react';
import { DuelLogEntry } from '../types/game';
import { Scroll, Sparkles, AlertTriangle, Eye, ArrowRight } from 'lucide-react';

interface ParchmentLogProps {
  logs: DuelLogEntry[];
  isOpen?: boolean;
  onClose?: () => void;
}

export const ParchmentLog: React.FC<ParchmentLogProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const renderIcon = (type: DuelLogEntry['type']) => {
    switch (type) {
      case 'magic':
        return <Sparkles className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />;
      case 'surge':
        return <AlertTriangle className="w-3 h-3 text-red-400 shrink-0 mt-0.5" />;
      case 'insight':
        return <Eye className="w-3 h-3 text-sky-400 shrink-0 mt-0.5" />;
      default:
        return <ArrowRight className="w-3 h-3 text-amber-600/70 shrink-0 mt-0.5" />;
    }
  };

  return (
    <div className="resonance-panel w-full h-full flex flex-col bg-[#1c140f] border border-amber-900/50 rounded-xl overflow-hidden shadow-2xl relative transition-colors duration-700">
      {/* Scroll Header */}
      <div className="resonance-modal-bar px-3.5 py-2.5 bg-gradient-to-r from-amber-950/80 via-[#271911] to-amber-950/80 border-b border-amber-900/40 flex items-center justify-between transition-colors duration-700">
        <div className="flex items-center gap-2">
          <Scroll className="w-4 h-4 text-amber-400/90 resonance-accent-text" />
          <h3 className="text-xs font-cinzel font-bold text-amber-200 resonance-accent-text tracking-wider uppercase">
            Brakebills Duel Chronicle
          </h3>
        </div>
        <span className="text-[10px] font-mono-numbers text-amber-400/60">
          {logs.length} ENTRIES
        </span>
      </div>

      {/* Parchment inner scroll */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-3 space-y-2.5 parchment-scroll font-sans text-xs bg-[radial-gradient(#2a1d15_1px,transparent_1px)] [background-size:16px_16px]"
      >
        {logs.map((log) => {
          let borderClass = 'border-amber-950/60 bg-[#160f0b]/80 text-amber-100/90';
          if (log.type === 'surge') {
            borderClass = 'border-red-900/60 bg-red-950/30 text-red-200';
          } else if (log.type === 'magic') {
            borderClass = 'border-amber-600/40 bg-amber-950/30 text-amber-200';
          } else if (log.type === 'insight') {
            borderClass = 'border-sky-800/40 bg-sky-950/30 text-sky-200';
          } else if (log.type === 'win') {
            borderClass = 'border-amber-500 bg-amber-900/40 text-amber-100 font-semibold';
          }

          return (
            <div
              key={log.id}
              className={`p-2 rounded-lg border text-xs leading-relaxed transition-all ${borderClass}`}
            >
              <div className="flex items-start gap-1.5">
                {renderIcon(log.type)}
                <div className="flex-1">
                  <div className="flex items-center justify-between text-[10px] text-amber-400/60 font-mono-numbers mb-0.5">
                    <span className="uppercase font-cinzel font-semibold tracking-wider">
                      R{log.round} · {log.sender}
                    </span>
                    <span>{log.timestamp}</span>
                  </div>
                  <p className="text-[11px] leading-tight text-amber-100/90">{log.message}</p>
                  {log.details && (
                    <p className="text-[10px] text-amber-300/70 font-mono-numbers mt-1 border-t border-amber-900/30 pt-0.5">
                      {log.details}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
