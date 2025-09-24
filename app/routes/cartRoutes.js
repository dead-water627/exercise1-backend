const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

// 定义所有购物车路由
router.get('/', cartController.getAllItems);           // GET /cart - 获取所有商品
router.post('/', cartController.createItem);           // POST /cart - 添加新商品
router.get('/:id', cartController.getItemById);        // GET /cart/:id - 获取单个商品
router.patch('/:id', cartController.updateItemQuantity); // PATCH /cart/:id - 更新数量
router.delete('/:id', cartController.deleteItem);      // DELETE /cart/:id - 删除商品

module.exports = router;