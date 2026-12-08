import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { seedInitialData } from './utils/seedData.js';

const PORT = process.env.PORT || 5050;

async function startServer() {
  try {
    await connectDB();
    await seedInitialData();
    app.listen(PORT, () => {
      console.log(`[Server] Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Server] Startup failed:', err);
    process.exit(1);
  }
}

startServer();
