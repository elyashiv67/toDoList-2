// Runs once every time the server starts. Safe to run many times.
//
// 1. Creates the tables if they don't exist, so a brand-new empty database
//    works without running any SQL by hand.
// 2. Makes sure the public demo account exists:  demo / demo1234
//    It is a normal user (NOT an admin), because its password is shown on the
//    login pages so anyone can try the app.
// 3. Gives the demo account a few sample categories and tasks, but only if it
//    has no tasks yet (so visitors' changes are not overwritten on restart).
// 4. If the ADMIN_PASS environment variable is set, makes sure the admin account
//    "admin" exists with that password. The password lives only in the server's
//    environment (Render -> Environment), never in this repo.
const bcrypt = require('bcrypt');
const db = require('./db_config');

const DEMO = { name: 'Demo User', email: 'demo@todo.local', userName: 'demo', pass: 'demo1234' };
const ADMIN = { name: 'Admin', email: 'admin@todo.local', userName: process.env.ADMIN_USER || 'admin' };

const SCHEMA = [
    `CREATE TABLE IF NOT EXISTS users (
        id int AUTO_INCREMENT NOT NULL UNIQUE,
        name varchar(255) NOT NULL,
        email varchar(255) NOT NULL UNIQUE,
        user_name varchar(255) NOT NULL UNIQUE,
        pass varchar(255) NOT NULL,
        is_admin tinyint(1) NOT NULL DEFAULT 0,
        PRIMARY KEY (id)
    )`,
    `CREATE TABLE IF NOT EXISTS categories (
        id int AUTO_INCREMENT NOT NULL UNIQUE,
        name varchar(255) NOT NULL,
        user_id int NOT NULL,
        PRIMARY KEY (id),
        CONSTRAINT categories_fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS tasks (
        id int AUTO_INCREMENT NOT NULL UNIQUE,
        name varchar(255) NOT NULL,
        description text NOT NULL,
        isDone tinyint(1) NOT NULL DEFAULT 0,
        user_id int NOT NULL,
        category_id int NULL,
        PRIMARY KEY (id),
        CONSTRAINT tasks_fk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT tasks_fk_category FOREIGN KEY (category_id) REFERENCES categories(id)
    )`,
];

const SAMPLE = [
    { category: 'Study', tasks: [
        { name: 'Study for SQL exam', description: 'Joins, indexes, normalization', isDone: 0 },
        { name: 'Practice data structures', description: 'Linked lists and trees', isDone: 0 },
    ] },
    { category: 'Work', tasks: [
        { name: 'Prepare for job interview', description: 'Review my projects', isDone: 0 },
        { name: 'Push React project to GitHub', description: 'Write a proper README', isDone: 1 },
    ] },
    { category: 'Personal', tasks: [
        { name: 'Service the enduro bike', description: 'Chain and oil before the weekend', isDone: 0 },
    ] },
];

async function ensureDemoUser() {
    const hash = await bcrypt.hash(DEMO.pass, 10);
    // VALUES() works on both MySQL 8 and MariaDB. Resets the demo password and
    // admin flag in case someone changed them.
    await db.query(
        `INSERT INTO users (name, email, user_name, pass, is_admin) VALUES (?, ?, ?, ?, 0)
         ON DUPLICATE KEY UPDATE pass = VALUES(pass), is_admin = 0`,
        [DEMO.name, DEMO.email, DEMO.userName, hash]
    );
    const [rows] = await db.query('SELECT id FROM users WHERE user_name = ?', [DEMO.userName]);
    return rows[0].id;
}

async function ensureAdminUser() {
    const pass = process.env.ADMIN_PASS;
    if (!pass) return 'skipped (ADMIN_PASS not set)';
    if (pass.length < 8) return 'skipped (ADMIN_PASS must be at least 8 characters)';
    const hash = await bcrypt.hash(pass, 10);
    // Resets the password and admin flag on every start, so you can never get
    // locked out of the admin panel.
    await db.query(
        `INSERT INTO users (name, email, user_name, pass, is_admin) VALUES (?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE pass = VALUES(pass), is_admin = 1`,
        [ADMIN.name, ADMIN.email, ADMIN.userName, hash]
    );
    return `ready (user: ${ADMIN.userName})`;
}

async function ensureSampleTasks(userId) {
    const [[{ count }]] = await db.query('SELECT COUNT(*) AS count FROM tasks WHERE user_id = ?', [userId]);
    if (count > 0) return false;
    for (const group of SAMPLE) {
        const [cat] = await db.query('INSERT INTO categories (name, user_id) VALUES (?, ?)', [group.category, userId]);
        for (const t of group.tasks) {
            await db.query(
                'INSERT INTO tasks (name, description, isDone, user_id, category_id) VALUES (?, ?, ?, ?, ?)',
                [t.name, t.description, t.isDone, userId, cat.insertId]
            );
        }
    }
    return true;
}

async function initDb() {
    try {
        for (const sql of SCHEMA) await db.query(sql);
        const demoId = await ensureDemoUser();
        const seeded = await ensureSampleTasks(demoId);
        const admin = await ensureAdminUser();
        console.log(`✅ Database ready. Demo account: ${DEMO.userName} / ${DEMO.pass}${seeded ? ' (sample tasks added)' : ''}`);
        console.log(`🔑 Admin account: ${admin}`);
    } catch (err) {
        // Don't crash the server: /ping reports the database as down instead.
        console.error('❌ Database setup failed:', err.message);
    }
}

module.exports = { initDb, DEMO };
