const express = require('express');
const router = express.Router();

router.get("/",async(req,res)=>{
    const db = req.app.get("db");
    try{
        const [products] = await db.execute("SELECT * FROM products");
        res.json(products);
    } catch(err){
        res.status(500).json({ message:"Error fetching products" });
    }
})
module.exports = router;