import React from 'react';
import {
  Sparkles,
  Search,
  Undo2,
  Redo2,
  Cloud,
  Sun,
  Moon,
  FolderSync,
  ShieldCheck,
  Minus,
  Square,
  X
} from 'lucide-react';
import { builtInPresets, RenamePreset } from '../../core/defaultRules';

interface TitleBarProps {
  onOpenCommandPalette: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  isSimulationMode: boolean;
  onToggleSimulation: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onSelectPreset: (preset: RenamePreset) => void;
  activeView: string;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  onOpenCommandPalette,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isSimulationMode,
  onToggleSimulation,
  isDarkMode,
  onToggleTheme,
  onSelectPreset,
}) => {
  return (
    <header className="h-10 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-3 text-xs select-none z-50">
      {/* Brand & Identity */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-md shadow-indigo-500/20">
            <FolderSync className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold tracking-tight text-white flex items-center gap-1.5 text-sm">
            Rename<span className="bg-gradient-to-r from-indigo-400 to-cyan-300 bg-clip-text text-transparent font-black">Studio</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono border border-indigo-500/30">v2.5 Enterprise</span>
          </span>
        </div>

        {/* Preset Selector */}
        <div className="flex items-center space-x-1 pl-4 border-l border-slate-800">
          <span className="text-slate-400 text-[11px]">Preset:</span>
          <select
            className="dense-input bg-slate-800/80 border-slate-700 text-slate-200 py-0.5 text-[11px] rounded cursor-pointer"
            onChange={(e) => {
              const p = builtInPresets.find(item => item.id === e.target.value);
              if (p) onSelectPreset(p);
            }}
            defaultValue=""
          >
            <option value="" disabled>Load Industry Preset...</option>
            {builtInPresets.map(p => (
              <option key={p.id} value={p.id}>
                {p.category}: {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Middle: Universal Search / Command Palette (Ctrl+K) */}
      <div className="flex-1 max-w-md mx-4">
        <button
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3 py-1 bg-slate-950/70 border border-slate-800 hover:border-slate-700 rounded-md text-slate-400 text-xs transition group"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition" />
            <span>Search actions, rules, presets, files...</span>
          </span>
          <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] text-slate-400 font-mono">Ctrl+K</kbd>
        </button>
      </div>

      {/* Right Actions & Window Controls */}
      <div className="flex items-center space-x-2">
        {/* Undo / Redo */}
        <div className="flex items-center bg-slate-800/60 rounded p-0.5 border border-slate-700/60">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo last batch (Ctrl+Z)"
            className={`p-1 rounded hover:bg-slate-700 ${canUndo ? 'text-slate-200' : 'text-slate-600 cursor-not-allowed'}`}
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo batch (Ctrl+Y)"
            className={`p-1 rounded hover:bg-slate-700 ${canRedo ? 'text-slate-200' : 'text-slate-600 cursor-not-allowed'}`}
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Simulation Mode Toggle */}
        <button
          onClick={onToggleSimulation}
          className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-medium border transition ${
            isSimulationMode
              ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
          }`}
          title="Toggle Simulation Mode (Safety dry-run without writing to disk)"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{isSimulationMode ? 'Simulation: Dry-Run' : 'Mode: Live Write'}</span>
        </button>

        {/* Cloud Status */}
        <div className="flex items-center gap-1 px-2 py-1 bg-slate-800/50 rounded border border-slate-700/50 text-[11px] text-slate-300">
          <Cloud className="w-3.5 h-3.5 text-cyan-400" />
          <span>Cloud Sync</span>
        </div>

        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition"
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
        </button>

        {/* Window controls (Electron-style) */}
        <div className="flex items-center pl-2 space-x-1 border-l border-slate-800 text-slate-400">
          <button className="p-1 hover:bg-slate-800 hover:text-slate-200 rounded">
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button className="p-1 hover:bg-slate-800 hover:text-slate-200 rounded">
            <Square className="w-3 h-3" />
          </button>
          <button className="p-1 hover:bg-rose-900/50 hover:text-rose-300 rounded">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
