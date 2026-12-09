import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const sqlPath = path.join(process.cwd(), 'supabase', 'setup_sipena.sql');
  const raw = fs.readFileSync(sqlPath, 'utf8');

  // Split by semicolon outside comments cleanly
  const statements = raw
    .split('\n')
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  console.log(`🔧 Applying ${statements.length} PostgreSQL constraint & RLS statements...`);
  for (const stmt of statements) {
    await prisma.$executeRawUnsafe(stmt);
  }
  console.log('✅ PostgreSQL anti-overlap constraint (btree_gist), RLS policies, and Storage buckets applied!');
}

main()
  .catch((err) => {
    console.error('❌ Failed applying setup_sipena.sql:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
