const { app, BrowserWindow, globalShortcut, ipcMain } = require('electron');
const path = require('path');

let mainWindow;
let overlayWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, 'public', 'app-icon.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs')
    },
    backgroundColor: '#050505',
    show: false
  });

  // Ocultar menú en todas las plataformas
  mainWindow.setMenuBarVisibility(false);

  // En desarrollo, carga desde Vite
  // En producción, carga desde dist
  const isDev = !app.isPackaged;
  
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }

  // Mostrar ventana cuando esté lista
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createOverlayWindow() {
  if (overlayWindow) {
    overlayWindow.show();
    overlayWindow.focus();
    return;
  }

  overlayWindow = new BrowserWindow({
    width: 400,
    height: 300,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs')
    },
    show: false
  });

  const isDev = !app.isPackaged;
  
  if (isDev) {
    overlayWindow.loadURL('http://localhost:5173/#overlay');
  } else {
    overlayWindow.loadFile(path.join(__dirname, 'dist', 'index.html'), { hash: 'overlay' });
  }

  overlayWindow.once('ready-to-show', () => {
    overlayWindow.show();
    overlayWindow.focus();
  });

  overlayWindow.on('closed', () => {
    overlayWindow = null;
  });

  overlayWindow.on('blur', () => {
    if (overlayWindow) {
      overlayWindow.hide();
    }
  });
}

app.whenReady().then(() => {
  createWindow();
  
  // Register global shortcut (Ctrl+Shift+D)
  const ret = globalShortcut.register('CommandOrControl+Shift+D', () => {
    createOverlayWindow();
  });

  if (!ret) {
    console.log('Registration failed');
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  // Unregister all shortcuts
  globalShortcut.unregisterAll();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handlers
ipcMain.on('close-overlay', () => {
  if (overlayWindow) {
    overlayWindow.hide();
  }
});

ipcMain.on('quick-mmr-change', (event, data) => {
  // Send to main window
  if (mainWindow) {
    mainWindow.webContents.send('quick-mmr-change', data);
  }
  // Close overlay
  if (overlayWindow) {
    overlayWindow.hide();
  }
});
