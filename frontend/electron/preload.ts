import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  getApiUrl: () => ipcRenderer.invoke('get-api-url'),
});


