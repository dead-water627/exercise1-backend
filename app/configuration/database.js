const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('cart.db');

// 创建购物车表
db.run(`CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT NOT NULL,
    item_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    user_id INTEGER,  -- 新增：关联用户ID
    FOREIGN KEY (user_id) REFERENCES users(user_id)
)`, (err) => {
    if (err) {
        console.error('创建购物车表失败:', err);
    } else {
        console.log('购物车表已创建或已存在');
    }
});

// 创建用户表（新增）
db.run(`CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    salt TEXT NOT NULL,
    session_token TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`, (err) => {
    if (err) {
        console.error('创建用户表失败:', err);
    } else {
        console.log('用户表已创建或已存在');
    }
});

// 测试连接
db.serialize(() => {
    console.log('成功连接到 SQLite 数据库');
});

module.exports = db;