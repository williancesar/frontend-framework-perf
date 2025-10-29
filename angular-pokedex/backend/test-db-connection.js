const { Client } = require('pg');
require('dotenv').config();

async function testConnection() {
  const client = new Client({
    host: process.env.DATABASE_HOST || 'localhost',
    port: process.env.DATABASE_PORT || 5432,
    user: process.env.DATABASE_USERNAME || 'postgres',
    password: String(process.env.DATABASE_PASSWORD || 'postgres'),
    database: process.env.DATABASE_NAME || 'pokedex',
  });

  try {
    console.log('Attempting to connect to PostgreSQL...');
    console.log('Connection details:');
    console.log('- Host:', client.host);
    console.log('- Port:', client.port);
    console.log('- Database:', client.database);
    console.log('- Username:', client.user);
    console.log('- Password type:', typeof client.password);
    console.log('- Password length:', client.password.length);

    await client.connect();
    console.log('Successfully connected to PostgreSQL!');

    const res = await client.query('SELECT version()');
    console.log('PostgreSQL version:', res.rows[0].version);

    await client.end();
    console.log('Connection closed.');
  } catch (err) {
    console.error('Connection error:', err.message);
    process.exit(1);
  }
}

testConnection();