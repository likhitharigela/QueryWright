// pages/api/resumes.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // GET /api/resumes?studentId=1
  if (req.method === 'GET') {
    try {
      const studentId = req.query.studentId ? Number(req.query.studentId) : undefined;
      const where = studentId ? { studentId } : {};
      const resumes = await prisma.resume.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: { student: true },
      });
      return res.status(200).json(resumes);
    } catch (err) {
      console.error('resumes fetch error', err);
      return res.status(500).json({ error: 'Failed to fetch resumes' });
    }
  }

  res.setHeader('Allow', ['GET']);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
