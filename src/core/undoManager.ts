import { AuditRecord, RollbackSnapshot, FileItem, RenameStudioRules } from './types';
import { getDirPrefix } from './renameEngine';

export class UndoManager {
  private static snapshots: RollbackSnapshot[] = [];
  private static auditLogs: AuditRecord[] = [];
  private static undoStack: RollbackSnapshot[] = [];
  private static redoStack: RollbackSnapshot[] = [];

  static recordBatch(
    batchId: string,
    user: string,
    items: FileItem[],
    rules: RenameStudioRules,
    description: string = 'Bulk Rename Batch'
  ): RollbackSnapshot {
    const timestamp = new Date().toISOString();
    const records: AuditRecord[] = items
      .filter(f => f.status === 'modified' || f.status === 'renamed')
      .map(f => ({
        id: `rec-${Math.random().toString(36).substring(2, 9)}`,
        timestamp,
        batchId,
        user,
        role: 'Admin',
        originalPath: f.path,
        newPath: getDirPrefix(f.path) + (f.newExtension ? `${f.newName}.${f.newExtension}` : f.newName),
        originalName: f.extension ? `${f.name}.${f.extension}` : f.name,
        newName: f.newExtension ? `${f.newName}.${f.newExtension}` : f.newName,
        status: 'committed',
        rulesSnapshot: JSON.parse(JSON.stringify(rules)),
        reverted: false
      }));

    const snapshot: RollbackSnapshot = {
      batchId,
      timestamp,
      count: records.length,
      user,
      records,
      description
    };

    this.snapshots.unshift(snapshot);
    this.auditLogs.unshift(...records);
    this.undoStack.push(snapshot);
    this.redoStack = []; // clear redo on new action

    return snapshot;
  }

  static getSnapshots(): RollbackSnapshot[] {
    return [...this.snapshots];
  }

  static getAuditLogs(): AuditRecord[] {
    return [...this.auditLogs];
  }

  static canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  static canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  static popUndo(): RollbackSnapshot | null {
    if (!this.canUndo()) return null;
    const snap = this.undoStack.pop()!;
    this.redoStack.push(snap);
    // Mark records as reverted
    snap.records.forEach(r => {
      r.reverted = true;
      r.status = 'rolled_back';
    });
    return snap;
  }

  static rollbackById(batchId: string): RollbackSnapshot | null {
    const idx = this.undoStack.findIndex(s => s.batchId === batchId);
    if (idx === -1) return null;
    const [snap] = this.undoStack.splice(idx, 1);
    this.redoStack.push(snap);
    snap.records.forEach(r => {
      r.reverted = true;
      r.status = 'rolled_back';
    });
    return snap;
  }

  static popRedo(): RollbackSnapshot | null {
    if (!this.canRedo()) return null;
    const snap = this.redoStack.pop()!;
    this.undoStack.push(snap);
    snap.records.forEach(r => {
      r.reverted = false;
      r.status = 'committed';
    });
    return snap;
  }
}
