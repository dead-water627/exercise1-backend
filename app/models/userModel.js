const db = require('../configuration/database');
const crypto = require('crypto');

// 哈希密码函数
const getHash = (password, salt) => {
    return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha256').toString('hex');
};

const userModel = {
    // 创建新用户
    createUser: (user, callback) => {
        const salt = crypto.randomBytes(64);
        const hash = getHash(user.password, salt);

        const sql = `INSERT INTO users (email, password, salt) VALUES (?, ?, ?)`;
        db.run(sql, [user.email, hash, salt.toString('hex')], function(err) {
            callback(err, this.lastID);
        });
    },

    // 验证用户
    authenticateUser: (email, password, callback) => {
        const sql = 'SELECT user_id, password, salt FROM users WHERE email = ?';
        
        db.get(sql, [email], (err, row) => {
            if (err || !row) return callback(404);
            
            const salt = Buffer.from(row.salt, 'hex');
            const hash = getHash(password, salt);
            
            if (hash === row.password) {
                callback(null, row.user_id);
            } else {
                callback(404);
            }
        });
    },

    // 设置会话token
    setToken: (userId, callback) => {
        const token = crypto.randomBytes(32).toString('hex');
        const sql = 'UPDATE users SET session_token = ? WHERE user_id = ?';
        
        db.run(sql, [token, userId], (err) => {
            callback(err, token);
        });
    },

    // 根据token获取用户ID
    getIdFromToken: (token, callback) => {
        const sql = 'SELECT user_id FROM users WHERE session_token = ?';
        
        db.get(sql, [token], (err, row) => {
            if (err || !row) {
                callback(err || new Error('Invalid token'));
            } else {
                callback(null, row.user_id);
            }
        });
    },

    // 移除token（登出）
    removeToken: (token, callback) => {
        const sql = 'UPDATE users SET session_token = NULL WHERE session_token = ?';
        db.run(sql, [token], callback);
    }
};

module.exports = userModel;