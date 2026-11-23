const{ contextBridge, ipcRenderer} = require('electron');

contextBridge.exposeInMainWorld('melApi', {
        selectFolder: () => ipcRenderer.invoke('dialog:select-folder'),
    });