const path = require('node:path');
const {app, BrowserWindow, ipcMain, dialog} = require('electron');

function createWindow(){
    const win = new BrowserWindow({
        width: 460,
        height: 300,
        frame: false,
        transparent: true,
        resizable: false,
        webPreferences: {
        preload: path.join(__dirname, 'preload.cjs'),
        contextIsolation: true,
        nodeIntegration: false,

        },
     });
 win.loadURL('http://localhost:5173');
}

app.whenReady().then(() => {
    ipcMain.handle('dialog:select-folder', async () =>{
        const result = await dialog.showOpenDialog({
            properties: ['openDirectory'],
            });

        if(result.canceled){
            return null;
            }
        return result.filePaths[0];
    });
    createWindow();
    });

app.on('window-all-closed', () => {
       app.quit();
    });
