import bcrypt from 'bcryptjs';
import { prisma } from './prisma.js';

const LOAD_TEST_PASSWORD = process.env.LOAD_TEST_PASSWORD || 'TestPass123!';
const COUNT = 100;
const ALLOWED_TEST_EMAILS = Array.from(
  { length: COUNT },
  (_, i) => `team${i + 1}@test.christmas.org`
);

function assertSafeStagingEnvironment() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL must be set.');
  }
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_STAGING_SEED !== 'true') {
    throw new Error('Refusing to run load-test seed/cleanup when NODE_ENV=production without ALLOW_STAGING_SEED=true.');
  }
}

async function cleanup() {
  if (!process.argv.includes('--confirm-cleanup')) {
    throw new Error('Cleanup aborted: pass --confirm-cleanup to delete the 100 load-test accounts.');
  }

  console.log('Cleaning up exact 100 load-test accounts (team1..team100@test.christmas.org)...');
  const deleted = await prisma.user.deleteMany({
    where: {
      email: { in: ALLOWED_TEST_EMAILS },
      role: 'PARTICIPANT',
    },
  });
  console.log(`Deleted ${deleted.count} load-test user(s) and cascaded team/session records.`);
}

async function seedLoadTest() {
  console.log(`Seeding ${COUNT} isolated load-test accounts...`);
  const passwordHash = await bcrypt.hash(LOAD_TEST_PASSWORD, 10);

  for (let i = 1; i <= COUNT; i++) {
    const email = `team${i}@test.christmas.org`;
    const teamCode = `TEST-${String(i).padStart(3, '0')}`;
    const teamName = `LoadTest Team ${i}`;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) continue;

    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: 'PARTICIPANT',
          fullName: `LoadTest Captain ${i}`,
        },
      });

      await tx.team.create({
        data: {
          teamCode,
          name: teamName,
          institution: 'Staging Load Test',
          captainId: user.id,
          captainPhone: '0000000000',
          status: 'APPROVED',
          members: {
            create: [
              { fullName: `LoadTest Captain ${i}`, email, isCaptain: true },
              { fullName: `LoadTest Member ${i}-2`, email: `m2-${email}`, isCaptain: false },
            ],
          },
        },
      });
    });
  }

  console.log('Load-test account seeding complete.');
}

assertSafeStagingEnvironment();

const isCleanup = process.argv.includes('--cleanup');
(isCleanup ? cleanup() : seedLoadTest())
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
