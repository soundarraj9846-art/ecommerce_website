const mysql = require('mysql2/promise');

// Create a reusable MySQL connection pool.
// A pool efficiently manages multiple database connections for incoming API requests.
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'shopease',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true,
});

// Simple helper to verify database connectivity when the server starts.
async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    console.log(
      `[DB] Connected to MySQL database "${process.env.DB_NAME || 'shopease'}" at ${process.env.DB_HOST || '127.0.0.1'}:${Number(process.env.DB_PORT) || 3306}`
    );
  } finally {
    connection.release();
  }
}

module.exports = { pool, testConnection };
