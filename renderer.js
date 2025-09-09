const overlayContainer = document.getElementById('overlay-container');

window.electronAPI.on('draw-overlays', (translatedLines) => {
    // Limpa as traduções antigas antes de desenhar as novas
    overlayContainer.innerHTML = '';

    if (!translatedLines || translatedLines.length === 0) {
        return; // Sai da função se não houver nada para traduzir
    }

    translatedLines.forEach(line => {
        const el = document.createElement('div');
        el.className = 'translated-line';
        el.innerText = line.translatedText;

        const { bbox } = line;
        const height = bbox.y1 - bbox.y0;
        const width = bbox.x1 - bbox.x0;

        // Define o tamanho e posição da caixa para cobrir o texto original
        el.style.left = `${bbox.x0}px`;
        el.style.top = `${bbox.y0}px`;
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;

        // Lógica de fonte corrigida e mais segura
        // Usa 70% da altura para uma fonte visivelmente menor e mais natural
        el.style.fontSize = `${height * 0.7}px`;
        el.style.lineHeight = `${height}px`; // Garante alinhamento vertical

        overlayContainer.appendChild(el);
    });
});

window.electronAPI.on('clear-overlays', () => {
    overlayContainer.innerHTML = '';
});