const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

//Add to cart
router.post("/add/:productId",authMiddleware, async (req,res)=>{
    const db = req.app.get("db");
    const userId = req.user.id;
    const productId = req.params.productId;

    try {
        await db.execute(
            "INSERT INTO cart (user_id,product_id) VALUES (?,?)",
            [userId, productId]
        );
        res.json({ message: "Added to cart"});
    } catch (error) {
        res.status(500).json({ message: "Error adding to cart"});
    }
});

//view cart
router.get("/",authMiddleware, async (req, res)=>{
    const db = req.app.get("db");
    const userID = req.user.id;

    try {
        const [items] = await db.execute(
            `Select c.id, p.name,p.price
             From cart c
             Join products p on c.product_id=p.id
             Where c.user_id=?`,
             [userID]
        );
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: "Error fetching cart"});
    }
});

module.exports=router;