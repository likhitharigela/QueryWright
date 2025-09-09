// pages/api/resume.ts
import { IncomingForm } from 'formidable';
import fs from 'fs';
import path from 'path';
import os from 'os';
import type { NextApiRequest, NextApiResponse } from 'next';
import pdf from 'pdf-parse';
import { PrismaClient } from '@prisma/client';

export const config = {
  api: {
    bodyParser: false,
  },
};

const prisma = new PrismaClient();

function parseForm(req: NextApiRequest): Promise<{ fields: any; files: any }> {
  // Use os.tmpdir() so we don't rely on a repo-level tmp folder
  const uploadDir = path.join(os.tmpdir(), 'querywright-uploads');
  // ensure upload dir exists
  try {
    fs.mkdirSync(uploadDir, { recursive: true });
  } catch (e) {
    // ignore
  }

  const form = new IncomingForm({
    multiples: false,
    keepExtensions: true,
    uploadDir,
  });

  return new Promise((resolve, reject) => {
    form.parse(req as any, (err, fields, files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
}

function computeMockATS(parsedText: string, keywords: string[] = []) {
  const text = (parsedText || '').toLowerCase();
  let score = 40;
  if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(text)) score += 15;
  if (/\b\d{10}\b/.test(text) || /\+\d{1,3}\s?\d{6,14}/.test(text)) score += 10;
  const kwMatches = keywords.reduce((acc, kw) => (text.includes(kw.toLowerCase()) ? acc + 1 : acc), 0);
  score += Math.min(30, kwMatches * 5);
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  if (wordCount > 300) score += 5;
  if (score > 100) score = 100;
  return { score, wordCount, kwMatches };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { fields, files } = await parseForm(req);

    // Expect 'resume' field
    const resumeFile = (files && (files.resume || files.file || files['resume'])) ?? null;
    if (!resumeFile) {
      return res.status(400).json({ error: 'No resume file uploaded (field name must be "resume")' });
    }

    // Support different shapes: array or single object
    const fileObj = Array.isArray(resumeFile) ? resumeFile[0] : resumeFile;

    // support different property names from formidable versions
    const filePath =
      // newest formidable v2+ uses `filepath`
      (fileObj as any).filepath ||
      // older versions may use `path`
      (fileObj as any).path ||
      // fallback to `file`
      (fileObj as any).file;

    if (!filePath || !fs.existsSync(filePath)) {
      console.error('Upload failed — temp file not found. fileObj:', fileObj);
      return res.status(500).json({ error: 'Uploaded file could not be found on the server', fileObj });
    }

    const buffer = await fs.promises.readFile(filePath);
    const parsed = await pdf(buffer);
    const text = parsed.text || '';

    const keywords = fields.keywords ? String(fields.keywords).split(',').map((s: string) => s.trim()).filter(Boolean) : [];
    const studentId = fields.studentId ? Number(fields.studentId) : null;

    const atsInfo = computeMockATS(text, keywords);

    let saved = null;
    if (studentId) {
      saved = await prisma.resume.create({
        data: {
          studentId,
          filename: fileObj.originalFilename || fileObj.newFilename || path.basename(filePath),
          atsScore: atsInfo.score,
          parsedJson: {
            wordCount: atsInfo.wordCount,
            keywords,
            matches: atsInfo.kwMatches,
          },
        },
      });
    }

    // cleanup temp file
    try {
      await fs.promises.unlink(filePath);
    } catch (e) {
      // non-fatal
      console.warn('Could not delete temp file', filePath, e);
    }

    return res.status(200).json({
      ok: true,
      studentId,
      atsScore: atsInfo.score,
      details: atsInfo,
      savedResume: saved,
    });
  } catch (err: any) {
    console.error('resume upload error', err);
    return res.status(500).json({ error: 'Resume upload failed', detail: err?.message ?? String(err) });
  }
}
