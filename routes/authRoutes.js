const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

//Register
router.post("/register",async(req,res)=>{
    const { name,email,password } = req.body;
    const db = req.app.get("db") //my sql connection  from server.js
    try{
        //check if user exists
        const [existing] = await db.execute("SELECT * FROM users WHERE email = ?",[email]);
        if (existing.length>0){
            return res.status(400).json({ message: "User already exists"});
        }

        const hashedPassword = await bcrypt.hash(password,10);
      
        //insert user
        await db.execute("INSERT INTO users (name, email, password) VALUES (?, ?, ?)",[
                name,
                email,
                hashedPassword,
            ]);
        return res.status(201).json({ message: "User registered successfully" });
        } catch (err){
        console.error("Register error",err);
        res.status(500).json({ message: "Error registering user", error: err.message});
    }
});

//Login
router.post("/login", async (req,res)=>{
    const { email, password } = req.body;
    const db = req.app.get("db");
    try{
        //check if user exists
        const [users] = await db.execute("SELECT * FROM users WHERE email = ?",[email]);
        if (users.length === 0){
            return res.status(400).json({ msg: "Invalid credentials" });
        }

        const user = users[0];

        //compare password
        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){
            return res.status(400).json({ message: "Invalid credentials" })
        }
        //generate JWT
        const token = jwt.sign(
            { id: user.id }, process.env.JWT_SECRET || "secretkey", {   
            expiresIn: "1h",
        });
        res.json({ message: "Login successful", token });
        } catch(err){
        console.error("Login successful", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;