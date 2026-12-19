import fs from 'fs/promises';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { parseRecruitmentText } from './parser.js';
import { runOcr } from '../ocr/ocr.js';

const MIN_TEXT_CHARS = 200; // below this we assume a scanned / image-only PDF

/**
 * Read a PDF from disk and return { status, text, fields }.
 * status: done | needs_ocr | failed
 */
export async function extractFromPdf(filePath) {
  try {
    const buffer = await fs.readFile(filePath);
    const parsed = await pdfParse(buffer);
    let text = (parsed.text || '').trim();

    if (text.length < MIN_TEXT_CHARS) {
      const ocrText = await runOcr(filePath);
      if (ocrText && ocrText.length >= MIN_TEXT_CHARS) text = ocrText;
      else return { status: 'needs_ocr', text, fields: parseRecruitmentText(text), pages: parsed.numpages };
    }

    return { status: 'done', text, fields: parseRecruitmentText(text), pages: parsed.numpages };
  } catch (err) {
    return { status: 'failed', text: '', fields: {}, error: err.message };
  }
}
