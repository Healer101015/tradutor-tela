const translateBtn = document.getElementById('translate-btn');
const clearBtn = document.getElementById('clear-btn');
const closeBtn = document.getElementById('close-btn');
const status = document.getElementById('status');

translateBtn.addEventListener('click', async () => {
    status.innerText = 'Traduzindo...';
    translateBtn.disabled = true;

    const translatedLines = await window.electronAPI.invoke('translate-screen');
    window.electronAPI.send('show-translations', translatedLines);

    status.innerText = 'Pronto para traduzir';
    translateBtn.disabled = false;
});

clearBtn.addEventListener('click', () => {
    window.electronAPI.send('clear-translations');
});

closeBtn.addEventListener('click', () => {
    window.electronAPI.send('close-app');
});