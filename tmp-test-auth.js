const postgres = require('postgres');
const bcrypt = require('bcrypt');

const POSTGRES_URL = 'postgresql://neondb_owner:npg_gbu4cRmPK7WO@ep-round-art-anbcjt1u-pooler.c-6.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
const sql = postgres(POSTGRES_URL, { ssl: 'require' });

async function test() {
  try {
    console.log('Testing connection...');
    const email = 'user@nextmail.com';
    const users = await sql`SELECT * FROM users WHERE email=${email}`;
    console.log('Users found:', users.length);
    if (users.length > 0) {
      const user = users[0];
      console.log('User email:', user.email);
      const match = await bcrypt.compare('123456', user.password);
      console.log('Password "123456" matches:', match);
    }
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await sql.end();
  }
}

test();
