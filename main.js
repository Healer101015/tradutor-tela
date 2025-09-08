import { app, BrowserWindow, ipcMain } from "electron";
import screenshot from "screenshot-desktop";
import { extrairTexto } from "./ocr.js";
import { traduzirTexto } from "./translate.js";
import sharp from "sharp";

let mainWindow;

app.on("ready", () => {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        transparent: true,
        frame: false,
        alwaysOnTop: true,
        resizable: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    mainWindow.loadFile("index.html");
    mainWindow.setIgnoreMouseEvents(false);
});

ipcMain.handle("captura-e-traduz", async (event, rect) => {
    try {
        if (!rect || rect.width <= 0 || rect.height <= 0) {
            return "Área inválida";
        }

        const img = await screenshot({ format: "png" });

        const bufferRecorte = await sharp(img)
            .extract({
                left: rect.x,
                top: rect.y,
                width: rect.width,
                height: rect.height
            })
            .toBuffer();

        const texto = await extrairTexto(bufferRecorte);
        if (!texto) return "Nenhum texto detectado";

        const traducao = await traduzirTexto(texto);
        return traducao;
    } catch (err) {
        console.error(err);
        return "Erro na captura/tradução";
    }
});
