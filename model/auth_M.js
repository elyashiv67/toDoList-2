const db = require('../config/db_config');

async function addUserDb({name,email,userName,pass,is_admin}) { 
    const sql = "INSERT INTO users( name, email, user_name, pass, is_admin) VALUES (?,?,?,?,?)";
    const [result] = await db.query(sql, [name, email, userName, pass, is_admin]); 
    console.log(result);
    return result.insertId;
}

// No try/catch here on purpose: a database error must reach the controller and
// become a 500, not look like "user name or password is incorrect".
async function getByUserName(userName) {
    const sql = "SELECT * FROM users WHERE user_name = ?";
    const [rows] = await db.query(sql, [userName]);
    return rows[0];
}

async function getByEmail(email) {
    const sql = "SELECT * FROM users WHERE email = ?";
    const [rows] = await db.query(sql, [email]);
    return rows[0];
}

async function checkAdmin(user_id){
    const sql = "SELECT is_admin FROM users WHERE id = ?";
    const [rows] = await db.query(sql, [user_id]);
    console.log(rows);
    return rows[0]?.is_admin === 1;
}
module.exports = {
    addUserDb, getByUserName, getByEmail , checkAdmin
};
    
