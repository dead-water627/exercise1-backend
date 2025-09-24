const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require('sqlite3').verbose();
const Joi = require('joi');

const app = express();
const port = 3000;

// 中间件
app.use(express.json());
app.use(bodyParser.json());

// 数据库连接
const db = new sqlite3.Database('cart.db');

// 创建表（购物车表和用户表）
db.run(`CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_name TEXT NOT NULL,
    item_price REAL NOT NULL,
    quantity INTEGER NOT NULL,
    user_id INTEGER,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
)`);

db.run(`CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    salt TEXT NOT NULL,
    session_token TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// 临时内存存储（保持你现有的代码兼容性）
let cartItems = [];
let nextItemId = 1;

// 引入路由文件（如果文件存在）
try {
    const userRoutes = require('./app/routes/userRoutes');
    const cartRoutes = require('./app/routes/cartRoutes');
    const auth = require('./app/middleware/auth');
    
    // 使用认证路由
    app.use('/users', userRoutes);
    app.use('/cart', auth.isAuthenticated, cartRoutes);
    
    console.log('✅ 认证系统已加载');
} catch (error) {
    console.log('⚠️  认证系统文件未找到，使用简易版本');
    
    // 简易版本的路由（保持你现有的代码）
    // 1. POST /cart：添加商品到购物车
    app.post('/cart', (req, res) => {
      const newItem = {
        item_id: nextItemId++,
        item_name: req.body.item_name,
        item_price: req.body.item_price,
        quantity: req.body.quantity
      };
      cartItems.push(newItem);
      res.status(201).send(newItem);
    });

    // 2. GET /cart/:id：返回单个商品
    app.get('/cart/:id', (req, res) => {
      const itemId = parseInt(req.params.id);
      const item = cartItems.find(item => item.item_id === itemId);
      if (!item) return res.status(404).send('No item found');
      res.status(200).send(item);
    });

    // 3. PATCH /cart/:id：更新商品数量
    app.patch('/cart/:id', (req, res) => {
      const itemId = parseInt(req.params.id);
      const item = cartItems.find(item => item.item_id === itemId);
      if (!item) return res.status(404).send('No item found');
      if (req.body.quantity) {
        item.quantity = req.body.quantity;
      }
      res.status(200).send(item);
    });

    // 4. DELETE /cart/:id：删除商品
    app.delete('/cart/:id', (req, res) => {
      const itemId = parseInt(req.params.id);
      const item = cartItems.find(item => item.item_id === itemId);
      if (!item) return res.status(404).send('No item found');
      const index = cartItems.indexOf(item);
      cartItems.splice(index, 1);
      res.status(200).send(`${item.item_name} Deleted`);
    });

    // 5. GET /cart：优化响应格式（含总价、总数量）
    app.get('/cart', (req, res) => {
      const number_of_items = cartItems.reduce(
        (total, item) => total + item.quantity,
        0
      );
      const total_price = cartItems.reduce(
        (total, item) => total + item.item_price * item.quantity,
        0
      ).toFixed(2);

      res.status(200).send({
        total_price: parseFloat(total_price),
        number_of_items,
        items: cartItems
      });
    });
}

// 根路径
app.get("/", (req, res) => {
    res.json({ 
        message: "购物车API已启动!",
        version: "1.0",
        endpoints: {
            "GET /": "API信息",
            "GET /cart": "获取购物车商品",
            "POST /cart": "添加商品", 
            "GET /cart/:id": "获取单个商品",
            "PATCH /cart/:id": "更新商品数量", 
            "DELETE /cart/:id": "删除商品",
            "POST /users/register": "用户注册",
            "POST /users/login": "用户登录",
            "POST /users/logout": "用户登出"
        }
    });
});

// 启动服务器
app.listen(port, () => {
    console.log(`🚀 服务器运行在 http://localhost:${port}`);
});

// 错误处理中间件
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: '服务器内部错误!' });
});

// 404处理
app.use((req, res) => {
    res.status(404).json({ error: '端点未找到' });
});

module.exports = app;