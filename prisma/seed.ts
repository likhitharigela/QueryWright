import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // --- Roles ---
  const studentRole = await prisma.role.upsert({
    where: { name: 'student' },
    update: {},
    create: { name: 'student' },
  });

  const companyRole = await prisma.role.upsert({
    where: { name: 'company' },
    update: {},
    create: { name: 'company' },
  });

  const placementRole = await prisma.role.upsert({
    where: { name: 'placement_cell' },
    update: {},
    create: { name: 'placement_cell' },
  });

  // --- Companies ---
  const company1 = await prisma.company.create({
    data: {
      name: 'Google',
      email: 'google@demo.com',
    },
  });

  const company2 = await prisma.company.create({
    data: {
      name: 'Microsoft',
      email: 'microsoft@demo.com',
    },
  });

  // --- Jobs ---
  const job1 = await prisma.job.create({
    data: {
      title: 'Software Engineer Intern',
      description: 'Work on backend systems',
      companyId: company1.id,
      minCgpa: 8.0,
      skills: ['Node.js', 'SQL', 'Java'],
    },
  });

  const job2 = await prisma.job.create({
    data: {
      title: 'Data Analyst',
      description: 'Analyze placement trends',
      companyId: company2.id,
      minCgpa: 7.5,
      skills: ['Python', 'Pandas', 'SQL'],
    },
  });

  // --- Students ---
  const student1 = await prisma.student.create({
    data: {
      name: 'Alice',
      email: 'alice@univ.com',
      cgpa: 9.1,
      branch: 'CSE',
      roleId: studentRole.id,
    },
  });

  const student2 = await prisma.student.create({
    data: {
      name: 'Bob',
      email: 'bob@univ.com',
      cgpa: 8.4,
      branch: 'ECE',
      roleId: studentRole.id,
    },
  });

  // --- Applications ---
  await prisma.application.create({
    data: {
      studentId: student1.id,
      jobId: job1.id,
      status: 'applied',
    },
  });

  await prisma.application.create({
    data: {
      studentId: student2.id,
      jobId: job2.id,
      status: 'shortlisted',
    },
  });
}

main()
  .then(() => console.log('Seed data inserted successfully 🌱'))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
