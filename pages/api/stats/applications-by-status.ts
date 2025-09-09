// pages/api/stats/applications-by-status.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Count applications grouped by status
    const rows = await prisma.$queryRaw<
      { status: string; count: bigint }[]
    >`SELECT COALESCE(status,'applied') as status, COUNT(*)::bigint as count FROM "Application" GROUP BY status ORDER BY count DESC;`;

    // Convert bigint to number
    const data = rows.map(r => ({ status: r.status, count: Number(r.count) }));
    return res.status(200).json(data);
  } catch (err) {
    console.error('applications-by-status error', err);
    return res.status(500).json({ error: 'Failed to compute stats' });
  }
}
