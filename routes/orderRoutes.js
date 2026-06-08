const express = require('express');
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");

//Place order
router.post("/",authMiddleware,async(req,res)=>{
    const db = req.app.get("db");
    const userId = req.user.id;

    try {
        //1. get cart items
        const [cartItems] = await db.execute(
            `SELECT p.id, p.price 
            FROM cart c
            JOIN products p ON c.product_id=p.id
            WHERE c.user_id=?`,
            [userId]
        );

        if(cartItems.length === 0){
            return res.status(400).json({ message: "Cart is empty"});
        }

        //2. Calculate total 
        const total = cartItems.reduce((sum,item)=> sum+Number(item.price),0);

        //3.Create order
        const [orderResult] = await db.execute(
            `INSERT INTO orders (user_id,total_amount) VALUES (?,?)`,
            [userId,total]
        );

        const orderId = orderResult.insertId;

        //4. Insert order items
        for(let item of cartItems){
            await db.execute(
                "INSERT INTO order_items (order_id,product_id,price) VALUES (?,?,?)",
                [orderId,item.id,item.price]
            );
        }

        //5. Clear cart
        await db.execute("DELETE FROM cart where user_id=?",[userId]);
        res.json({ message:"Order placed successfully",orderId})
    } catch (error) {
        res.status(500).json({ message:"Error placing order" });
    }
});
//get user orders
router.get("/",authMiddleware,async(req,res)=>{
    const db = req.app.get("db");
    const userId = req.user.id;

    try{
        const [orders] = await db.execute(
            'Select * from orders Where user_id=? Order By created_at DESC',[userId]
        );
        res.json(orders);
    } catch(error){
        res.status(500).json({ message: "Error fetching orders" });
    }
});

module.exports = router;