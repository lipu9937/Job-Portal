/**
 * OCR hook for scanned / image-only PDFs.
 *
 * This starter does not bundle an OCR engine (they are large and need system
 * packages). When a PDF has no text layer, extraction reports `needs_ocr` and the
 * admin fills the draft in manually. To add OCR, install Tesseract or use a managed
 * OCR service and return the recognised text from this function.
 */
export async function runOcr(_filePath) {
  return '';
}
