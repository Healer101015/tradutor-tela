import translate from "google-translate-api-x";

export async function traduzirTexto(text) {
    try {
        const res = await translate(text, { from: "en", to: "pt" });
        return res.text;
    } catch (err) {
        console.error("Erro na tradução:", err);
        return "";
    }
}
