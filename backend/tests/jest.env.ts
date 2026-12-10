// Sets environment variables for each Jest worker process.
// file:./test.db is resolved by Prisma relative to prisma/schema.prisma,
// so the actual file lands at backend/prisma/test.db
process.env.DATABASE_URL = 'file:./test.db';
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.JWT_EXPIRES_IN = '1h';
process.env.NODE_ENV = 'test';
