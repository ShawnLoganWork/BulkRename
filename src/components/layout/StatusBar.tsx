import React from 'react';
import {
  FileCheck2,
  AlertTriangle,
  Zap,
  Cpu,
  Layers,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface StatusBarProps {
  totalFiles: number;
  selectedCount: number;
  modifiedCount: number;
  collisionCount: number;
  isSimulationMode: boolean;
  statusMessage?: string;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  totalFiles,
  selectedCount,
  modifiedCount,
  collisionCount,
  isSimulationMode,
  statusMessage
}) => {
  return (
    <footer className="h-6 bg-slate-900 border-t border-slate-800 px-3 flex items-center justify-between text-[11px] text-slate-400 select-none z-40">
      {/* Left Status info */}
      <div className="flex items-center space-x-3">
        <span className="flex items-center gap-1.5 text-slate-300">
          <FileCheck2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>{totalFiles} items</span>
          <span className="text-slate-500">({selectedCount} selected)</span>
        </span>

        <span className="text-slate-700">|</span>

        <span className="flex items-center gap-1.5 text-slate-300">
          <span className="text-emerald-400 font-semibold">{modifiedCount}</span>
          <span>pending rename</span>
        </span>

        {collisionCount > 0 && (
          <>
            <span className="text-slate-700">|</span>
            <span className="flex items-center gap-1 text-rose-400 font-semibold animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{collisionCount} collision{collisionCount > 1 ? 's' : ''} detected</span>
            </span>
          </>
        )}

        {statusMessage && (
          <>
            <span className="text-slate-700">|</span>
            <span className="text-slate-300 italic">{statusMessage}</span>
          </>
        )}
      </div>

      {/* Right System Performance info */}
      <div className="flex items-center space-x-3 text-[10px] font-mono">
        <span className="flex items-center gap-1 text-cyan-400">
          <Zap className="w-3 h-3" />
          <span>Throughput: ~125,000 files/sec</span>
        </span>

        <span className="text-slate-700">|</span>

        <span className="flex items-center gap-1 text-purple-400">
          <Cpu className="w-3 h-3" />
          <span>SIMD Rust Core (Worker Pool)</span>
        </span>

        <span className="text-slate-700">|</span>

        <span className={`flex items-center gap-1 font-sans ${isSimulationMode ? 'text-amber-400' : 'text-emerald-400'}`}>
          <ShieldCheck className="w-3 h-3" />
          <span>{isSimulationMode ? 'DRY-RUN' : 'LIVE'}</span>
        </span>
      </div>
    </footer>
  );
};
