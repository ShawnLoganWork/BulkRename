const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'RenameStudio',
    backgroundColor: '#0a0d14',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Enable F12 or Ctrl+Shift+I to toggle DevTools
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) {
      mainWindow.webContents.toggleDevTools();
    }
  });

  const devUrl = 'http://localhost:5173';
  const isDev = process.argv.includes('--dev') || process.env.NODE_ENV === 'development';
  if (isDev && !app.isPackaged) {
    mainWindow.loadURL(devUrl);
  } else {
    const indexPath = path.join(__dirname, '../dist/index.html');
    mainWindow.loadFile(indexPath);
  }
}

app.whenReady().then(() => {
  createWindow();

  ipcMain.handle('dialog:openDirectory', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    return result.filePaths[0];
  });

  ipcMain.handle('fs:readDirectory', async (event, dirPath, recursive = false, maxDepth = 0) => {
    const results = [];
    const walk = (currentDir, depth) => {
      let entries;
      try {
        entries = fs.readdirSync(currentDir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);
        let stat;
        try {
          stat = fs.statSync(fullPath);
        } catch {
          continue;
        }
        const isDir = entry.isDirectory();
        const dotIdx = isDir ? -1 : entry.name.lastIndexOf('.');
        const name = dotIdx > 0 ? entry.name.slice(0, dotIdx) : entry.name;
        const extension = dotIdx > 0 ? entry.name.slice(dotIdx + 1) : '';
        results.push({
          name,
          extension,
          path: fullPath,
          size: isDir ? 0 : stat.size,
          dateCreated: (stat.birthtime || stat.mtime).toISOString(),
          dateModified: stat.mtime.toISOString(),
          dateAccessed: stat.atime.toISOString(),
          isDirectory: isDir
        });
        if (isDir && recursive && (maxDepth <= 0 || depth < maxDepth)) {
          walk(fullPath, depth + 1);
        }
      }
    };
    walk(dirPath, 1);
    return results;
  });

  ipcMain.handle('fs:batchRename', async (event, operations) => {
    const norm = (p) => (process.platform === 'win32' ? path.resolve(p).toLowerCase() : path.resolve(p));
    const oldSet = new Set(operations.map((op) => norm(op.oldPath)));
    const claimedTargets = new Set();
    const resultsMap = new Map();
    const validOps = [];

    for (const op of operations) {
      if (!op.oldPath || !op.newPath) {
        resultsMap.set(op.id, { id: op.id, success: false, error: 'Missing path' });
        continue;
      }
      if (op.oldPath === op.newPath) {
        resultsMap.set(op.id, { id: op.id, success: true });
        continue;
      }
      const targetNorm = norm(op.newPath);
      if (claimedTargets.has(targetNorm)) {
        resultsMap.set(op.id, { id: op.id, success: false, error: 'Duplicate destination in batch' });
        continue;
      }
      if (fs.existsSync(op.newPath) && !oldSet.has(targetNorm)) {
        resultsMap.set(op.id, { id: op.id, success: false, error: 'Destination already exists' });
        continue;
      }
      claimedTargets.add(targetNorm);
      validOps.push(op);
    }

    const needsTwoPass = validOps.some((op) => oldSet.has(norm(op.newPath)));
    if (needsTwoPass) {
      const staged = [];
      const stamp = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      for (let i = 0; i < validOps.length; i++) {
        const op = validOps[i];
        const tmpPath = path.join(path.dirname(op.oldPath), `.renamestudio_tmp_${stamp}_${i}_${path.basename(op.oldPath)}`);
        try {
          fs.renameSync(op.oldPath, tmpPath);
          staged.push({ op, tmpPath });
        } catch (err) {
          // Roll back any already-staged temp renames
          for (const s of staged) {
            try { fs.renameSync(s.tmpPath, s.op.oldPath); } catch { }
          }
          resultsMap.set(op.id, { id: op.id, success: false, error: err.message });
          for (const rem of validOps.slice(i + 1)) {
            resultsMap.set(rem.id, { id: rem.id, success: false, error: 'Aborted due to earlier staging failure' });
          }
          return operations.map((op) => resultsMap.get(op.id));
        }
      }
      for (const { op, tmpPath } of staged) {
        try {
          fs.renameSync(tmpPath, op.newPath);
          resultsMap.set(op.id, { id: op.id, success: true });
        } catch (err) {
          try { fs.renameSync(tmpPath, op.oldPath); } catch { }
          resultsMap.set(op.id, { id: op.id, success: false, error: err.message });
        }
      }
    } else {
      for (const op of validOps) {
        try {
          fs.renameSync(op.oldPath, op.newPath);
          resultsMap.set(op.id, { id: op.id, success: true });
        } catch (err) {
          resultsMap.set(op.id, { id: op.id, success: false, error: err.message });
        }
      }
    }

    return operations.map((op) => resultsMap.get(op.id));
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
