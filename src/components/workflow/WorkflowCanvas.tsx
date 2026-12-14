import React, { useState } from 'react';
import {
  Workflow,
  Plus,
  Play,
  Pause,
  FolderSync,
  Clock,
  Cloud,
  ArrowRight,
  CheckCircle2,
  Trash2,
  Settings2,
  Sliders,
  Send
} from 'lucide-react';

interface WorkflowItem {
  id: string;
  name: string;
  triggerType: 'folder' | 'schedule' | 'cloud';
  triggerDetail: string;
  rulesSummary: string;
  actionSummary: string;
  active: boolean;
  executionsCount: number;
  lastRun: string;
}

export const WorkflowCanvas: React.FC = () => {
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([
    {
      id: 'wf-01',
      name: 'AEC BIM Ingestion Pipeline',
      triggerType: 'folder',
      triggerDetail: 'Watch folder: C:/Projects/Hospital_BIM/Incoming',
      rulesSummary: 'ISO 19650 Naming + Strip rev prefixes + Pad 4 digits',
      actionSummary: 'Move to /Coordination & Sync to SharePoint AEC Hub',
      active: true,
      executionsCount: 1428,
      lastRun: '12 minutes ago'
    },
    {
      id: 'wf-02',
      name: 'Site Photography Ingestion',
      triggerType: 'folder',
      triggerDetail: 'Watch folder: C:/Users/Pictures/SD_Card_DCIM',
      rulesSummary: 'EXIF Date Taken [YYYYMMDD] + Camera Model + Pad Sequence',
      actionSummary: 'Upload to AWS S3 Archive Bucket & Notify Slack #media',
      active: true,
      executionsCount: 3840,
      lastRun: '2 hours ago'
    },
    {
      id: 'wf-03',
      name: 'Nightly Invoice OCR & Standardizer',
      triggerType: 'schedule',
      triggerDetail: 'Cron: 0 2 * * * (Daily at 02:00 AM)',
      rulesSummary: 'OCR Text extract: Vendor + Invoice Number + Date',
      actionSummary: 'Archive to C:/Accounting/Processed_2026',
      active: false,
      executionsCount: 215,
      lastRun: 'Yesterday'
    }
  ]);

  const toggleWorkflow = (id: string) => {
    setWorkflows(prev => prev.map(w => w.id === id ? { ...w, active: !w.active } : w));
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 p-6 text-xs overflow-y-auto">
      <div className="max-w-5xl mx-auto w-full space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              <Workflow className="w-5 h-5 text-indigo-400" />
              <span>Workflow Automation & Folder Watchers</span>
              <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-amber-950/70 text-amber-300 border border-amber-700/60">
                Preview / Demo Only
              </span>
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">
              Event-driven background pipelines: When files arrive, rename automatically and sync to cloud
            </p>
          </div>

          <button
            onClick={() => {
              const newWf: WorkflowItem = {
                id: `wf-${Date.now()}`,
                name: 'New Automated Pipeline',
                triggerType: 'folder',
                triggerDetail: 'Watch folder: C:/Downloads/Batch',
                rulesSummary: 'Clean Web Slugs (kebab-case) + Lowercase Ext',
                actionSummary: 'Organize into date-based subfolders',
                active: true,
                executionsCount: 0,
                lastRun: 'Never'
              };
              setWorkflows([newWf, ...workflows]);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Automation Pipeline</span>
          </button>
        </div>

        {/* Visual Pipeline Cards */}
        <div className="space-y-4">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              className={`p-4 rounded-xl border transition ${
                wf.active
                  ? 'bg-slate-900/90 border-slate-700 shadow-lg'
                  : 'bg-slate-950/40 border-slate-800 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    wf.active ? 'bg-indigo-600/30 text-indigo-400 border border-indigo-500/40' : 'bg-slate-800 text-slate-500'
                  }`}>
                    <FolderSync className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm">{wf.name}</h3>
                    <div className="flex items-center gap-3 text-slate-400 text-[11px] mt-0.5">
                      <span>Processed: <strong className="text-slate-200 font-mono">{wf.executionsCount} files</strong></span>
                      <span>•</span>
                      <span>Last run: <strong className="text-slate-200">{wf.lastRun}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleWorkflow(wf.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded font-medium border text-xs transition ${
                      wf.active
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                  >
                    {wf.active ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{wf.active ? 'Active Watcher' : 'Paused'}</span>
                  </button>

                  <button
                    onClick={() => setWorkflows(workflows.filter(w => w.id !== wf.id))}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Visual Node Diagram */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
                {/* Node 1: Trigger */}
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-indigo-400 font-semibold text-[11px]">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Trigger
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase font-mono">{wf.triggerType}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] font-mono truncate" title={wf.triggerDetail}>
                    {wf.triggerDetail}
                  </p>
                </div>

                {/* Node 2: Transformation Rule */}
                <div className="p-3 bg-slate-950 rounded-lg border border-indigo-900/50 space-y-1">
                  <div className="flex items-center justify-between text-cyan-400 font-semibold text-[11px]">
                    <span className="flex items-center gap-1">
                      <Sliders className="w-3.5 h-3.5" /> Transformation
                    </span>
                    <span className="text-[10px] text-cyan-500/60 font-mono">13 Modules</span>
                  </div>
                  <p className="text-slate-300 text-[11px] font-mono truncate" title={wf.rulesSummary}>
                    {wf.rulesSummary}
                  </p>
                </div>

                {/* Node 3: Target Action & Cloud */}
                <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-emerald-400 font-semibold text-[11px]">
                    <span className="flex items-center gap-1">
                      <Cloud className="w-3.5 h-3.5" /> Destination & Sync
                    </span>
                    <span className="text-[10px] text-emerald-500/60 font-mono">Enterprise</span>
                  </div>
                  <p className="text-slate-300 text-[11px] font-mono truncate" title={wf.actionSummary}>
                    {wf.actionSummary}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
