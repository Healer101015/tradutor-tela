let startX, startY;
const area = document.getElementById("area");
const stopButton = document.getElementById("stopButton");
const statusText = document.getElementById("status-text");
const resultadoWrapper = document.getElementById("resultado-wrapper");

// Botões da janela
const minimizeBtn = document.getElementById('minimize-btn');
const closeBtn = document.getElementById('close-btn');

let rectSelecionado = null;
let intervalo = null;

// --- NOVAS FUNÇÕES PARA CONTROLE DA JANELA ---
minimizeBtn.addEventListener('click', () => {
    window.electronAPI.send('minimize-window');
});

closeBtn.addEventListener('click', () => {
    window.electronAPI.send('close-window');
});
// ---------------------------------------------

function startTranslationLoop() {
    if (intervalo) clearInterval(intervalo);
    stopButton.style.display = "block";
    statusText.innerText = "Traduzindo...";

    const captureAndTranslate = async () => {
        if (!rectSelecionado) return;
        try {
            const traducao = await window.electronAPI.invoke("captura-e-traduz", rectSelecionado);

            // --- LÓGICA DE POSICIONAMENTO DA TRADUÇÃO ---
            resultadoWrapper.innerText = traducao || "Nenhum texto encontrado.";
            resultadoWrapper.style.left = `${rectSelecionado.x}px`;
            resultadoWrapper.style.top = `${rectSelecionado.y}px`;
            resultadoWrapper.style.width = `${rectSelecionado.width}px`; // Opcional: define a largura
            resultadoWrapper.style.display = 'block';

        } catch (error) {
            console.error("Erro durante a tradução:", error);
            statusText.innerText = "Erro ao traduzir.";
            stopTranslationLoop();
        }
    };

    captureAndTranslate();
    intervalo = setInterval(captureAndTranslate, 3000);
}

function stopTranslationLoop() {
    if (intervalo) {
        clearInterval(intervalo);
        intervalo = null;
    }
    stopButton.style.display = "none";
    resultadoWrapper.style.display = "none"; // Esconde o resultado
    statusText.innerText = "Tradução parada. Selecione uma nova área.";
}

stopButton.addEventListener("click", stopTranslationLoop);

document.addEventListener("mousedown", (e) => {
    // Ignora cliques nos botões
    if (e.target.tagName === 'BUTTON') return;

    stopTranslationLoop();
    startX = e.clientX;
    startY = e.clientY;
    area.style.left = startX + "px";
    area.style.top = startY + "px";
    area.style.width = "0px";
    area.style.height = "0px";
    area.style.display = "block";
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
        area.style.display = "none";

        rectSelecionado = {
            x: parseInt(area.style.left) || 0,
            y: parseInt(area.style.top) || 0,
            width: parseInt(area.style.width) || 0,
            height: parseInt(area.style.height) || 0
        };

        if (rectSelecionado.width > 5 && rectSelecionado.height > 5) {
            startTranslationLoop();
        } else {
            statusText.innerText = "Área inválida — selecione novamente!";
            rectSelecionado = null;
        }

        startX = undefined;
    }
});