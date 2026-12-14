import React, { useState } from 'react';
import { FileItem } from '../../core/types';
import { X, Search, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface RenamePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: FileItem[];
  onExecuteRename: () => void;
  isSimulationMode: boolean;
}

export const RenamePreviewModal: React.FC<RenamePreviewModalProps> = ({
  isOpen,
  onClose,
  files,
  onExecuteRename,
  isSimulationMode
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  const modifiedFiles = files.filter(f => f.selected && (f.status === 'modified' || f.status === 'collision'));
  const filtered = modifiedFiles.filter(f => {
    const orig = f.extension ? `${f.name}.${f.extension}` : f.name;
    const dest = f.newExtension ? `${f.newName}.${f.newExtension}` : f.newName;
    return orig.toLowerCase().includes(searchTerm.toLowerCase()) || dest.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-lg shadow-2xl w-full max-w-5xl h-[80vh] flex flex-col overflow-hidden text-xs">
        {/* Modal Window Header */}
        <div className="h-10 bg-slate-800/90 border-b border-slate-700 px-4 flex items-center justify-between select-none">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-100 text-sm">Preview</span>
            <span className="text-[11px] text-slate-400">
              — Batch verification and collision sanity check
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Preview Table Header */}
        <div className="h-8 bg-slate-950 border-b border-slate-800 flex items-center px-4 font-semibold text-slate-400">
          <div className="w-[30%]">Current Name</div>
          <div className="w-[35%]">New Name</div>
          <div className="w-[15%]">Action</div>
          <div className="flex-1">Folder</div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50 bg-slate-950/60 p-1 font-mono">
          {filtered.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-500">
              {modifiedFiles.length === 0
                ? 'No files are currently slated for renaming. Enable one or more modules to stage changes.'
                : 'No files match your search filter.'}
            </div>
          ) : (
            filtered.map((file) => {
              const fullOrig = file.extension ? `${file.name}.${file.extension}` : file.name;
              const fullNew = file.newExtension ? `${file.newName}.${file.newExtension}` : file.newName;
              const folder = file.path.substring(0, file.path.lastIndexOf('/') + 1) || 'C:/...';

              return (
                <div
                  key={file.id}
                  className={`h-8 flex items-center px-3 hover:bg-slate-800/50 transition ${
                    file.status === 'collision' ? 'bg-rose-950/30' : ''
                  }`}
                >
                  <div className="w-[30%] text-slate-300 truncate pr-2" title={fullOrig}>
                    {fullOrig}
                  </div>
                  <div className="w-[35%] text-emerald-300 font-semibold truncate pr-2" title={fullNew}>
                    {fullNew}
                  </div>
                  <div className="w-[15%]">
                    {file.status === 'collision' ? (
                      <span className="inline-flex items-center gap-1 text-rose-400 text-[10px] font-sans font-medium">
                        <AlertTriangle className="w-3 h-3" /> Collision
                      </span>
                    ) : (
                      <span className="text-cyan-400 text-[10px] font-sans">Name Change</span>
                    )}
                  </div>
                  <div className="flex-1 text-slate-500 text-[11px] truncate" title={folder}>
                    {folder}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Bar: Total Count, Search, Action Buttons */}
        <div className="h-14 bg-slate-900 border-t border-slate-800 px-4 flex items-center justify-between select-none">
          <div className="flex items-center space-x-4">
            <span className="text-slate-300 font-medium">
              Total Count: <strong className="text-white font-mono">{filtered.length}</strong>
            </span>

            {/* Find Search Input */}
            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Find:</span>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filter preview list..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="dense-input w-48 pl-7 text-slate-200"
                />
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2 top-2" />
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-medium border border-slate-700 transition"
            >
              Close
            </button>
            <button
              onClick={() => {
                onExecuteRename();
                onClose();
              }}
              disabled={filtered.length === 0 || files.some(f => f.selected && (f.status === 'collision' || f.status === 'error'))}
              className={`flex items-center gap-1.5 px-5 py-1.5 rounded font-semibold text-white shadow-md transition ${
                isSimulationMode
                  ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-500/20'
                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/25'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {isSimulationMode ? <ShieldCheck className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{isSimulationMode ? 'Simulate All' : 'Commit Rename'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
