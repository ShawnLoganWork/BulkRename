import React from 'react';
import { FileItem } from '../../core/types';
import {
  X,
  Camera,
  Layers,
  Music,
  Video,
  FileText,
  MapPin,
  Calendar,
  HardDrive,
  Copy,
  Tag
} from 'lucide-react';

interface FileDetailDrawerProps {
  file: FileItem | null;
  onClose: () => void;
}

export const FileDetailDrawer: React.FC<FileDetailDrawerProps> = ({
  file,
  onClose
}) => {
  if (!file) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col h-full text-xs select-none shadow-xl z-20">
      {/* Drawer Header */}
      <div className="h-10 bg-slate-800/90 border-b border-slate-700 px-3 flex items-center justify-between">
        <span className="font-bold text-slate-100 flex items-center gap-1.5">
          <Tag className="w-3.5 h-3.5 text-indigo-400" />
          <span>Metadata Inspector</span>
        </span>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Basic File Info */}
        <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
          <div className="font-semibold text-slate-200 truncate" title={file.name}>
            {file.name}.{file.extension}
          </div>
          <div className="text-[11px] text-slate-400 space-y-1">
            <div className="flex justify-between">
              <span>Size:</span>
              <span className="font-mono text-slate-300">{(file.size / 1024).toFixed(1)} KB</span>
            </div>
            <div className="flex justify-between">
              <span>Extension:</span>
              <span className="font-mono text-slate-300">.{file.extension}</span>
            </div>
            <div className="flex justify-between">
              <span>Modified:</span>
              <span className="font-mono text-slate-300">{file.dateModified.split('T')[0]}</span>
            </div>
          </div>
        </div>

        {/* BIM & Engineering (ISO 19650) */}
        {file.metadata?.bim && (
          <div className="p-3 bg-slate-950 rounded-lg border border-purple-900/40 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-purple-300 text-[11px]">
              <Layers className="w-3.5 h-3.5" />
              <span>BIM ISO 19650 Metadata</span>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between border-b border-slate-800/60 pb-1">
                <span className="text-slate-400">Standard Code:</span>
                <span className="font-mono text-purple-200 font-medium">{file.metadata.bim.iso19650}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Project:</span>
                <span className="font-mono text-slate-200">{file.metadata.bim.projectNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Originator:</span>
                <span className="font-mono text-slate-200">{file.metadata.bim.originator}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Discipline:</span>
                <span className="font-mono text-slate-200">{file.metadata.bim.discipline}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Level:</span>
                <span className="font-mono text-slate-200">{file.metadata.bim.level}</span>
              </div>
            </div>
          </div>
        )}

        {/* Photo EXIF Metadata */}
        {file.metadata?.exif && (
          <div className="p-3 bg-slate-950 rounded-lg border border-emerald-900/40 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-emerald-300 text-[11px]">
              <Camera className="w-3.5 h-3.5" />
              <span>EXIF Camera & Sensor</span>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between border-b border-slate-800/60 pb-1">
                <span className="text-slate-400">Date Taken:</span>
                <span className="font-mono text-emerald-200">{file.metadata.exif.dateTaken?.replace('T', ' ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Camera:</span>
                <span className="font-mono text-slate-200">{file.metadata.exif.cameraModel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Lens:</span>
                <span className="font-mono text-slate-200 truncate max-w-[150px]">{file.metadata.exif.lens}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Aperture / ISO:</span>
                <span className="font-mono text-slate-200">{file.metadata.exif.fNumber} / ISO {file.metadata.exif.iso}</span>
              </div>
              {file.metadata.exif.gpsCoords && (
                <div className="flex justify-between">
                  <span className="text-slate-400">GPS:</span>
                  <span className="font-mono text-slate-200 text-[10px]">{file.metadata.exif.gpsCoords}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Audio ID3 Tags */}
        {file.metadata?.audio && (
          <div className="p-3 bg-slate-950 rounded-lg border border-pink-900/40 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-pink-300 text-[11px]">
              <Music className="w-3.5 h-3.5" />
              <span>Audio ID3 Tags</span>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Title:</span>
                <span className="font-mono text-pink-200 font-medium">{file.metadata.audio.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Artist:</span>
                <span className="font-mono text-slate-200">{file.metadata.audio.artist}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Album:</span>
                <span className="font-mono text-slate-200">{file.metadata.audio.album}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Track #:</span>
                <span className="font-mono text-slate-200">{file.metadata.audio.track}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Bitrate:</span>
                <span className="font-mono text-slate-200">{file.metadata.audio.bitrate}</span>
              </div>
            </div>
          </div>
        )}

        {/* Document OCR Intelligence */}
        {file.metadata?.doc && (
          <div className="p-3 bg-slate-950 rounded-lg border border-blue-900/40 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-blue-300 text-[11px]">
              <FileText className="w-3.5 h-3.5" />
              <span>OCR & Document Text</span>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Author:</span>
                <span className="font-mono text-slate-200">{file.metadata.doc.author}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Title:</span>
                <span className="font-mono text-slate-200">{file.metadata.doc.title}</span>
              </div>
              {file.metadata.doc.ocrSnippet && (
                <div className="mt-2 p-2 bg-slate-900 rounded border border-slate-800 text-[10px] text-slate-300 font-mono">
                  <div className="text-[9px] text-blue-400 uppercase font-semibold mb-1">OCR Extracted Text:</div>
                  "{file.metadata.doc.ocrSnippet}"
                </div>
              )}
            </div>
          </div>
        )}

        {/* Video Tags */}
        {file.metadata?.video && (
          <div className="p-3 bg-slate-950 rounded-lg border border-cyan-900/40 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-cyan-300 text-[11px]">
              <Video className="w-3.5 h-3.5" />
              <span>Video Metadata</span>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Resolution:</span>
                <span className="font-mono text-slate-200">{file.metadata.video.width} x {file.metadata.video.height}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Framerate:</span>
                <span className="font-mono text-slate-200">{file.metadata.video.fps} fps</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Codec:</span>
                <span className="font-mono text-slate-200">{file.metadata.video.codec}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
