const CartModel = require('../models/cartModel');
const Joi = require('joi');

// Joi验证规则
const itemSchema = Joi.object({
    item_name: Joi.string().min(1).max(100).required(),
    item_price: Joi.number().min(0).required(),
    quantity: Joi.number().integer().min(1).required()
});

const quantitySchema = Joi.object({
    quantity: Joi.number().integer().min(1).required()
});

const CartController = {
    // 获取所有商品
    getAllItems: (req, res) => {
        CartModel.getAll((err, items) => {
            if (err) {
                console.error('获取商品失败:', err);
                return res.status(500).json({ error: '获取商品失败' });
            }
            res.json(items);
        });
    },

    // 获取单个商品
    getItemById: (req, res) => {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: '无效的ID格式' });
        }

        CartModel.getById(id, (err, item) => {
            if (err) {
                console.error('获取商品失败:', err);
                return res.status(500).json({ error: '获取商品失败' });
            }
            if (!item) {
                return res.status(404).json({ error: '商品未找到' });
            }
            res.json(item);
        });
    },

    // 创建新商品
    createItem: (req, res) => {
        // 验证数据
        const { error } = itemSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        CartModel.create(req.body, (err, id) => {
            if (err) {
                console.error('创建商品失败:', err);
                return res.status(500).json({ error: '创建商品失败' });
            }
            res.status(201).json({
                id: id,
                item_name: req.body.item_name,
                item_price: req.body.item_price,
                quantity: req.body.quantity,
                message: '商品添加成功'
            });
        });
    },

    // 更新商品数量
    updateItemQuantity: (req, res) => {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: '无效的ID格式' });
        }

        // 验证数量
        const { error } = quantitySchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        CartModel.updateQuantity(id, req.body.quantity, (err, changes) => {
            if (err) {
                console.error('更新失败:', err);
                return res.status(500).json({ error: '更新失败' });
            }
            if (changes === 0) {
                return res.status(404).json({ error: '商品未找到' });
            }
            res.json({ message: '数量更新成功' });
        });
    },

    // 删除商品
    deleteItem: (req, res) => {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: '无效的ID格式' });
        }

        CartModel.delete(id, (err, changes) => {
            if (err) {
                console.error('删除失败:', err);
                return res.status(500).json({ error: '删除失败' });
            }
            if (changes === 0) {
                return res.status(404).json({ error: '商品未找到' });
            }
            res.json({ message: '商品删除成功' });
        });
    }
};

module.exports = CartController;
//咪咪咪