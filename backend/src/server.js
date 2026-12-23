require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('[Startup Error] JWT_SECRET is missing in backend/.env');
    process.exit(1);
  }

  try {
    await testConnection();
    app.listen(PORT, () => {
      console.log(`[Server] ShopEase API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Startup Error] Could not connect to MySQL:', err.message);
    console.error(
      'Make sure MySQL/MariaDB is running and backend/.env matches your DB credentials.'
    );
    process.exit(1);
  }
}

startServer();
