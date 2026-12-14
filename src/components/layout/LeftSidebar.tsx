import React, { useState } from 'react';
import {
  Folder,
  FolderTree,
  HardDrive,
  Cloud,
  FileCode,
  Layers,
  ChevronRight,
  ChevronDown,
  Workflow,
  History,
  CheckCircle2,
  FileText
} from 'lucide-react';

interface LeftSidebarProps {
  onSelectCategory: (category: 'all' | 'bim' | 'photos' | 'invoices' | 'audio') => void;
  selectedCategory: string;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  onSelectCategory,
  selectedCategory
}) => {
  const [drivesOpen, setDrivesOpen] = useState(true);
  const [cloudOpen, setCloudOpen] = useState(true);
  const [favoritesOpen, setFavoritesOpen] = useState(true);

  return (
    <aside className="w-60 bg-slate-950/80 border-r border-slate-800 flex flex-col text-xs select-none h-full overflow-y-auto">
      {/* Header */}
      <div className="p-3 border-b border-slate-800 flex items-center justify-between text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
        <div className="flex items-center gap-1.5">
          <FolderTree className="w-3.5 h-3.5 text-indigo-400" />
          <span>Explorer & Drives</span>
        </div>
      </div>

      <div className="p-2 space-y-4">
        {/* Drives Section */}
        <div>
          <button
            onClick={() => setDrivesOpen(!drivesOpen)}
            className="w-full flex items-center justify-between px-1.5 py-1 text-slate-400 hover:text-slate-200 text-[11px] font-semibold uppercase tracking-wider"
          >
            <span className="flex items-center gap-1">
              <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
              <span>Local Volumes</span>
            </span>
            {drivesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          {drivesOpen && (
            <div className="mt-1 space-y-0.5 pl-2">
              <button
                onClick={() => onSelectCategory('all')}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition ${
                  selectedCategory === 'all'
                    ? 'bg-indigo-600/20 text-indigo-300 font-medium border border-indigo-500/30'
                    : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                <span>OS Disk (C:)</span>
              </button>
              <button
                onClick={() => onSelectCategory('bim')}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition ${
                  selectedCategory === 'bim'
                    ? 'bg-indigo-600/20 text-indigo-300 font-medium border border-indigo-500/30'
                    : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                <Folder className="w-3.5 h-3.5 text-amber-400" />
                <span>C:/Projects/Hospital_BIM</span>
              </button>
              <button
                onClick={() => onSelectCategory('photos')}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left transition ${
                  selectedCategory === 'photos'
                    ? 'bg-indigo-600/20 text-indigo-300 font-medium border border-indigo-500/30'
                    : 'text-slate-300 hover:bg-slate-900'
                }`}
              >
                <Folder className="w-3.5 h-3.5 text-blue-400" />
                <span>C:/Users/Pictures/Survey</span>
              </button>
            </div>
          )}
        </div>

        {/* Cloud Storage Integration */}
        <div>
          <button
            onClick={() => setCloudOpen(!cloudOpen)}
            className="w-full flex items-center justify-between px-1.5 py-1 text-slate-400 hover:text-slate-200 text-[11px] font-semibold uppercase tracking-wider"
          >
            <span className="flex items-center gap-1">
              <Cloud className="w-3.5 h-3.5 text-indigo-400" />
              <span>Cloud Storage</span>
            </span>
            {cloudOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          {cloudOpen && (
            <div className="mt-1 space-y-0.5 pl-2">
              <div className="flex items-center justify-between px-2 py-1.5 rounded text-slate-300 hover:bg-slate-900 cursor-pointer">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>SharePoint AEC Hub</span>
                </span>
                <span className="text-[10px] text-slate-500">Sync</span>
              </div>
              <div className="flex items-center justify-between px-2 py-1.5 rounded text-slate-300 hover:bg-slate-900 cursor-pointer">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>OneDrive Corporate</span>
                </span>
                <span className="text-[10px] text-slate-500">Sync</span>
              </div>
              <div className="flex items-center justify-between px-2 py-1.5 rounded text-slate-300 hover:bg-slate-900 cursor-pointer">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                  <span>AWS S3 Engineering</span>
                </span>
                <span className="text-[10px] text-slate-500">Direct</span>
              </div>
              <div className="flex items-center justify-between px-2 py-1.5 rounded text-slate-300 hover:bg-slate-900 cursor-pointer">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  <span>Google Drive Enterprise</span>
                </span>
                <span className="text-[10px] text-slate-500">Sync</span>
              </div>
            </div>
          )}
        </div>

        {/* Workflows & Automation */}
        <div>
          <button
            onClick={() => setFavoritesOpen(!favoritesOpen)}
            className="w-full flex items-center justify-between px-1.5 py-1 text-slate-400 hover:text-slate-200 text-[11px] font-semibold uppercase tracking-wider"
          >
            <span className="flex items-center gap-1">
              <Workflow className="w-3.5 h-3.5 text-purple-400" />
              <span>Active Watchers</span>
            </span>
            {favoritesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </button>

          {favoritesOpen && (
            <div className="mt-1 space-y-1 pl-2">
              <div className="p-2 bg-slate-900/90 rounded border border-slate-800 text-[11px] space-y-1">
                <div className="flex items-center justify-between text-indigo-300 font-medium">
                  <span>BIM Ingestion Watcher</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Folder: /Hospital_BIM/Incoming
                </div>
                <div className="text-[10px] text-slate-500">
                  Action: Auto-ISO 19650 Rename
                </div>
              </div>

              <div className="p-2 bg-slate-900/90 rounded border border-slate-800 text-[11px] space-y-1">
                <div className="flex items-center justify-between text-indigo-300 font-medium">
                  <span>Nightly Invoice OCR</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Schedule: 02:00 AM Daily
                </div>
                <div className="text-[10px] text-slate-500">
                  Action: Extract Vendor + Date
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
