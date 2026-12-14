import React, { useState } from 'react';
import { FileItem, RenameStudioRules } from '../../core/types';
import { AIService, AISuggestionResponse } from '../../core/aiService';
import {
  Sparkles,
  Send,
  Cpu,
  Mic,
  CheckCircle2,
  SlidersHorizontal,
  Bot,
  Zap,
  Layers,
  ArrowRight
} from 'lucide-react';

interface AIAssistantPanelProps {
  files: FileItem[];
  rules: RenameStudioRules;
  onApplyRules: (newRules: Partial<RenameStudioRules>) => void;
  onDirectApplyNames: (suggestions: { [fileId: string]: string }) => void;
}

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  files,
  rules,
  onApplyRules,
  onDirectApplyNames
}) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [aiResult, setAiResult] = useState<AISuggestionResponse | null>(null);

  const examplePrompts = [
    'Rename all drawings according to company BIM standards (ISO 19650)',
    'Standardize all project photos with EXIF date taken and camera model',
    'Extract OCR vendor name and invoice number from accounting scans',
    'Prefix all files with project code PJM_',
    'Convert all filenames to web-friendly kebab-case'
  ];

  const handleRunAi = async (queryText?: string) => {
    const q = queryText || prompt;
    if (!q.trim()) return;
    setIsProcessing(true);

    try {
      const res = await AIService.processNaturalLanguageQuery(q, files);
      setAiResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-slate-950 p-6 text-xs overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full space-y-6">

        {/* AI Banner */}
        <div className="p-6 rounded-xl bg-gradient-to-r from-indigo-950/70 via-purple-950/50 to-slate-900 border border-indigo-800/40 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-500/30">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white flex items-center gap-2">
                  AI Rename Assistant & Rule Synthesizer
                </h1>
                <p className="text-slate-400 text-xs mt-0.5">
                  Natural language rule generation, document content analysis, BIM ISO 19650 auto-tagging, and EXIF intelligence
                </p>
              </div>
            </div>

            {/* Mode Badge */}
            <div className="flex items-center space-x-2 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-800">
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-amber-300 text-[11px] font-medium">
                Local Rule Synthesizer (Preview — no external AI API)
              </span>
            </div>
          </div>

          {/* Prompt Input Form */}
          <div className="mt-5 relative">
            <input
              type="text"
              placeholder="e.g. 'Standardize all drawings according to ISO 19650 standards' or 'Prefix with PJM_ and add 3-digit padding'..."
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleRunAi();
              }}
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-lg px-4 py-3 pl-10 pr-24 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-xs shadow-inner"
            />
            <Bot className="w-4 h-4 text-indigo-400 absolute left-3.5 top-3.5" />

            <div className="absolute right-2 top-2 flex items-center space-x-1.5">
              <button
                onClick={() => handleRunAi()}
                disabled={isProcessing || !prompt.trim()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded font-medium shadow transition"
              >
                {isProcessing ? (
                  <Zap className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Analyze</span>
              </button>
            </div>
          </div>

          {/* Preset Prompts Chips */}
          <div className="mt-3 flex items-center flex-wrap gap-1.5">
            <span className="text-[11px] text-slate-500">Suggested:</span>
            {examplePrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setPrompt(p);
                  handleRunAi(p);
                }}
                className="px-2.5 py-1 bg-slate-900/80 hover:bg-indigo-950/70 hover:text-indigo-200 text-slate-400 rounded-full border border-slate-800 hover:border-indigo-700/60 text-[11px] transition"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* AI Result Card */}
        {aiResult && (
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-700 space-y-4 shadow-lg animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-white text-sm">
                    {aiResult.interpretedIntent}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {aiResult.explanation}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Confidence</span>
                <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 rounded-full border border-emerald-800 font-mono font-bold">
                  {(aiResult.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>

            {/* Generated Rule Preview or File mapping */}
            {aiResult.fileSuggestions && (
              <div>
                <h4 className="font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Sample Generated Mappings:</span>
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {Object.entries(aiResult.fileSuggestions).map(([fileId, newName]) => {
                    const original = files.find(f => f.id === fileId);
                    return (
                      <div
                        key={fileId}
                        className="p-2 bg-slate-950 rounded border border-slate-800 text-[11px] space-y-0.5"
                      >
                        <div className="text-slate-400 truncate font-mono">
                          {original?.name}.{original?.extension}
                        </div>
                        <div className="text-emerald-300 font-mono font-medium truncate flex items-center gap-1">
                          <ArrowRight className="w-3 h-3 text-slate-600" />
                          <span>{newName}.{original?.extension}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action Buttons to commit AI suggestions */}
            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              {aiResult.generatedRules && (
                <button
                  onClick={() => onApplyRules(aiResult.generatedRules!)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-indigo-300 rounded-md font-medium border border-slate-700 transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Apply to 13 Studio Modules</span>
                </button>
              )}

              {aiResult.fileSuggestions && (
                <button
                  onClick={() => onDirectApplyNames(aiResult.fileSuggestions!)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md font-semibold shadow-md shadow-indigo-600/30 transition"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Apply Directly to Loaded Batch</span>
                </button>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
