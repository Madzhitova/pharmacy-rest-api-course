import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';

async function start() {
  await prisma.$connect();
  app.listen(env.port, () => {
    console.log(`Server running at http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
