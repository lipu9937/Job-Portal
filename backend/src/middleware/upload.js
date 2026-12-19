import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { env } from '../config/env.js';
import { HttpError } from '../utils/helpers.js';

const pdfDir = path.join(env.uploadsDir, 'pdfs');
const adDir = path.join(env.uploadsDir, 'ads');
[pdfDir, adDir].forEach((d) => fs.mkdirSync(d, { recursive: true }));

const limits = { fileSize: env.maxUploadMb * 1024 * 1024, files: 1 };

function makeStorage(dir, ext) {
  return multer.diskStorage({
    destination: dir,
    // Never trust the client's file name: generate our own.
    filename: (_req, _file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`),
  });
}

export const uploadPdf = multer({
  storage: makeStorage(pdfDir, '.pdf'),
  limits,
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'application/pdf') return cb(new HttpError(400, 'Only PDF files are allowed'));
    cb(null, true);
  },
}).single('pdf');

const IMAGE_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

export const uploadAdImage = multer({
  storage: multer.diskStorage({
    destination: adDir,
    filename: (_req, file, cb) =>
      cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${IMAGE_EXT[file.mimetype] || '.img'}`),
  }),
  limits: { fileSize: 3 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!IMAGE_EXT[file.mimetype]) return cb(new HttpError(400, 'Only JPG, PNG or WebP images are allowed'));
    cb(null, true);
  },
}).single('image');

/** Check the real file header ("magic bytes"), because mimetype comes from the client. */
export function hasPdfSignature(filePath) {
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(5);
  fs.readSync(fd, buf, 0, 5, 0);
  fs.closeSync(fd);
  return buf.toString('latin1') === '%PDF-';
}

export function hasImageSignature(filePath) {
  const fd = fs.openSync(filePath, 'r');
  const buf = Buffer.alloc(12);
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8;
  const isPng = buf.slice(0, 4).toString('hex') === '89504e47';
  const isWebp = buf.slice(0, 4).toString('latin1') === 'RIFF' && buf.slice(8, 12).toString('latin1') === 'WEBP';
  return isJpg || isPng || isWebp;
}

export function removeFile(filePath) {
  try {
    fs.unlinkSync(filePath);
  } catch {
    /* ignore */
  }
}
