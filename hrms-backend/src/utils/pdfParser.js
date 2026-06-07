const { PDFParse } = require('pdf-parse');

/**
 * Extract plain text from a PDF buffer (pdf-parse v2 API).
 * Returns empty string if parsing fails.
 */
async function extractTextFromPDF(buffer) {
  if (!buffer || !buffer.length) return '';

  try {
    const data = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    const parser = new PDFParse({ data });
    const result = await parser.getText();
    await parser.destroy?.();
    return (result?.text || '').replace(/\s+/g, ' ').trim();
  } catch (err) {
    console.warn('PDF parse failed:', err.message);
    return '';
  }
}

module.exports = { extractTextFromPDF };
