# RenameStudio

Desktop and web bulk file renaming app built with Electron, React, TypeScript, Vite, and Tailwind CSS.

## Features

- **13-module rename pipeline** (`src/core/renameEngine.ts`): RegEx, Name, Replace, Case (9 modes), Remove, Move/Copy Parts, Add, Auto Date, Append Folder, Numbering (Arabic, Roman, Alpha), Extension, Filters, and BIM / AEC naming (ISO 19650 / AIA).
- **Live diff & safety checks**: Character-level diff preview, same-folder collision detection, Windows illegal-character checks, and `MAX_PATH` (>255) warnings.
- **Simulation Mode & Audit Trail** (`src/core/undoManager.ts`): Dry-run validation by default; live mode renames files on disk via Electron IPC (`fs:batchRename`) with overwrite/swap-cycle protection, undo/redo (`Ctrl+Z` / `Ctrl+Y`), and per-batch rollback.
- **Isolated JavaScript Renamer** (`src/core/scriptRunner.ts`): Runs custom `rename(name, ext, file, index)` scripts inside a Web Worker with a timeout.
- **Preview screens**: Includes a local keyword-based AI Rule Synthesizer (`src/core/aiService.ts`) and a Workflow Automation preview (`src/components/workflow/WorkflowCanvas.tsx`).

## Scripts

```bash
npm install
npm run dev            # Start Vite web dev server (http://localhost:5173)
npm run electron:dev   # Start Vite + Electron desktop app
npm test               # Run Vitest unit tests
npm run build          # Type-check and build web bundle to dist/
npm run electron:build # Build desktop installers to release/
```

Windows-specific build targets are also available: `npm run build:portable`, `npm run build:msi`, `npm run build:nsis`.

## Docker (Web Hosting)

```bash
docker build -t renamestudio .
docker run -p 8080:80 renamestudio
```

> Note: Running in a browser uses the File System Access API (`showDirectoryPicker`) where supported; actual disk renames require the Electron desktop app.
