import * as fs from 'fs';
import * as path from 'path';

export default async function globalTeardown() {
  // Prisma resolves file:./test.db relative to prisma/schema.prisma,
  // so the test DB lands at backend/prisma/test.db
  const testDbPath = path.join(__dirname, '..', 'prisma', 'test.db');
  if (fs.existsSync(testDbPath)) {
    try { fs.unlinkSync(testDbPath); } catch { /* ignore */ }
  }
}
