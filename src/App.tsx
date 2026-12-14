import React, { useState, useMemo, useEffect } from 'react';
import {
  FileItem,
  RenameStudioRules,
  AuditRecord
} from './core/types';
import { initialRules, builtInPresets, RenamePreset } from './core/defaultRules';
import { mockProjectFiles } from './core/mockFileSystem';
import { evaluateBatch, JsOverrideMap } from './core/renameEngine';
import { runUserScriptBatch } from './core/scriptRunner';
import { UndoManager } from './core/undoManager';

import { TitleBar } from './components/layout/TitleBar';
import { TopToolbar } from './components/layout/TopToolbar';
import { LeftSidebar } from './components/layout/LeftSidebar';
import { ViewTabs, ViewTabType } from './components/layout/ViewTabs';
import { StatusBar } from './components/layout/StatusBar';

import { FileTable } from './components/preview/FileTable';
import { FileDetailDrawer } from './components/preview/FileDetailDrawer';
import { RenamePreviewModal } from './components/preview/RenamePreviewModal';
import { ModulePanel } from './components/modules/ModulePanel';
import { JavaScriptModule } from './components/modules/JavaScriptModule';
import { AIAssistantPanel } from './components/ai/AIAssistantPanel';
import { WorkflowCanvas } from './components/workflow/WorkflowCanvas';
import { AuditLogViewer } from './components/enterprise/AuditLogViewer';
import { CommandPalette } from './components/common/CommandPalette';

