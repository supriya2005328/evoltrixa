import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedDatabase } from './utils/seed.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await connectDB();
    await seedDatabase();

    const server = app.listen(env.PORT, () => {
      console.log(`====================================================`);
      console.log(`  Evoltrixa Backend API running on port ${env.PORT}`);
      console.log(`  Environment: ${env.NODE_ENV}`);
      console.log(`  Health Check: http://localhost:${env.PORT}/api/health`);
      console.log(`====================================================`);
    });

    const shutdown = async () => {
      console.log('\n[Server] Gracefully shutting down...');
      server.close(async () => {
        await disconnectDB();
        console.log('[Server] Database disconnected. Process terminated.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('[Server] Fatal startup error:', error);
    process.exit(1);
  }
}

startServer();
