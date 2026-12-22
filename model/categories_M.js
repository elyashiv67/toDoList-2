const db = require('../config/db_config');

async function getAll(user_id) {
    let sql = 'SELECT id,name,user_id FROM categories WHERE user_id = ?';
    let [rows] = await db.query(sql, [user_id]);
    return rows;
}

async function getById(id , user_id) {
    const sql = "SELECT name FROM categories WHERE id = ? and user_id = ?";
    const [row] = await db.query(sql, [id , user_id]);
    return row[0];
}

async function add(name,user_id) {
    const sql = "INSERT INTO categories( name, user_id) VALUES (?,?)";
    const [result] = await db.query(sql, [name, user_id]);
    return result.insertId;
}

async function deleteC(id, user_id) {
    // only the owner may delete (and only then are the category's tasks removed)
    const [owned] = await db.query("SELECT id FROM categories WHERE id = ? AND user_id = ?", [id, user_id]);
    if (!owned || owned.length === 0) return 0;

    await db.query("DELETE FROM tasks WHERE category_id = ? AND user_id = ?", [id, user_id]);
    const [result] = await db.query("DELETE FROM categories WHERE id = ? AND user_id = ?", [id, user_id]);
    return result.affectedRows;
}

async function PatchCategory(id , user_id, name) {
    const sql = "UPDATE categories SET name = ?  WHERE id = ? and user_id = ?";
    const [result] = await db.query(sql, [name , id , user_id]);
    return result.affectedRows;
}

async function countTasksForCategory(id, user_id) {
    const sql = "SELECT COUNT(*) as taskCount FROM tasks WHERE category_id = ? AND user_id = ?";
    const [rows] = await db.query(sql, [id, user_id]);
    return rows[0].taskCount;
}

module.exports = {
    getAll,
    getById,
    add,
    deleteC,
    PatchCategory,
    countTasksForCategory
}
