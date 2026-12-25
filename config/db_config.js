const mysql = require('mysql2');
require('dotenv').config();

// Most cloud MySQL providers require SSL: set DB_SSL=true on the server.
const isCloudDB = process.env.DB_SSL === 'true' || (process.env.HOST || '').includes('aivencloud.com');
// A local MySQL 8 without SSL needs its RSA key fetched for login. mysql2 blocks
// that by default (it could be intercepted on a network), so allow it only for
// a database on this same machine.
const isLocalDB = ['localhost', '127.0.0.1', '::1'].includes(process.env.HOST);

const pool = mysql.createPool({
  connectionLimit: 100,
  host: process.env.HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  dateStrings: true,
  ssl: isCloudDB ? {
    rejectUnauthorized: false
  } : undefined,
  allowPublicKeyRetrieval: !isCloudDB && isLocalDB
});

pool.getConnection((err, connection) => {
  if (err) {
    console.error('❌ Error connecting to MySQL:', err.message);
  } else {
    console.log('✅ MySQL connected successfully');
    connection.release();
  }
});

module.exports = pool.promise();