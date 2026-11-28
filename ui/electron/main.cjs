const path = require("node:path");
const { app, BrowserWindow, ipcMain, dialog } = require("electron");

function createWindow() {
  const splashedWindow = new BrowserWindow({
    width: 460,
    height: 300,
    frame: false,
    transparent: true,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    show: false,
    backgroundColor: "#020917",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  splashedWindow.loadURL("http://localhost:5173/#splash");
  mainWindow.loadURL("http://localhost:5173/");

  setTimeout(() => {
    if (!splashedWindow.isDestroyed()) {
      splashedWindow.close();
    }
    if (!mainWindow.isDestroyed()) {
      mainWindow.show();
    }
  }, 2800);
}

app.whenReady().then(() => {
  ipcMain.handle("dialog:select-folder", async () => {
    const result = await dialog.showOpenDialog({
      properties: ["openDirectory"],
    });

    if (result.canceled) {
      return null;
    }
    return result.filePaths[0];
  });
  createWindow();
});

app.on("window-all-closed", () => {
  app.quit();
});
