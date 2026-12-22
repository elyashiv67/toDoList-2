const express = require('express');
const path = require('path');
const cookies = require('cookie-parser');
const app = express();
require('dotenv').config();
const port = process.env.PORT;
const api = process.env.HOST;
const db = require('./config/db_config');
const { initDb } = require('./config/init_db');
app.use(express.json());
app.use(cookies());
const frontURL = [
    "http://localhost:5173",
    "http://10.0.0.10:5173",
    "http://localhost:5174",
    "http://localhost:4364",
    "https://to-do-list-react-zhv4.onrender.com",

    //this is the portfolio site url 
    "https://www.elyashiv-swisa.tech"
];
const cors = require('cors');
app.use(cors({
    origin: frontURL, // Specify exact origin, not wildcard *
    credentials: true // Allow credentials
}));

// redirect:false so GET /categories (the API) isn't redirected to /categories/ because of the public/categories folder
app.use(express.static(path.join(__dirname, 'public'), { redirect: false }));
app.use(express.json());



app.use('/', require('./routers/pages_R'));
app.use('/users', require('./routers/users_R'));
app.use('/auth', require('./routers/auth_R'));
app.use('/categories', require('./routers/categories_R'));
app.use('/tasks', require('./routers/tasks_R'));

//added this so when i enter my portfolio the server will wake up 
// (its put to sleep after 30 min of inactivity (render free tier))
// It also runs a tiny query, so every portfolio visit keeps the database active too.
app.get('/ping', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.status(200).json({ message: 'Server is awake!', db: 'ok' });
    } catch (err) {
        console.error('❌ /ping database check failed:', err.message);
        res.status(503).json({ message: 'Server is awake, but the database is down', db: 'down' });
    }
});



app.listen(port, () => { console.log(`http://${api}:${port}`); });
initDb();