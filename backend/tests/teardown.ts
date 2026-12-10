import * as fs from 'fs';
import * as path from 'path';

export default async function globalTeardown() {
  const testDbPath = path.join(__dirname, '..', 'prisma', 'test.db');
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
}
