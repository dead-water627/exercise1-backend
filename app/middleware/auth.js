const userModel = require('../models/userModel');

const auth = {
    // 检查用户是否已认证
    isAuthenticated: (req, res, next) => {
        const token = req.get('X-Authorization');
        
        if (!token) {
            return res.status(401).send('Access token required');
        }

        userModel.getIdFromToken(token, (err, userId) => {
            if (err || !userId) {
                return res.status(401).send('Invalid or expired token');
            }
            
            // 将用户ID添加到请求对象中，供后续中间件使用
            req.userId = userId;
            next();
        });
    }
};

module.exports = auth;