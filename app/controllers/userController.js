const userModel = require('../models/userModel');

const userController = {
    // 用户注册
    register: (req, res) => {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).send('Email and password are required');
        }

        userModel.createUser({ email, password }, (err, userId) => {
            if (err) {
                return res.status(500).send('Error creating user');
            }
            res.status(201).send({ user_id: userId, message: 'User created successfully' });
        });
    },

    // 用户登录
    login: (req, res) => {
        const { email, password } = req.body;
        
        userModel.authenticateUser(email, password, (err, userId) => {
            if (err === 404) {
                return res.status(401).send('Invalid email or password');
            }
            if (err) {
                return res.status(500).send('Authentication error');
            }

            // 生成token
            userModel.setToken(userId, (err, token) => {
                if (err) {
                    return res.status(500).send('Error generating token');
                }
                res.status(200).send({ 
                    user_id: userId, 
                    session_token: token 
                });
            });
        });
    },

    // 用户登出
    logout: (req, res) => {
        const token = req.get('X-Authorization');
        
        if (!token) {
            return res.status(400).send('Token required');
        }

        userModel.removeToken(token, (err) => {
            if (err) {
                return res.status(500).send('Logout error');
            }
            res.status(200).send('Logged out successfully');
        });
    }
};

module.exports = userController;