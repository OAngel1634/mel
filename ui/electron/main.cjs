const {app, BrowserWindow} = require('electron');

function createWindow(){
    const win = new BrowserWindow({
        width: 1000,
        height: 700,
        });
    win.loadURL('http://localhost:5173');
    }

app.whenReady().then(() => {
    createWindow();
    });

app.on('window-all-closed', () => {
    if(process.platform !== 'darwin'){
       app.quit();
        }
    });
