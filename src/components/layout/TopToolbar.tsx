import React, { useRef } from 'react';
import {
  FolderOpen,
  FilePlus2,
  RotateCcw,
  Eye,
  Sparkles,
  PlayCircle,
  Database,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface TopToolbarProps {
  onOpenFolder: () => void;
  onAddFiles: (files: FileList) => void;
  onLoadDataset: (type: 'all' | 'bim' | 'photos' | 'invoices' | 'audio') => void;
  onResetRules: () => void;
  onOpenPreviewModal: () => void;
  onOpenAiAssistant: () => void;
  onExecuteRename: () => void;
  totalFiles: number;
  selectedCount: number;
  modifiedCount: number;
  collisionCount: number;
  isSimulationMode: boolean;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  onOpenFolder,
  onAddFiles,
  onLoadDataset,
  onResetRules,
  onOpenPreviewModal,
  onOpenAiAssistant,
  onExecuteRename,
  totalFiles,
  selectedCount,
  modifiedCount,
  collisionCount,
  isSimulationMode
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(e.target.files);
    }
  };

  return (
    <div className="h-12 bg-slate-900/90 border-b border-slate-800 px-3 flex items-center justify-between text-xs backdrop-blur">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        multiple
        className="hidden"
      />

      {/* Left Action Buttons */}
      <div className="flex items-center space-x-2">
        <button
          onClick={onOpenFolder}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-md font-medium border border-slate-700/80 transition shadow-sm"
          title="Open a real local directory"
        >
          <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
          <span>Open Folder</span>
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-md font-medium border border-slate-700/80 transition shadow-sm"
          title="Add files from local drive"
        >
          <FilePlus2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Add Files</span>
        </button>

        {/* Load Sample Dataset dropdown */}
        <div className="flex items-center space-x-1 pl-2 border-l border-slate-800">
          <Database className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-slate-400 text-[11px]">Test Suite:</span>
          <select
            onChange={(e) => onLoadDataset(e.target.value as any)}
            className="dense-input bg-slate-800/80 border-slate-700 text-slate-200 py-1 text-[11px] rounded cursor-pointer"
            defaultValue="all"
          >
            <option value="all">Enterprise Multi-Discipline (All)</option>
            <option value="bim">BIM & Engineering (Revit, DWG, IFC)</option>
            <option value="photos">Photo Survey & EXIF (Sony, Canon)</option>
            <option value="invoices">Documents & Invoices (PDF, OCR)</option>
            <option value="audio">Music Masters & ID3 (MP3, FLAC)</option>
          </select>
        </div>

        <button
          onClick={onResetRules}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-md transition"
          title="Reset all 13 modules to default"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Rules</span>
        </button>
      </div>

      {/* Right Action Buttons */}
      <div className="flex items-center space-x-3">
        {/* Preview Modal Button (BRU style modal) */}
        <button
          onClick={onOpenPreviewModal}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-slate-200 rounded-md border border-slate-700 transition"
          title="Launch BRU Detailed Preview Dialog"
        >
          <Eye className="w-3.5 h-3.5 text-blue-400" />
          <span>Preview Window</span>
        </button>

        {/* AI Assistant Button */}
        <button
          onClick={onOpenAiAssistant}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-900/60 to-purple-900/60 hover:from-indigo-800/80 hover:to-purple-800/80 text-indigo-200 rounded-md border border-indigo-700/50 shadow-sm transition group"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 group-hover:rotate-12 transition-transform" />
          <span className="font-medium">AI Rename Copilot</span>
        </button>

        {/* Collision Warning Indicator */}
        {collisionCount > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-500/15 border border-rose-500/40 rounded text-rose-300 text-[11px] font-medium animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span>{collisionCount} Collision{collisionCount > 1 ? 's' : ''}!</span>
          </div>
        )}

        {/* Big Action Button: Rename Files */}
        <button
          onClick={onExecuteRename}
          disabled={modifiedCount === 0 || collisionCount > 0}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md font-semibold text-xs shadow-md transition ${
            collisionCount > 0
              ? 'bg-rose-950 text-rose-400 border border-rose-800 cursor-not-allowed'
              : modifiedCount === 0
              ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
              : isSimulationMode
              ? 'bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 text-white shadow-amber-500/20'
              : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white shadow-indigo-500/25'
          }`}
        >
          {isSimulationMode ? <PlayCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          <span>
            {isSimulationMode ? 'Simulate Rename' : 'Rename Batch'} ({modifiedCount})
          </span>
        </button>
      </div>
    </div>
  );
};
