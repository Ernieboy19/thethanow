// backend/src/utils/translator.js

/**
 * Translates text using the free MyMemory API.
 * @param {string} text - The text to translate.
 * @param {string} sourceLang - The source language code (e.g., 'en', 'xh', 'af').
 * @param {string} targetLang - The target language code (e.g., 'en', 'xh', 'af').
 * @returns {Promise<string>} The translated text.
 */
export async function translateText(text, sourceLang, targetLang) {
  if (sourceLang === targetLang) return text;

  try {
    const langpair = `${sourceLang}|${targetLang}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langpair}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.responseData && data.responseData.translatedText) {
      return data.responseData.translatedText;
    }
    return text; // Fallback to original text if translation fails
  } catch (error) {
    console.error("Translation error:", error);
    return text; // Fallback to original text on error
  }
}
