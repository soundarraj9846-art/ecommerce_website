/**
 * Securely creates the first Admin account (or promotes/updates if explicitly requested).
 *
 * Usage option 1 (recommended):
 *   Set ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD in backend/.env, then run:
 *   npm run seed:admin
 *
 * Usage option 2 (CLI arguments):
 *   node src/scripts/createAdmin.js "Admin Name" "admin@example.com" "StrongPassword123"
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { isValidEmail } = require('../utils/validators');

const SALT_ROUNDS = 10;

async function createAdmin() {
  const name = (process.argv[2] || process.env.ADMIN_NAME || '').trim();
  const email = (process.argv[3] || process.env.ADMIN_EMAIL || '')
    .trim()
    .toLowerCase();
  const password = process.argv[4] || process.env.ADMIN_PASSWORD || '';

  if (name.length < 2) {
    console.error('Error: Admin name must be at least 2 characters.');
    process.exit(1);
  }
  if (!isValidEmail(email)) {
    console.error('Error: Please provide a valid admin email address.');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Error: Admin password must be at least 8 characters long.');
    process.exit(1);
  }

  try {
    const [existing] = await pool.execute(
      'SELECT id, role FROM users WHERE email = ?',
      [email]
    );

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    if (existing.length > 0) {
      await pool.execute(
        'UPDATE users SET name = ?, password = ?, role = ? WHERE id = ?',
        [name, hashedPassword, 'admin', existing[0].id]
      );
      console.log(`[Admin Seed] Updated existing user "${email}" to admin role.`);
    } else {
      await pool.execute(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, hashedPassword, 'admin']
      );
      console.log(`[Admin Seed] Created admin account for "${email}".`);
    }
  } finally {
    await pool.end();
  }
}

createAdmin().catch((err) => {
  console.error('[Admin Seed Error]', err.message);
  process.exit(1);
});
