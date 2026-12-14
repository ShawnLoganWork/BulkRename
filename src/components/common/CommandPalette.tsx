import React, { useState, useEffect } from 'react';
import {
  Search,
  Sparkles,
  RotateCcw,
  Sliders,
  FileSearch,
  Workflow,
  ShieldCheck,
  Eye,
  Command,
  X
} from 'lucide-react';
import { builtInPresets, RenamePreset } from '../../core/defaultRules';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: RenamePreset) => void;
  onResetRules: () => void;
  onToggleSimulation: () => void;
  onOpenPreview: () => void;
  onNavigateTab: (tab: any) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
  onResetRules,
  onToggleSimulation,
  onOpenPreview,
  onNavigateTab
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const actions = [
    {
      id: 'tab-studio',
      title: 'Switch to Classic Studio (BRU 13 Modules)',
      category: 'Navigation',
      icon: Sliders,
      run: () => onNavigateTab('studio')
    },
    {
      id: 'tab-ai',
      title: 'Open AI Rename Copilot & Prompt Synthesizer',
      category: 'Navigation',
      icon: Sparkles,
      run: () => onNavigateTab('ai')
    },
    {
      id: 'tab-workflow',
      title: 'Open Workflow Automation & Folder Watchers',
      category: 'Navigation',
      icon: Workflow,
      run: () => onNavigateTab('workflow')
    },
    {
      id: 'tab-audit',
      title: 'Open Enterprise Audit Trail & Rollback Center',
      category: 'Navigation',
      icon: ShieldCheck,
      run: () => onNavigateTab('audit')
    },
    {
      id: 'action-preview',
      title: 'Open Bulk Rename Utility Preview Modal',
      category: 'Action',
      icon: Eye,
      run: () => onOpenPreview()
    },
    {
      id: 'action-simulation',
      title: 'Toggle Simulation / Live Write Mode',
      category: 'Action',
      icon: ShieldCheck,
      run: () => onToggleSimulation()
    },
    {
      id: 'action-reset',
      title: 'Reset All 13 Rules to Clean State',
      category: 'Action',
      icon: RotateCcw,
      run: () => onResetRules()
    },
    ...builtInPresets.map(p => ({
      id: `preset-${p.id}`,
      title: `Apply Preset: ${p.name} (${p.description})`,
      category: 'Presets',
      icon: Sparkles,
      run: () => onSelectPreset(p)
    }))
  ];

  const filtered = actions.filter(a =>
    a.title.toLowerCase().includes(query.toLowerCase()) ||
    a.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl w-full max-w-xl overflow-hidden text-xs">
        {/* Search header */}
        <div className="p-3 border-b border-slate-800 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            placeholder="Type a command, rule, or preset..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none text-xs"
          />
          <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] text-slate-400 font-mono">ESC</kbd>
        </div>

        {/* Action list */}
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/40 p-1">
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-slate-500">No matching commands found.</div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-2.5 rounded hover:bg-slate-800 text-left transition group"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-indigo-400 group-hover:text-indigo-300" />
                    <span className="text-slate-200 group-hover:text-white font-medium">
                      {item.title}
                    </span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
