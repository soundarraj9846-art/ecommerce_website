/**
 * Initializes the `shopease` database schema and inserts sample products.
 * Run with: npm run db:init
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function initDatabase() {
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    console.log('[DB Init] Applying database/schema.sql ...');
    await connection.query(schemaSql);

    console.log('[DB Init] Applying database/seed.sql ...');
    await connection.query(seedSql);

    const dbName = process.env.DB_NAME || 'shopease';
    const [[{ count }]] = await connection.query(
      `SELECT COUNT(*) AS count FROM \`${dbName}\`.products`
    );
    console.log(`[DB Init] Done! "${dbName}" is ready with ${count} products.`);
  } finally {
    await connection.end();
  }
}

initDatabase().catch((err) => {
  console.error('[DB Init Error]', err.message);
  process.exit(1);
});
