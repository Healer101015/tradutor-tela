import { app, BrowserWindow, ipcMain, screen } from "electron";
import screenshot from "screenshot-desktop";
import { extrairTexto } from "./ocr.js";
import { traduzirTexto } from "./translate.js";
import sharp from "sharp";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let overlayWindow;
let controlWindow;

function createControlWindow() {
    controlWindow = new BrowserWindow({
        width: 300,
        height: 120,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        resizable: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        }
    });
    controlWindow.loadFile(path.join(__dirname, 'controls.html'));
}

function createOverlayWindow() {
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;

    overlayWindow = new BrowserWindow({
        width,
        height,
        x: 0,
        y: 0,
        transparent: true,
        frame: false,
        alwaysOnTop: true,
        skipTaskbar: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        }
    });
    overlayWindow.loadFile(path.join(__dirname, 'index.html'));
    overlayWindow.setIgnoreMouseEvents(true);
}

app.on("ready", () => {
    createControlWindow();
    createOverlayWindow();
});

ipcMain.on('close-app', () => app.quit());

ipcMain.handle("translate-screen", async () => {
    try {
        const imgBuffer = await screenshot({ format: "png" });

        const { width } = await sharp(imgBuffer).metadata();
        const RESIZE_FACTOR = 2; // Reduzido para 2x para um bom equilíbrio entre performance e precisão

        // Pipeline de processamento com normalização para contraste aprimorado
        const processedBuffer = await sharp(imgBuffer)
            .resize(width * RESIZE_FACTOR)
            .grayscale()
            .normalize() // Ajusta o contraste da imagem automaticamente
            .sharpen() // Aumenta a nitidez
            .toBuffer();

        const ocrResult = await extrairTexto(processedBuffer);

        if (!ocrResult.lines || ocrResult.lines.length === 0) return [];

        const urlRegex = /(\b(https?|ftp|file):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])|(\bwww\.[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])|(\b[-A-Z0-9]+(\.[A-Z]{2,})+)/ig;
        const filteredLines = ocrResult.lines.filter(line => {
            const text = line.text.trim();
            if (text.length < 2 || text.length > 100) return false; // Filtra textos muito curtos ou muito longos
            if (urlRegex.test(text)) return false;
            return true;
        });

        const translationPromises = filteredLines.map(async (line) => {
            const translatedText = await traduzirTexto(line.text);
            return {
                translatedText,
                bbox: {
                    x0: line.bbox.x0 / RESIZE_FACTOR,
                    y0: line.bbox.y0 / RESIZE_FACTOR,
                    x1: line.bbox.x1 / RESIZE_FACTOR,
                    y1: line.bbox.y1 / RESIZE_FACTOR,
                }
            };
        });

        return (await Promise.all(translationPromises)).filter(Boolean);

    } catch (err) {
        console.error("Erro no processo de tradução:", err);
        return []; // Retorna array vazio em caso de erro
    }
});

ipcMain.on('clear-translations', () => {
    overlayWindow.webContents.send('clear-overlays');
});

ipcMain.on('show-translations', (event, translatedLines) => {
    overlayWindow.webContents.send('draw-overlays', translatedLines);
});