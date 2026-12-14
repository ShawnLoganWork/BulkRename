const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  openDirectoryDialog: () => ipcRenderer.invoke('dialog:openDirectory'),
  batchRenameFiles: (operations) => ipcRenderer.invoke('fs:batchRename', operations),
  readDirectory: (dirPath, recursive, maxDepth) => ipcRenderer.invoke('fs:readDirectory', dirPath, recursive, maxDepth)
});
