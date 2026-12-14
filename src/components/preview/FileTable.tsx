import React from 'react';
import {
  FileItem,
  DiffPart
} from '../../core/types';
import {
  FileText,
  FileCode,
  Image as ImageIcon,
  Music,
  Video,
  Box,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Folder,
  Layers,
  Info
} from 'lucide-react';

interface FileTableProps {
  files: FileItem[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: (selected: boolean) => void;
  onInspectFile: (file: FileItem) => void;
  selectedFileId?: string;
}

// Render Diff with colored badges
const RenderDiff: React.FC<{ parts?: DiffPart[]; fallback: string }> = ({ parts, fallback }) => {
  if (!parts || parts.length === 0) {
    return <span>{fallback}</span>;
  }

  return (
    <span className="font-mono text-xs inline-flex items-center flex-wrap gap-0.5">
      {parts.map((p, idx) => {
        if (p.type === 'unchanged') {
          return <span key={idx} className="text-slate-300">{p.text}</span>;
        }
        if (p.type === 'removed') {
          return (
            <span
              key={idx}
              className="bg-rose-950/70 text-rose-400 line-through px-1 rounded border border-rose-800/60 font-medium"
            >
              {p.text}
            </span>
          );
        }
        if (p.type === 'added') {
          return (
            <span
              key={idx}
              className="bg-emerald-950/70 text-emerald-300 px-1 rounded border border-emerald-700/60 font-semibold shadow-xs"
            >
              {p.text}
            </span>
          );
        }
        return null;
      })}
    </span>
  );
};

export const FileTable: React.FC<FileTableProps> = ({
  files,
  onToggleSelect,
  onToggleSelectAll,
  onInspectFile,
  selectedFileId
}) => {
  const allSelected = files.length > 0 && files.every(f => f.selected);
  const someSelected = files.some(f => f.selected);

  const getFileIcon = (file: FileItem) => {
    if (file.isDirectory) return <Folder className="w-4 h-4 text-amber-400" />;
    const ext = file.extension.toLowerCase();
    if (['dwg', 'rvt', 'nwd', 'ifc'].includes(ext)) return <Box className="w-4 h-4 text-purple-400" />;
    if (['jpg', 'jpeg', 'png', 'tiff', 'heic', 'webp'].includes(ext)) return <ImageIcon className="w-4 h-4 text-emerald-400" />;
    if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) return <Music className="w-4 h-4 text-pink-400" />;
    if (['mov', 'mp4', 'mkv', 'avi'].includes(ext)) return <Video className="w-4 h-4 text-cyan-400" />;
    if (['pdf', 'docx', 'xlsx', 'txt'].includes(ext)) return <FileText className="w-4 h-4 text-blue-400" />;
    return <FileCode className="w-4 h-4 text-slate-400" />;
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden text-xs">
      {/* Table Header */}
      <div className="h-8 bg-slate-900 border-b border-slate-800 flex items-center px-3 font-semibold text-slate-400 select-none">
        <div className="w-8 flex items-center justify-center">
          <input
            type="checkbox"
            checked={allSelected}
            ref={el => {
              if (el) el.indeterminate = !allSelected && someSelected;
            }}
            onChange={(e) => onToggleSelectAll(e.target.checked)}
            className="dense-checkbox rounded cursor-pointer"
          />
        </div>
        <div className="w-8 flex items-center justify-center">Type</div>
        <div className="w-[30%] px-2">Original Filename</div>
        <div className="w-[35%] px-2">New Transformed Filename</div>
        <div className="w-24 px-2">Status</div>
        <div className="w-16 px-2 text-right">Size</div>
        <div className="w-28 px-2">Date Modified</div>
        <div className="flex-1 px-2 text-right">Metadata / Actions</div>
      </div>

      {/* Table Body */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
        {files.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-500 space-y-2">
            <Layers className="w-8 h-8 text-slate-600" />
            <p className="font-medium text-slate-400">No files loaded in current workspace</p>
            <p className="text-xs text-slate-500">Click "Open Folder", "Add Files", or select a Test Suite above</p>
          </div>
        ) : (
          files.map((file) => {
            const isSelectedRow = file.id === selectedFileId;
            const fullOriginal = file.extension ? `${file.name}.${file.extension}` : file.name;
            const fullNew = file.newExtension ? `${file.newName}.${file.newExtension}` : file.newName;
            const isModified = file.status === 'modified';
            const isCollision = file.status === 'collision';
            const isError = file.status === 'error';

            return (
              <div
                key={file.id}
                onClick={() => onInspectFile(file)}
                className={`h-9 flex items-center px-3 transition cursor-pointer group ${
                  isSelectedRow
                    ? 'bg-indigo-950/40 border-l-2 border-indigo-500'
                    : file.selected
                    ? 'hover:bg-slate-900/60'
                    : 'opacity-40 hover:opacity-75 bg-slate-950'
                } ${isCollision ? 'bg-rose-950/20' : ''}`}
              >
                {/* Select Checkbox */}
                <div
                  className="w-8 flex items-center justify-center"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSelect(file.id);
                  }}
                >
                  <input
                    type="checkbox"
                    checked={file.selected}
                    onChange={() => {}}
                    className="dense-checkbox rounded cursor-pointer"
                  />
                </div>

                {/* File Icon */}
                <div className="w-8 flex items-center justify-center">
                  {getFileIcon(file)}
                </div>

                {/* Original Name */}
                <div className="w-[30%] px-2 font-mono text-slate-300 truncate" title={fullOriginal}>
                  {fullOriginal}
                </div>

                {/* New Transformed Name with Diff */}
                <div className="w-[35%] px-2 truncate" title={fullNew}>
                  {isModified ? (
                    <RenderDiff parts={file.diffParts} fallback={fullNew} />
                  ) : (
                    <span className="font-mono text-slate-400">{fullOriginal}</span>
                  )}
                </div>

                {/* Status Badge */}
                <div className="w-24 px-2">
                  {isCollision ? (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Collision</span>
                    </span>
                  ) : isError ? (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                      <AlertTriangle className="w-3 h-3" />
                      <span>Error</span>
                    </span>
                  ) : isModified ? (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Ready</span>
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded text-[10px] text-slate-500 bg-slate-900 border border-slate-800">
                      Unchanged
                    </span>
                  )}
                </div>

                {/* Size */}
                <div className="w-16 px-2 text-right text-slate-400 font-mono text-[11px]">
                  {formatBytes(file.size)}
                </div>

                {/* Date Modified */}
                <div className="w-28 px-2 text-slate-400 text-[11px] font-mono truncate">
                  {file.dateModified.split('T')[0]}
                </div>

                {/* Metadata tags & inspect button */}
                <div className="flex-1 px-2 flex items-center justify-end space-x-1.5">
                  {file.metadata?.bim && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-purple-900/40 text-purple-300 border border-purple-700/50 font-mono">
                      BIM ISO
                    </span>
                  )}
                  {file.metadata?.exif && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-900/40 text-emerald-300 border border-emerald-700/50 font-mono">
                      EXIF
                    </span>
                  )}
                  {file.metadata?.audio && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-pink-900/40 text-pink-300 border border-pink-700/50 font-mono">
                      ID3
                    </span>
                  )}
                  {file.metadata?.doc?.ocrSnippet && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-blue-900/40 text-blue-300 border border-blue-700/50 font-mono">
                      OCR
                    </span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspectFile(file);
                    }}
                    className="p-1 text-slate-500 hover:text-slate-200 hover:bg-slate-800 rounded opacity-0 group-hover:opacity-100 transition"
                    title="Inspect deep metadata"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Warning Bar if collision exists */}
      {files.some(f => f.status === 'collision') && (
        <div className="p-2 bg-rose-950/80 border-t border-rose-800/80 flex items-center justify-between text-rose-200 px-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <span className="font-semibold">Rename Collision Detected!</span>
            <span className="text-rose-300 text-[11px]">
              Multiple files will map to the identical destination name. Please add numbering (10) or prefix/suffix (7) to resolve duplicate targets.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
