import Tesseract from "tesseract.js";

/**
 * Extrai o texto e a geometria de cada linha de uma imagem.
 * @param {Buffer} imgBuffer - O buffer da imagem.
 * @returns {Promise<{fullText: string, lines: Array<{bbox: object, text: string}>}>}
 */
export async function extrairTexto(imgBuffer) {
    try {
        const { data } = await Tesseract.recognize(imgBuffer, "eng");

        const result = {
            fullText: data.text.trim(),
            lines: data.lines.map(line => ({
                bbox: line.bbox, // { x0, y0, x1, y1 }
                text: line.text.trim()
            }))
        };

        return result;
    } catch (err) {
        console.error("Erro no OCR:", err);
        return { fullText: "", lines: [] };
    }
}