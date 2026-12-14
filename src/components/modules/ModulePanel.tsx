import React from 'react';
import {
  RenameStudioRules,
  CaseConversionMode,
  NumberingType,
  DateSourceType,
  DateFormatType
} from '../../core/types';
import {
  Sliders,
  Type,
  Search,
  Trash2,
  Move,
  PlusCircle,
  Calendar,
  FolderPlus,
  Binary,
  FileType,
  Filter,
  FolderInput,
  Check
} from 'lucide-react';

interface ModulePanelProps {
  rules: RenameStudioRules;
  onChangeRules: (updater: (prev: RenameStudioRules) => RenameStudioRules) => void;
}

export const ModulePanel: React.FC<ModulePanelProps> = ({
  rules,
  onChangeRules
}) => {
  const updateRule = <K extends keyof RenameStudioRules>(
    key: K,
    patch: Partial<RenameStudioRules[K]>
  ) => {
    onChangeRules(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        ...patch
      }
    }));
  };

  return (
    <div className="h-64 bg-slate-900/95 border-t border-slate-800 overflow-y-auto p-2 select-none">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-2 text-xs">

        {/* 1. RegEx (1) */}
        <div className={`p-2 rounded border transition ${
          rules.regex.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Sliders className="w-3 h-3 text-indigo-400" />
              <span>RegEx (1)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.regex.enabled}
                onChange={e => updateRule('regex', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="text-[10px] text-slate-400 block">Match</label>
              <input
                type="text"
                placeholder="e.g. ^([A-Z]+)_(\d+)"
                value={rules.regex.match}
                onChange={e => updateRule('regex', { match: e.target.value, enabled: true })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block">Replace</label>
              <input
                type="text"
                placeholder="e.g. $1-$2"
                value={rules.regex.replace}
                onChange={e => updateRule('regex', { replace: e.target.value, enabled: true })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
            <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.regex.includeExt}
                  onChange={e => updateRule('regex', { includeExt: e.target.checked })}
                  className="dense-checkbox"
                />
                <span>Inc.Ext</span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.regex.caseSensitive}
                  onChange={e => updateRule('regex', { caseSensitive: e.target.checked })}
                  className="dense-checkbox"
                />
                <span>Case Match</span>
              </label>
            </div>
          </div>
        </div>

        {/* 2. File Name (2) */}
        <div className={`p-2 rounded border transition ${
          rules.name.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Type className="w-3 h-3 text-cyan-400" />
              <span>File Name (2)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.name.enabled}
                onChange={e => updateRule('name', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="text-[10px] text-slate-400 block">Mode</label>
              <select
                value={rules.name.mode}
                onChange={e => updateRule('name', { mode: e.target.value as any, enabled: true })}
                className="dense-input w-full"
              >
                <option value="keep">Keep Original</option>
                <option value="remove">Remove All</option>
                <option value="reverse">Reverse String</option>
                <option value="fixed">Fixed Name</option>
                <option value="trim">Trim Whitespace</option>
              </select>
            </div>
            {rules.name.mode === 'fixed' && (
              <div>
                <label className="text-[10px] text-slate-400 block">Fixed Name</label>
                <input
                  type="text"
                  placeholder="NewFixedFilename"
                  value={rules.name.fixedText}
                  onChange={e => updateRule('name', { fixedText: e.target.value, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
            )}
          </div>
        </div>

        {/* 3. Replace (3) */}
        <div className={`p-2 rounded border transition ${
          rules.replace.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Search className="w-3 h-3 text-amber-400" />
              <span>Replace (3)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.replace.enabled}
                onChange={e => updateRule('replace', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="text-[10px] text-slate-400 block">Replace</label>
              <input
                type="text"
                placeholder="Find text..."
                value={rules.replace.replace}
                onChange={e => updateRule('replace', { replace: e.target.value, enabled: true })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block">With</label>
              <input
                type="text"
                placeholder="Replace with..."
                value={rules.replace.withText}
                onChange={e => updateRule('replace', { withText: e.target.value, enabled: true })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
            <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.replace.matchCase}
                  onChange={e => updateRule('replace', { matchCase: e.target.checked })}
                  className="dense-checkbox"
                />
                <span>Match Case</span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.replace.firstOnly}
                  onChange={e => updateRule('replace', { firstOnly: e.target.checked })}
                  className="dense-checkbox"
                />
                <span>First Only</span>
              </label>
            </div>
          </div>
        </div>

        {/* 4. Case (4) */}
        <div className={`p-2 rounded border transition ${
          rules.caseRule.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Type className="w-3 h-3 text-emerald-400" />
              <span>Case (4)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.caseRule.enabled}
                onChange={e => updateRule('caseRule', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="text-[10px] text-slate-400 block">Conversion</label>
              <select
                value={rules.caseRule.mode}
                onChange={e => updateRule('caseRule', { mode: e.target.value as CaseConversionMode, enabled: true })}
                className="dense-input w-full"
              >
                <option value="none">Same (No change)</option>
                <option value="upper">UPPERCASE</option>
                <option value="lower">lowercase</option>
                <option value="title">Title Case</option>
                <option value="sentence">Sentence case</option>
                <option value="camel">camelCase</option>
                <option value="pascal">PascalCase</option>
                <option value="snake">snake_case</option>
                <option value="kebab">kebab-case</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block">Exceptions (comma separated)</label>
              <input
                type="text"
                placeholder="e.g. of, the, and"
                value={rules.caseRule.exceptions}
                onChange={e => updateRule('caseRule', { exceptions: e.target.value })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
          </div>
        </div>

        {/* 5. Remove (5) */}
        <div className={`p-2 rounded border transition ${
          rules.remove.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Trash2 className="w-3 h-3 text-rose-400" />
              <span>Remove (5)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.remove.enabled}
                onChange={e => updateRule('remove', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-slate-400 block">First n</label>
                <input
                  type="number"
                  min="0"
                  value={rules.remove.firstN}
                  onChange={e => updateRule('remove', { firstN: parseInt(e.target.value) || 0, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">Last n</label>
                <input
                  type="number"
                  min="0"
                  value={rules.remove.lastN}
                  onChange={e => updateRule('remove', { lastN: parseInt(e.target.value) || 0, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 pt-1">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.remove.removeDigits}
                  onChange={e => updateRule('remove', { removeDigits: e.target.checked, enabled: true })}
                  className="dense-checkbox"
                />
                <span>Digits</span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.remove.removeSymbols}
                  onChange={e => updateRule('remove', { removeSymbols: e.target.checked, enabled: true })}
                  className="dense-checkbox"
                />
                <span>Symbols</span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.remove.removeAccents}
                  onChange={e => updateRule('remove', { removeAccents: e.target.checked, enabled: true })}
                  className="dense-checkbox"
                />
                <span>Accents</span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.remove.trim}
                  onChange={e => updateRule('remove', { trim: e.target.checked, enabled: true })}
                  className="dense-checkbox"
                />
                <span>Trim Space</span>
              </label>
            </div>
          </div>
        </div>

        {/* 6. Move/Copy Parts (6) */}
        <div className={`p-2 rounded border transition ${
          rules.moveCopy.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Move className="w-3 h-3 text-purple-400" />
              <span>Move/Copy (6)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.moveCopy.enabled}
                onChange={e => updateRule('moveCopy', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-slate-400 block">Action</label>
                <select
                  value={rules.moveCopy.action}
                  onChange={e => updateRule('moveCopy', { action: e.target.value as any, enabled: true })}
                  className="dense-input w-full"
                >
                  <option value="none">None</option>
                  <option value="move">Move Part</option>
                  <option value="copy">Copy Part</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">Part #</label>
                <input
                  type="number"
                  min="1"
                  value={rules.moveCopy.partNum}
                  onChange={e => updateRule('moveCopy', { partNum: parseInt(e.target.value) || 1, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-slate-400 block">Delimiter</label>
                <input
                  type="text"
                  value={rules.moveCopy.delimiter}
                  onChange={e => updateRule('moveCopy', { delimiter: e.target.value, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">Target Pos</label>
                <input
                  type="number"
                  min="1"
                  value={rules.moveCopy.targetPos}
                  onChange={e => updateRule('moveCopy', { targetPos: parseInt(e.target.value) || 1, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 7. Add (7) */}
        <div className={`p-2 rounded border transition ${
          rules.add.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <PlusCircle className="w-3 h-3 text-cyan-400" />
              <span>Add (7)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.add.enabled}
                onChange={e => updateRule('add', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="text-[10px] text-slate-400 block">Prefix</label>
              <input
                type="text"
                placeholder="Prefix_"
                value={rules.add.prefix}
                onChange={e => updateRule('add', { prefix: e.target.value, enabled: true })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block">Suffix</label>
              <input
                type="text"
                placeholder="_Suffix"
                value={rules.add.suffix}
                onChange={e => updateRule('add', { suffix: e.target.value, enabled: true })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
            <div className="flex items-center pt-1 text-[10px] text-slate-400">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.add.wordSpace}
                  onChange={e => updateRule('add', { wordSpace: e.target.checked, enabled: true })}
                  className="dense-checkbox"
                />
                <span>Add Word Space</span>
              </label>
            </div>
          </div>
        </div>

        {/* 8. Auto Date (8) */}
        <div className={`p-2 rounded border transition ${
          rules.autoDate.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-orange-400" />
              <span>Auto Date (8)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.autoDate.enabled}
                onChange={e => updateRule('autoDate', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-slate-400 block">Mode</label>
                <select
                  value={rules.autoDate.mode}
                  onChange={e => updateRule('autoDate', { mode: e.target.value as any, enabled: true })}
                  className="dense-input w-full"
                >
                  <option value="none">None</option>
                  <option value="prefix">Prefix</option>
                  <option value="suffix">Suffix</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">Source</label>
                <select
                  value={rules.autoDate.source}
                  onChange={e => updateRule('autoDate', { source: e.target.value as DateSourceType, enabled: true })}
                  className="dense-input w-full"
                >
                  <option value="modified">Modified</option>
                  <option value="created">Created</option>
                  <option value="current">Current</option>
                  <option value="exif">EXIF Taken</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-slate-400 block">Format</label>
                <select
                  value={rules.autoDate.format}
                  onChange={e => updateRule('autoDate', { format: e.target.value as DateFormatType, enabled: true })}
                  className="dense-input w-full"
                >
                  <option value="YMD">YYYYMMDD</option>
                  <option value="ISO">YYYY-MM-DD</option>
                  <option value="DMY">DDMMYYYY</option>
                  <option value="MDY">MMDDYYYY</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">Separator</label>
                <input
                  type="text"
                  value={rules.autoDate.separator}
                  onChange={e => updateRule('autoDate', { separator: e.target.value, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 9. Append Folder Name (9) */}
        <div className={`p-2 rounded border transition ${
          rules.appendFolder.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <FolderPlus className="w-3 h-3 text-yellow-400" />
              <span>Folder (9)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.appendFolder.enabled}
                onChange={e => updateRule('appendFolder', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="text-[10px] text-slate-400 block">Mode</label>
              <select
                value={rules.appendFolder.mode}
                onChange={e => updateRule('appendFolder', { mode: e.target.value as any, enabled: true })}
                className="dense-input w-full"
              >
                <option value="none">None</option>
                <option value="prefix">Prefix Folder</option>
                <option value="suffix">Suffix Folder</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] text-slate-400 block">Separator</label>
              <input
                type="text"
                value={rules.appendFolder.separator}
                onChange={e => updateRule('appendFolder', { separator: e.target.value, enabled: true })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
          </div>
        </div>

        {/* 10. Numbering (10) */}
        <div className={`p-2 rounded border transition ${
          rules.numbering.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Binary className="w-3 h-3 text-teal-400" />
              <span>Numbering (10)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.numbering.enabled}
                onChange={e => updateRule('numbering', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label className="text-[10px] text-slate-400 block">Mode</label>
                <select
                  value={rules.numbering.mode}
                  onChange={e => updateRule('numbering', { mode: e.target.value as any, enabled: true })}
                  className="dense-input w-full"
                >
                  <option value="suffix">Suffix</option>
                  <option value="prefix">Prefix</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">Type</label>
                <select
                  value={rules.numbering.type}
                  onChange={e => updateRule('numbering', { type: e.target.value as NumberingType, enabled: true })}
                  className="dense-input w-full"
                >
                  <option value="arabic">Arabic (01)</option>
                  <option value="roman-upper">Roman (I, II)</option>
                  <option value="roman-lower">Roman (i, ii)</option>
                  <option value="alpha-upper">Alpha (A, B)</option>
                  <option value="alpha-lower">Alpha (a, b)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1">
              <div>
                <label className="text-[10px] text-slate-400 block">Start</label>
                <input
                  type="number"
                  value={rules.numbering.start}
                  onChange={e => updateRule('numbering', { start: parseInt(e.target.value) || 1, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">Pad</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={rules.numbering.pad}
                  onChange={e => updateRule('numbering', { pad: parseInt(e.target.value) || 1, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block">Sep</label>
                <input
                  type="text"
                  value={rules.numbering.separator}
                  onChange={e => updateRule('numbering', { separator: e.target.value, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 11. Extension (11) */}
        <div className={`p-2 rounded border transition ${
          rules.extension.enabled ? 'bg-slate-950/80 border-indigo-500/60 shadow-sm' : 'bg-slate-950/40 border-slate-800/80'
        }`}>
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <FileType className="w-3 h-3 text-pink-400" />
              <span>Extension (11)</span>
            </span>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={rules.extension.enabled}
                onChange={e => updateRule('extension', { enabled: e.target.checked })}
                className="dense-checkbox"
              />
              <span className="text-[10px] text-slate-400 font-mono">Active</span>
            </label>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="text-[10px] text-slate-400 block">Mode</label>
              <select
                value={rules.extension.mode}
                onChange={e => updateRule('extension', { mode: e.target.value as any, enabled: true })}
                className="dense-input w-full"
              >
                <option value="same">Same (Keep)</option>
                <option value="lower">lower (.ext)</option>
                <option value="upper">UPPER (.EXT)</option>
                <option value="fixed">Fixed Override</option>
                <option value="remove">Remove Ext</option>
              </select>
            </div>
            {rules.extension.mode === 'fixed' && (
              <div>
                <label className="text-[10px] text-slate-400 block">Fixed Extension</label>
                <input
                  type="text"
                  placeholder="pdf"
                  value={rules.extension.fixedExt}
                  onChange={e => updateRule('extension', { fixedExt: e.target.value, enabled: true })}
                  className="dense-input w-full font-mono text-[11px]"
                />
              </div>
            )}
          </div>
        </div>

        {/* 12. Filters (12) */}
        <div className="p-2 rounded border bg-slate-950/80 border-slate-700/80 shadow-sm">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60 mb-2">
            <span className="font-semibold text-slate-200 flex items-center gap-1">
              <Filter className="w-3 h-3 text-lime-400" />
              <span>Filters (12)</span>
            </span>
            <span className="text-[10px] text-lime-400 font-mono">Active</span>
          </div>
          <div className="space-y-1.5">
            <div>
              <label className="text-[10px] text-slate-400 block">Mask / Wildcard</label>
              <input
                type="text"
                value={rules.filters.mask}
                onChange={e => updateRule('filters', { mask: e.target.value })}
                className="dense-input w-full font-mono text-[11px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400 pt-1">
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.filters.includeFiles}
                  onChange={e => updateRule('filters', { includeFiles: e.target.checked })}
                  className="dense-checkbox"
                />
                <span>Files</span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rules.filters.includeFolders}
                  onChange={e => updateRule('filters', { includeFolders: e.target.checked })}
                  className="dense-checkbox"
                />
                <span>Folders</span>
              </label>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
