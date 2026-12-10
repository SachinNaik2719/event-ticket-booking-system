import { execSync } from 'child_process';
import * as path from 'path';

export default async function globalSetup() {
  process.env.DATABASE_URL = 'file:./prisma/test.db';
  process.env.JWT_SECRET = 'test-jwt-secret-key';
  process.env.JWT_EXPIRES_IN = '1h';
  process.env.NODE_ENV = 'test';

  // Run migrations on the test database
  execSync('npx prisma migrate deploy', {
    cwd: path.join(__dirname, '..'),
    env: {
      ...process.env,
      DATABASE_URL: 'file:./prisma/test.db',
    },
    stdio: 'inherit',
  });
}
