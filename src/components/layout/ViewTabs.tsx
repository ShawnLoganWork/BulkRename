import React from 'react';
import {
  SlidersHorizontal,
  Sparkles,
  Workflow,
  FileSearch,
  ShieldCheck,
  Code2
} from 'lucide-react';

export type ViewTabType =
  | 'studio'
  | 'ai'
  | 'workflow'
  | 'inspector'
  | 'audit'
  | 'scripting';

interface ViewTabsProps {
  activeTab: ViewTabType;
  onChangeTab: (tab: ViewTabType) => void;
  auditCount: number;
}

export const ViewTabs: React.FC<ViewTabsProps> = ({
  activeTab,
  onChangeTab,
  auditCount
}) => {
  const tabs = [
    {
      id: 'studio' as ViewTabType,
      label: 'Classic Studio (BRU Engine)',
      icon: SlidersHorizontal,
      badge: '13 Modules'
    },
    {
      id: 'ai' as ViewTabType,
      label: 'AI Copilot & Rules',
      icon: Sparkles,
      badge: 'Gemini / Ollama'
    },
    {
      id: 'workflow' as ViewTabType,
      label: 'Workflow Automation',
      icon: Workflow,
      badge: 'Watchers'
    },
    {
      id: 'inspector' as ViewTabType,
      label: 'BIM, EXIF & Media Inspector',
      icon: FileSearch,
      badge: 'Metadata'
    },
    {
      id: 'scripting' as ViewTabType,
      label: 'JavaScript Sandbox',
      icon: Code2,
      badge: 'Code'
    },
    {
      id: 'audit' as ViewTabType,
      label: 'Audit & Rollback Journal',
      icon: ShieldCheck,
      badge: auditCount > 0 ? `${auditCount}` : undefined
    }
  ];

  return (
    <div className="h-9 bg-slate-900 border-b border-slate-800 px-3 flex items-center space-x-1 text-xs select-none">
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-t font-medium transition border-b-2 ${
              isActive
                ? 'bg-slate-950 text-indigo-300 border-indigo-500 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border-transparent'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span>{tab.label}</span>
            {tab.badge && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                isActive ? 'bg-indigo-500/25 text-indigo-300' : 'bg-slate-800 text-slate-500'
              }`}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
