const { app, BrowserWindow } = require('electron');
const path = require('path');
const { exec } = require('child_process');

let mainWindow;
let backendProcess; 

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    }
  });

  const isDev = !app.isPackaged;  // Check if app is packaged
  
  const startUrl = app.isPackaged
  ? `file://${path.join(__dirname, "frontend", "build", "index.html")}`.replace(/\\/g, "/")
  : "http://127.0.0.1:5000"; 

console.log("Waiting for backend to start...");

setTimeout(() => {
  mainWindow.loadURL(startUrl);
}, 5000);  // 5 seconds ka wait backend start hone ke liye

  // if (isDev) {
  //   mainWindow.webContents.openDevTools(); // Open DevTools only in dev mode
  // }

  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(() => {
  createWindow();


  const backendPath = app.isPackaged
  ? path.join(process.resourcesPath,  'index.js')
  : path.join(__dirname,  'index.js');


if (app.isPackaged) {
    backendProcess = exec(`node ${backendPath}`, (err, stdout, stderr) => {
        if (err) {
            console.error(`Error starting backend: ${err}`);
            return;
        }
        console.log(`Backend started: ${stdout}`);
    });
} else {
   
      backendProcess = exec('node index.js', (err, stdout, stderr) => {


        if (err) {
          console.error(`Error starting backend: ${err}`);
          return;
        }
        console.log(`Backend started: ${stdout}`);
      });
  
      backendProcess.stdout.on('data', (data) => console.log(`Backend: ${data}`));
      backendProcess.stderr.on('data', (data) => console.error(`Backend Error: ${data}`));
    }
  });

 


  

    
  app.commandLine.appendSwitch("ignore-certificate-errors");




app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (backendProcess) backendProcess.kill();
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
