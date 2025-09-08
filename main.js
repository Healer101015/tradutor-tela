import { app, BrowserWindow, ipcMain } from "electron";
import screenshot from "screenshot-desktop";
import { extrairTexto } from "./ocr.js";
import { traduzirTexto } from "./translate.js";
import sharp from "sharp";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        transparent: true,
        frame: false,
        alwaysOnTop: true,
        fullscreen: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    mainWindow.loadFile("index.html");

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// --- NOVAS SEÇÕES ---
// Ouvinte para minimizar a janela
ipcMain.on('minimize-window', () => {
    mainWindow?.minimize();
});

// Ouvinte para fechar a janela
ipcMain.on('close-window', () => {
    mainWindow?.close();
});
// --- FIM DAS NOVAS SEÇÕES ---

app.on("ready", createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});

ipcMain.handle("captura-e-traduz", async (event, rect) => {
    try {
        if (!rect || rect.width <= 5 || rect.height <= 5) {
            return "Área de seleção muito pequena.";
        }

        const imgBuffer = await screenshot({ format: "png" });

        const croppedBuffer = await sharp(imgBuffer)
            .extract({
                left: Math.round(rect.x),
                top: Math.round(rect.y),
                width: Math.round(rect.width),
                height: Math.round(rect.height)
            })
            .toBuffer();

        const texto = await extrairTexto(croppedBuffer);
        if (!texto) {
            return "Nenhum texto detectado.";
        }

        const traducao = await traduzirTexto(texto);
        return traducao;
    } catch (err) {
        console.error("Erro no processo de captura e tradução:", err);
        return `Erro: ${err.message}`;
    }
});