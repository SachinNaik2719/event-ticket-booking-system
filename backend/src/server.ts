import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { seedIfEmpty } from './utils/seed';

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  // Auto-seed demo data if the database is empty (e.g. fresh Render deploy)
  if (process.env.NODE_ENV !== 'test') {
    await seedIfEmpty();
  }
});
