// pages/api/stats/jobs-per-company.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Count jobs per company
    const rows = await prisma.$queryRaw<
      { company_name: string; count: bigint }[]
    >`SELECT c.name as company_name, COUNT(j.*)::bigint as count FROM "Job" j JOIN "Company" c ON j."companyId" = c.id GROUP BY c.name ORDER BY count DESC;`;

    const data = rows.map(r => ({ company: r.company_name, count: Number(r.count) }));
    return res.status(200).json(data);
  } catch (err) {
    console.error('jobs-per-company error', err);
    return res.status(500).json({ error: 'Failed to compute stats' });
  }
}