export function App() {
  const [files, setFiles] = useState<FileItem[]>(mockProjectFiles);
  const [rules, setRules] = useState<RenameStudioRules>(initialRules);
  const [selectedFileId, setSelectedFileId] = useState<string | undefined>(files[0]?.id);
  const [activeTab, setActiveTab] = useState<ViewTabType>('studio');
  const [isSimulationMode, setIsSimulationMode] = useState<boolean>(true);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState<boolean>(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('Ready');
  const [auditCount, setAuditCount] = useState<number>(0);
  const [jsOverrides, setJsOverrides] = useState<JsOverrideMap>({});

  // Base evaluation (modules 1-12 + BIM) without JS worker
  const baseProcessedFiles = useMemo(() => {
    return evaluateBatch(files, rules);
  }, [files, rules]);

  // Execute user JS in isolated Web Worker whenever JS module is enabled
  useEffect(() => {
    if (!rules.javascript.enabled || !rules.javascript.code.trim()) {
      setJsOverrides({});
      return;
    }

    let cancelled = false;
    const selectedInputs = baseProcessedFiles
      .filter(f => f.selected)
      .map((f, index) => ({
        id: f.id,
        name: f.newName,
        ext: f.newExtension,
        file: f,
        index
      }));

    runUserScriptBatch(rules.javascript.code, selectedInputs).then(({ results, compileError }) => {
      if (cancelled) return;
      const next: JsOverrideMap = {};
      for (const r of results) {
        next[r.id] = { name: r.name, error: r.error || compileError };
      }
      setJsOverrides(next);
    });

    return () => {
      cancelled = true;
    };
  }, [baseProcessedFiles, rules.javascript.enabled, rules.javascript.code]);

  // Final batch with JS worker results + collision & illegal char checks
  const processedFiles = useMemo(() => {
    if (!rules.javascript.enabled) return baseProcessedFiles;
    return evaluateBatch(files, rules, jsOverrides);
  }, [baseProcessedFiles, files, rules, jsOverrides]);

  // Derived counts
  const totalCount = processedFiles.length;
  const selectedCount = processedFiles.filter(f => f.selected).length;
  const modifiedCount = processedFiles.filter(f => f.selected && f.status === 'modified').length;
  const collisionCount = processedFiles.filter(f => f.status === 'collision').length;

  const activeSelectedFile = processedFiles.find(f => f.id === selectedFileId) || null;

  // Toggle selection
  const handleToggleSelect = (id: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, selected: !f.selected } : f));
  };

  const handleToggleSelectAll = (selected: boolean) => {
    setFiles(prev => prev.map(f => ({ ...f, selected })));
  };

  // Preset selection
  const handleSelectPreset = (preset: RenamePreset) => {
    setRules(prev => ({
      ...prev,
      ...preset.rules
    }));
    setStatusMessage(`Loaded Preset: ${preset.name}`);
  };

  // Reset rules
  const handleResetRules = () => {
    setRules(initialRules);
    setFiles(prev => prev.map(f => (f.aiSuggestedName ? { ...f, aiSuggestedName: undefined } : f)));
    setStatusMessage('All 13 rules modules reset to clean state.');
  };

  // Execute rename batch
  const handleExecuteRename = async () => {
    const errorCount = processedFiles.filter(f => f.selected && f.status === 'error').length;
    if (collisionCount > 0 || errorCount > 0) {
      alert('Cannot execute rename: Collisions or filename errors detected! Please resolve them first.');
      return;
    }

    const targets = processedFiles.filter(f => f.selected && f.status === 'modified');
    if (targets.length === 0) return;

    const batchId = Math.random().toString(36).substring(2, 7).toUpperCase();

    if (isSimulationMode) {
      const snap = UndoManager.recordBatch(
        batchId,
        'Lead Project Engineer (slogan)',
        targets,
        rules,
        'Simulated Batch Dry-Run'
      );
      setAuditCount(UndoManager.getAuditLogs().length);
      setStatusMessage(`Simulation Batch #${batchId} passed: ${snap.count} files verified without collision.`);
      alert(`Simulation Mode: Successfully validated ${snap.count} file rename transformations without modifying disk. Check Audit Trail to view ledger.`);
      return;
    }

    const buildNewPath = (f: FileItem) => {
      const sepIdx = Math.max(f.path.lastIndexOf('/'), f.path.lastIndexOf('\\'));
      const dir = sepIdx >= 0 ? f.path.slice(0, sepIdx + 1) : '';
      const fullNewName = f.newExtension ? `${f.newName}.${f.newExtension}` : f.newName;
      return dir + fullNewName;
    };

    let succeededIds: Set<string>;
    let failedErrors: string[] = [];

    if (window.electronAPI?.batchRenameFiles) {
      const operations = targets.map(f => ({
        id: f.id,
        oldPath: f.path,
        newPath: buildNewPath(f)
      }));
      const results = await window.electronAPI.batchRenameFiles(operations);
      succeededIds = new Set(results.filter(r => r.success).map(r => r.id));
      failedErrors = results.filter(r => !r.success).map(r => r.error || 'Rename failed');
    } else {
      succeededIds = new Set(targets.map(f => f.id));
    }

    const succeededTargets = targets.filter(f => succeededIds.has(f.id));
    if (succeededTargets.length === 0) {
      setStatusMessage(`Batch #${batchId} failed: ${failedErrors[0] || 'No files renamed.'}`);
      alert(`Rename failed: ${failedErrors.slice(0, 3).join('; ')}`);
      return;
    }

    const snap = UndoManager.recordBatch(
      batchId,
      'Lead Project Engineer (slogan)',
      succeededTargets,
      rules,
      'Committed Rename Batch'
    );
    setAuditCount(UndoManager.getAuditLogs().length);

    // Live rename: apply new names and paths to base state
    const updatedMap = new Map(succeededTargets.map(p => [p.id, p]));
    setFiles(prev => prev.map(f => {
      const updated = updatedMap.get(f.id);
      if (updated) {
        return {
          ...f,
          name: updated.newName,
          extension: updated.newExtension,
          path: buildNewPath(updated),
          aiSuggestedName: undefined,
          status: 'clean' as const,
          diffParts: []
        };
      }
      return f;
    }));

    setRules(initialRules);
    if (failedErrors.length > 0) {
      setStatusMessage(`Committed Batch #${batchId}: ${snap.count} renamed, ${failedErrors.length} failed.`);
      alert(`${snap.count} files renamed, ${failedErrors.length} failed: ${failedErrors.slice(0, 3).join('; ')}`);
    } else {
      setStatusMessage(`Committed Batch #${batchId}: ${snap.count} files renamed successfully!`);
    }
  };

  const applySnapshotDirection = async (snap: ReturnType<typeof UndoManager.popUndo>, direction: 'undo' | 'redo') => {
    if (!snap) return;
    const isSimulated = snap.description.startsWith('Simulated');
    if (!isSimulated) {
      const ops = snap.records.map(r => ({
        id: r.id,
        oldPath: direction === 'undo' ? r.newPath : r.originalPath,
        newPath: direction === 'undo' ? r.originalPath : r.newPath
      }));

      let succeededPaths = new Set(ops.map(o => o.oldPath));
      if (window.electronAPI?.batchRenameFiles && ops.length > 0) {
        const results = await window.electronAPI.batchRenameFiles(ops);
        const okIds = new Set(results.filter(r => r.success).map(r => r.id));
        succeededPaths = new Set(ops.filter(o => okIds.has(o.id)).map(o => o.oldPath));
      }

      const byCurrentPath = new Map(
        snap.records
          .filter(r => succeededPaths.has(direction === 'undo' ? r.newPath : r.originalPath))
          .map(r => [direction === 'undo' ? r.newPath : r.originalPath, r])
      );

      setFiles(prev => prev.map(f => {
        const rec = byCurrentPath.get(f.path);
        if (!rec) return f;
        const targetFullName = direction === 'undo' ? rec.originalName : rec.newName;
        const dotIdx = targetFullName.lastIndexOf('.');
        const nextName = dotIdx > 0 ? targetFullName.slice(0, dotIdx) : targetFullName;
        const nextExt = dotIdx > 0 ? targetFullName.slice(dotIdx + 1) : '';
        return {
          ...f,
          name: nextName,
          extension: nextExt,
          path: direction === 'undo' ? rec.originalPath : rec.newPath,
          status: 'clean' as const,
          diffParts: []
        };
      }));
    }

    setAuditCount(UndoManager.getAuditLogs().length);
    setStatusMessage(
      direction === 'undo'
        ? `Undid Batch #${snap.batchId} (${snap.count} operations reversed).`
        : `Redid Batch #${snap.batchId}.`
    );
  };

  // Undo / Redo
  const handleUndo = async () => {
    const snap = UndoManager.popUndo();
    await applySnapshotDirection(snap, 'undo');
  };

  const handleRedo = async () => {
    const snap = UndoManager.popRedo();
    await applySnapshotDirection(snap, 'redo');
  };

  const handleRollbackBatch = async (batchId: string) => {
    const snap = UndoManager.rollbackById(batchId);
    await applySnapshotDirection(snap, 'undo');
  };

  // Open real directory via Electron IPC or Web File System Access API
  const handleOpenFolder = async () => {
    try {
      const recursive = rules.filters.subfolders;
      const maxDepth = rules.filters.subfolderLevels;

      if (window.electronAPI?.openDirectoryDialog && window.electronAPI?.readDirectory) {
        const dirPath = await window.electronAPI.openDirectoryDialog();
        if (!dirPath) return;
        const entries = await window.electronAPI.readDirectory(dirPath, recursive, maxDepth);
        const loaded: FileItem[] = entries.map((e, idx) => ({
          id: `user-${Date.now()}-${idx}`,
          name: e.name,
          extension: e.extension,
          path: e.path,
          size: e.size,
          dateCreated: e.dateCreated,
          dateModified: e.dateModified,
          dateAccessed: e.dateAccessed,
          isDirectory: e.isDirectory,
          selected: true,
          newName: e.name,
          newExtension: e.extension,
          status: 'clean'
        }));
        setFiles(loaded);
        setSelectedFileId(loaded[0]?.id);
        setStatusMessage(`Loaded ${loaded.length} items from directory: ${dirPath}`);
        return;
      }

      if ('showDirectoryPicker' in window) {
        const dirHandle = await (window as any).showDirectoryPicker();
        const loaded: FileItem[] = [];
        let idx = 0;

        const walkBrowserDir = async (handle: any, prefix: string, depth: number) => {
          for await (const entry of handle.values()) {
            const entryPath = `${prefix}/${entry.name}`;
            if (entry.kind === 'file') {
              const f = await entry.getFile();
              const dotIdx = f.name.lastIndexOf('.');
              const base = dotIdx > 0 ? f.name.slice(0, dotIdx) : f.name;
              const ext = dotIdx > 0 ? f.name.slice(dotIdx + 1) : '';
              loaded.push({
                id: `user-${idx++}`,
                name: base,
                extension: ext,
                path: entryPath,
                size: f.size,
                dateCreated: new Date(f.lastModified).toISOString(),
                dateModified: new Date(f.lastModified).toISOString(),
                dateAccessed: new Date().toISOString(),
                isDirectory: false,
                selected: true,
                newName: base,
                newExtension: ext,
                status: 'clean'
              });
            } else if (entry.kind === 'directory') {
              loaded.push({
                id: `user-${idx++}`,
                name: entry.name,
                extension: '',
                path: entryPath,
                size: 0,
                dateCreated: new Date().toISOString(),
                dateModified: new Date().toISOString(),
                dateAccessed: new Date().toISOString(),
                isDirectory: true,
                selected: true,
                newName: entry.name,
                newExtension: '',
                status: 'clean'
              });
              if (recursive && (maxDepth <= 0 || depth < maxDepth)) {
                await walkBrowserDir(entry, entryPath, depth + 1);
              }
            }
          }
        };

        await walkBrowserDir(dirHandle, dirHandle.name, 1);
        if (loaded.length > 0) {
          setFiles(loaded);
          setSelectedFileId(loaded[0].id);
          setStatusMessage(`Loaded ${loaded.length} items from directory: ${dirHandle.name}`);
        }
      } else {
        alert('Web File System Access not supported in this browser environment. Using test fixtures or file upload.');
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error(err);
      }
    }
  };

  // Add files from file picker
  const handleAddFiles = (fileList: FileList) => {
    const loaded: FileItem[] = Array.from(fileList).map((f, i) => {
      const dotIdx = f.name.lastIndexOf('.');
      const base = dotIdx > 0 ? f.name.slice(0, dotIdx) : f.name;
      const ext = dotIdx > 0 ? f.name.slice(dotIdx + 1) : '';
      return {
        id: `upload-${Date.now()}-${i}`,
        name: base,
        extension: ext,
        path: `C:/Users/Uploads/${f.name}`,
        size: f.size,
        dateCreated: new Date(f.lastModified).toISOString(),
        dateModified: new Date(f.lastModified).toISOString(),
        dateAccessed: new Date().toISOString(),
        isDirectory: false,
        selected: true,
        newName: base,
        newExtension: ext,
        status: 'clean'
      };
    });
    setFiles(prev => [...prev, ...loaded]);
    setStatusMessage(`Added ${loaded.length} files to workspace.`);
  };

  // Load sample dataset
  const handleLoadDataset = (type: 'all' | 'bim' | 'photos' | 'invoices' | 'audio') => {
    if (type === 'all') {
      setFiles(mockProjectFiles);
    } else if (type === 'bim') {
      setFiles(mockProjectFiles.filter(f => f.tags?.includes('BIM')));
    } else if (type === 'photos') {
      setFiles(mockProjectFiles.filter(f => f.tags?.includes('Photo') || f.tags?.includes('Drone')));
    } else if (type === 'invoices') {
      setFiles(mockProjectFiles.filter(f => f.tags?.includes('Invoice') || f.tags?.includes('Legal')));
    } else if (type === 'audio') {
      setFiles(mockProjectFiles.filter(f => f.tags?.includes('Audio')));
    }
    setStatusMessage(`Loaded test suite: ${type.toUpperCase()}`);
  };

  // AI Rule application
  const handleApplyAiRules = (aiRules: Partial<RenameStudioRules>) => {
    setRules(prev => ({
      ...prev,
      ...aiRules
    }));
    setActiveTab('studio');
    setStatusMessage('AI synthesized rules transferred to Studio engine.');
  };

  const handleDirectApplyAiNames = (suggestions: { [fileId: string]: string }) => {
    setFiles(prev => prev.map(f => {
      if (suggestions[f.id]) {
        return {
          ...f,
          aiSuggestedName: suggestions[f.id]
        };
      }
      return f;
    }));
    setActiveTab('studio');
    setStatusMessage('AI direct mappings applied to staged batch.');
  };

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={`flex flex-col h-screen w-screen overflow-hidden ${isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      {/* 1. Title Bar */}
      <TitleBar
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        canUndo={UndoManager.canUndo()}
        canRedo={UndoManager.canRedo()}
        onUndo={handleUndo}
        onRedo={handleRedo}
        isSimulationMode={isSimulationMode}
        onToggleSimulation={() => setIsSimulationMode(!isSimulationMode)}
        isDarkMode={isDarkMode}
        onToggleTheme={() => setIsDarkMode(!isDarkMode)}
        onSelectPreset={handleSelectPreset}
        activeView={activeTab}
      />

      {/* 2. Top Toolbar */}
      <TopToolbar
        onOpenFolder={handleOpenFolder}
        onAddFiles={handleAddFiles}
        onLoadDataset={handleLoadDataset}
        onResetRules={handleResetRules}
        onOpenPreviewModal={() => setIsPreviewModalOpen(true)}
        onOpenAiAssistant={() => setActiveTab('ai')}
        onExecuteRename={handleExecuteRename}
        totalFiles={totalCount}
        selectedCount={selectedCount}
        modifiedCount={modifiedCount}
        collisionCount={collisionCount}
        isSimulationMode={isSimulationMode}
      />

      {/* 3. View Switcher Tabs */}
      <ViewTabs
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        auditCount={auditCount}
      />

      {/* 4. Main Body Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Explorer Sidebar */}
        <LeftSidebar
          onSelectCategory={handleLoadDataset}
          selectedCategory="all"
        />

        {/* Center Main Viewport */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {activeTab === 'studio' && (
            <>
              {/* Top half: High performance file table preview */}
              <FileTable
                files={processedFiles}
                onToggleSelect={handleToggleSelect}
                onToggleSelectAll={handleToggleSelectAll}
                onInspectFile={(f) => setSelectedFileId(f.id)}
                selectedFileId={selectedFileId}
              />

              {/* Bottom half: 13 Classic BRU Modules docking grid */}
              <ModulePanel
                rules={rules}
                onChangeRules={setRules}
              />
            </>
          )}

          {activeTab === 'ai' && (
            <AIAssistantPanel
              files={processedFiles}
              rules={rules}
              onApplyRules={handleApplyAiRules}
              onDirectApplyNames={handleDirectApplyAiNames}
            />
          )}

          {activeTab === 'workflow' && (
            <WorkflowCanvas />
          )}

          {activeTab === 'inspector' && (
            <div className="flex-1 flex overflow-hidden">
              <FileTable
                files={processedFiles}
                onToggleSelect={handleToggleSelect}
                onToggleSelectAll={handleToggleSelectAll}
                onInspectFile={(f) => setSelectedFileId(f.id)}
                selectedFileId={selectedFileId}
              />
              <FileDetailDrawer
                file={activeSelectedFile}
                onClose={() => {}}
              />
            </div>
          )}

          {activeTab === 'scripting' && (
            <div className="flex-1 flex overflow-hidden">
              <JavaScriptModule
                rules={rules}
                onChangeRules={setRules}
                sampleFile={activeSelectedFile || undefined}
              />
              <FileTable
                files={processedFiles}
                onToggleSelect={handleToggleSelect}
                onToggleSelectAll={handleToggleSelectAll}
                onInspectFile={(f) => setSelectedFileId(f.id)}
                selectedFileId={selectedFileId}
              />
            </div>
          )}

          {activeTab === 'audit' && (
            <AuditLogViewer
              onRollbackBatch={handleRollbackBatch}
            />
          )}
        </main>

        {/* Right Detail Drawer when in Studio mode and file selected */}
        {activeTab === 'studio' && activeSelectedFile && (
          <FileDetailDrawer
            file={activeSelectedFile}
            onClose={() => setSelectedFileId(undefined)}
          />
        )}
      </div>

      {/* 5. Status Bar */}
      <StatusBar
        totalFiles={totalCount}
        selectedCount={selectedCount}
        modifiedCount={modifiedCount}
        collisionCount={collisionCount}
        isSimulationMode={isSimulationMode}
        statusMessage={statusMessage}
      />

      {/* 6. Modals */}
      <RenamePreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        files={processedFiles}
        onExecuteRename={handleExecuteRename}
        isSimulationMode={isSimulationMode}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onSelectPreset={handleSelectPreset}
        onResetRules={handleResetRules}
        onToggleSimulation={() => setIsSimulationMode(!isSimulationMode)}
        onOpenPreview={() => setIsPreviewModalOpen(true)}
        onNavigateTab={setActiveTab}
      />
    </div>
  );
}

export default App;
