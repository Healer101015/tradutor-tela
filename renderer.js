const { ipcRenderer } = require("electron");

let startX, startY;
const resultado = document.getElementById("resultado");
const area = document.getElementById("area");

let rectSelecionado = null;
let intervalo = null;

document.addEventListener("mousedown", (e) => {
    startX = e.clientX;
    startY = e.clientY;
    area.style.left = startX + "px";
    area.style.top = startY + "px";
    area.style.width = "0px";
    area.style.height = "0px";
});

document.addEventListener("mousemove", (e) => {
    if (startX !== undefined) {
        const width = e.clientX - startX;
        const height = e.clientY - startY;
        area.style.width = Math.abs(width) + "px";
        area.style.height = Math.abs(height) + "px";
        area.style.left = (width < 0 ? e.clientX : startX) + "px";
        area.style.top = (height < 0 ? e.clientY : startY) + "px";
    }
});

document.addEventListener("mouseup", async () => {
    if (startX !== undefined) {
        rectSelecionado = {
            x: parseInt(area.style.left) || 0,
            y: parseInt(area.style.top) || 0,
            width: parseInt(area.style.width) || 0,
            height: parseInt(area.style.height) || 0
        };

        if (rectSelecionado.width > 0 && rectSelecionado.height > 0) {
            resultado.innerText = "Área selecionada. Traduzindo em loop...";

            // Para loop antigo se já existir
            if (intervalo) clearInterval(intervalo);

            // Inicia loop de captura a cada 3 segundos
            intervalo = setInterval(async () => {
                const traducao = await ipcRenderer.invoke("captura-e-traduz", rectSelecionado);
                resultado.innerText = traducao;
            }, 3000);
        } else {
            resultado.innerText = "Área inválida — selecione novamente!";
        }

        startX = undefined;
    }
});
