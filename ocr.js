import Tesseract from "tesseract.js";

export async function extrairTexto(imgBuffer) {
    try {
        const { data: { text } } = await Tesseract.recognize(imgBuffer, "eng");
        return text.trim();
    } catch (err) {
        console.error("Erro no OCR:", err);
        return "";
    }
}
