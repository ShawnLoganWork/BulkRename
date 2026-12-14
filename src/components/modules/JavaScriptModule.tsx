import React, { useState } from 'react';
import { RenameStudioRules, FileItem } from '../../core/types';
import { runUserScriptBatch } from '../../core/scriptRunner';
import { Code2, Play, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';

interface JavaScriptModuleProps {
  rules: RenameStudioRules;
  onChangeRules: (updater: (prev: RenameStudioRules) => RenameStudioRules) => void;
  sampleFile?: FileItem;
}

export const JavaScriptModule: React.FC<JavaScriptModuleProps> = ({
  rules,
  onChangeRules,
  sampleFile
}) => {
  const [testResult, setTestResult] = useState<{ output: string; error?: string } | null>(null);

  const sampleName = sampleFile ? sampleFile.name : 'Drawing_Rev3_Final_Preliminary';
  const sampleExt = sampleFile ? sampleFile.extension : 'dwg';

  const handleTestRun = async () => {
    const { results, compileError } = await runUserScriptBatch(
      rules.javascript.code,
      [{ id: 'sample', name: sampleName, ext: sampleExt, file: sampleFile || {}, index: 0 }],
      1000
    );
    const first = results[0];
    if (compileError || first?.error) {
      setTestResult({ output: '', error: compileError || first?.error });
    } else {
      setTestResult({ output: first ? first.name : sampleName });
    }
  };

  const resetTemplate = (tmpl: 'title' | 'clean' | 'date') => {
    let newCode = '';
    if (tmpl === 'title') {
      newCode = `// Title Case conversion with space separation
function rename(name, ext, file, index) {
  return name.toLowerCase().replace(/\\b\\w/g, c => c.toUpperCase()).replace(/[_-]/g, ' ');
}`;
    } else if (tmpl === 'clean') {
      newCode = `// Clean symbols and sanitize for web/cloud
function rename(name, ext, file, index) {
  return name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
}`;
    } else {
      newCode = `// Custom timestamp prefixing
function rename(name, ext, file, index) {
  const d = new Date();
  const dateStr = d.toISOString().slice(0, 10).replace(/-/g, '');
  return \`\${dateStr}_\${name}_\${String(index + 1).padStart(3, '0')}\`;
}`;
    }

    onChangeRules(prev => ({
      ...prev,
      javascript: {
        ...prev.javascript,
        code: newCode,
        enabled: true
      }
    }));
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 p-4 text-xs overflow-y-auto">
      {/* Header bar matching Image 1 */}
      <div className="bg-slate-800 border border-slate-700 rounded-t-lg p-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Code2 className="w-5 h-5 text-indigo-400" />
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">JavaScript Sandboxed Renamer</h2>
            <p className="text-[11px] text-slate-400">
              Execute arbitrary ECMAScript transformations with full access to metadata and file index
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <label className="flex items-center space-x-2 cursor-pointer bg-slate-900 px-3 py-1.5 rounded border border-slate-700">
            <input
              type="checkbox"
              checked={rules.javascript.enabled}
              onChange={e => onChangeRules(prev => ({
                ...prev,
                javascript: { ...prev.javascript, enabled: e.target.checked }
              }))}
              className="dense-checkbox"
            />
            <span className="font-semibold text-slate-200">Enable Scripting Engine</span>
          </label>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 bg-slate-900/90 border-x border-b border-slate-700 rounded-b-lg p-4 space-y-3 flex flex-col">
        {/* Quick templates */}
        <div className="flex items-center justify-between text-slate-400">
          <div className="flex items-center space-x-2">
            <span className="text-[11px]">Quick Script Templates:</span>
            <button
              onClick={() => resetTemplate('title')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded border border-slate-700 transition"
            >
              Title Case & Spaces
            </button>
            <button
              onClick={() => resetTemplate('clean')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded border border-slate-700 transition"
            >
              Web Sanitize
            </button>
            <button
              onClick={() => resetTemplate('date')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded border border-slate-700 transition"
            >
              Date & Pad Index
            </button>
          </div>

          <div className="text-[11px] font-mono text-slate-400">
            Scope: <span className="text-indigo-400">name</span>, <span className="text-cyan-400">ext</span>, <span className="text-emerald-400">file</span>, <span className="text-amber-400">index</span>
          </div>
        </div>

        {/* Code Area */}
        <div className="flex-1 min-h-[220px] relative">
          <textarea
            value={rules.javascript.code}
            onChange={e => onChangeRules(prev => ({
              ...prev,
              javascript: { ...prev.javascript, code: e.target.value }
            }))}
            className="w-full h-full min-h-[220px] bg-slate-950 font-mono text-indigo-200 p-3 rounded border border-slate-800 focus:border-indigo-500 focus:outline-none text-xs leading-relaxed"
            placeholder="function rename(name, ext, file, index) { ... return newName; }"
            spellCheck={false}
          />
        </div>

        {/* Interactive Test Runner */}
        <div className="p-3 bg-slate-950/80 rounded border border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={handleTestRun}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium shadow-sm transition"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Test on Sample File</span>
            </button>

            <span className="text-slate-400">Input:</span>
            <span className="font-mono text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              {sampleName}.{sampleExt}
            </span>
          </div>

          {testResult && (
            <div className="flex items-center space-x-2">
              <span className="text-slate-400">Result:</span>
              {testResult.error ? (
                <span className="flex items-center gap-1 font-mono text-rose-400 bg-rose-950/60 px-2.5 py-1 rounded border border-rose-800">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {testResult.error}
                </span>
              ) : (
                <span className="flex items-center gap-1 font-mono text-emerald-300 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {testResult.output}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
