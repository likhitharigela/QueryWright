// pages/api/application/[id].ts
import { PrismaClient } from '@prisma/client';
import type { NextApiRequest, NextApiResponse } from 'next';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (!id || Array.isArray(id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  const appId = Number(id);

  if (req.method === 'PATCH') {
    const { status } = req.body;
    if (!status || typeof status !== 'string') {
      return res.status(400).json({ error: 'Missing or invalid status' });
    }

    try {
      const updated = await prisma.application.update({
        where: { id: appId },
        data: { status },
        include: { student: true, job: true },
      });
      return res.status(200).json(updated);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: 'Failed to update application' });
    }
  }

  if (req.method === 'GET') {
    try {
      const application = await prisma.application.findUnique({
        where: { id: appId },
        include: { student: true, job: true },
      });
      return res.status(200).json(application);
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch application' });
    }
  }

  res.setHeader('Allow', ['GET', 'PATCH']);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}
