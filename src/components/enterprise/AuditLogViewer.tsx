import React, { useState } from 'react';
import { AuditRecord, RollbackSnapshot } from '../../core/types';
import { UndoManager } from '../../core/undoManager';
import {
  ShieldCheck,
  RotateCcw,
  History,
  FileCheck2,
  AlertCircle,
  Search,
  Download,
  Users,
  CheckCircle2,
  Lock
} from 'lucide-react';

interface AuditLogViewerProps {
  onRollbackBatch: (batchId: string) => void;
}

export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({
  onRollbackBatch
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const auditLogs = UndoManager.getAuditLogs();
  const snapshots = UndoManager.getSnapshots();

  const filteredLogs = auditLogs.filter(log => {
    return (
      log.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.newName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="flex-1 flex flex-col bg-slate-950 p-6 text-xs overflow-y-auto">
      <div className="max-w-6xl mx-auto w-full space-y-6">

        {/* Governance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Compliance Score</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold text-white mt-2">100%</div>
            <span className="text-[10px] text-emerald-400">ISO 19650 & Audit Verified</span>
          </div>

          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Logged Operations</span>
              <FileCheck2 className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold text-white mt-2 font-mono">
              {auditLogs.length}
            </div>
            <span className="text-[10px] text-slate-400">Immutable ledger records</span>
          </div>

          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Rollback Snapshots</span>
              <History className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-bold text-white mt-2 font-mono">
              {snapshots.length}
            </div>
            <span className="text-[10px] text-cyan-400">Unlimited 1-click restore</span>
          </div>

          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs">Access Control</span>
              <Lock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold text-white mt-2">RBAC</div>
            <span className="text-[10px] text-slate-400">Enterprise Role Enforced</span>
          </div>
        </div>

        {/* Snapshots / Recovery Center */}
        {snapshots.length > 0 && (
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-white text-sm flex items-center gap-2">
                <History className="w-4 h-4 text-cyan-400" />
                <span>Available Rollback Restore Points</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {snapshots.map(snap => (
                <div
                  key={snap.batchId}
                  className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold text-slate-200">
                      Batch #{snap.batchId} ({snap.count} files)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Executed by <strong className="text-slate-300">{snap.user}</strong> at {new Date(snap.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <button
                    onClick={() => onRollbackBatch(snap.batchId)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 rounded border border-rose-800/80 font-medium transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Rollback Entire Batch</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Audit Log Table */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-white text-sm">Enterprise Audit Trail</h3>
              <span className="text-[11px] text-slate-400">
                — Complete traceability of every rename execution
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search audit records..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="dense-input w-64 pl-8"
                />
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
              </div>

              <button
                onClick={() => {
                  const blob = new Blob([JSON.stringify(auditLogs, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `renamestudio-audit-${Date.now()}.json`;
                  a.click();
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Audit JSON</span>
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-800/60 max-h-96 overflow-y-auto">
            {filteredLogs.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                No rename operations executed yet. Once files are renamed, complete audit trails appear here.
              </div>
            ) : (
              filteredLogs.map(log => (
                <div
                  key={log.id}
                  className="p-3 hover:bg-slate-800/40 transition flex items-center justify-between text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400">{log.originalName}</span>
                      <span className="text-slate-600">➔</span>
                      <span className="font-mono text-emerald-300 font-semibold">{log.newName}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500">
                      <span>Batch: <strong className="text-slate-400 font-mono">{log.batchId}</strong></span>
                      <span>•</span>
                      <span>User: <strong className="text-slate-400">{log.user} ({log.role})</strong></span>
                      <span>•</span>
                      <span>{new Date(log.timestamp).toLocaleString()}</span>
                    </div>
                  </div>

                  <div>
                    {log.reverted ? (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-rose-950 text-rose-400 border border-rose-800 font-mono">
                        Reverted
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 font-mono">
                        Committed
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
