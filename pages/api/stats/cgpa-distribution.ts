// pages/api/stats/cgpa-distribution.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Get all CGPAs
    const rows = await prisma.student.findMany({ select: { cgpa: true } });
    const cgpas = rows.map(r => (typeof r.cgpa === 'number' ? r.cgpa : null)).filter(Boolean) as number[];

    // return raw cgpa array; frontend will build histogram
    return res.status(200).json({ cgpas });
  } catch (err) {
    console.error('cgpa-distribution error', err);
    return res.status(500).json({ error: 'Failed to compute cgpa distribution' });
  }
}
