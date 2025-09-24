const db = require('../configuration/database');

const CartModel = {
    // 获取所有商品
    getAll: (callback) => {
        db.all("SELECT * FROM cart_items", [], callback);
    },
    
    // 根据ID获取单个商品
    getById: (id, callback) => {
        db.get("SELECT * FROM cart_items WHERE id = ?", [id], callback);
    },
    
    // 添加新商品
    create: (item, callback) => {
        const { item_name, item_price, quantity } = item;
        db.run(
            "INSERT INTO cart_items (item_name, item_price, quantity) VALUES (?, ?, ?)",
            [item_name, item_price, quantity],
            function(err) {
                callback(err, this.lastID);
            }
        );
    },
    
    // 更新商品数量
    updateQuantity: (id, quantity, callback) => {
        db.run(
            "UPDATE cart_items SET quantity = ? WHERE id = ?",
            [quantity, id],
            function(err) {
                callback(err, this.changes);
            }
        );
    },
    
    // 删除商品
    delete: (id, callback) => {
        db.run("DELETE FROM cart_items WHERE id = ?", [id], function(err) {
            callback(err, this.changes);
        });
    }
};

module.exports = CartModel;