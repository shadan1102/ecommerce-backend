const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("🚀 E-commerce backend running with MySQL");
});

// Start server only after DB is connected
(async () =>{
    try{
        const connection = await connectDB();
        app.set("db", connection);
        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
    }  catch (err){
        console.error("Error starting server:", err);
    }
})();

// Graceful shutdown
process.on("SIGINT", async () => {
  await closeDB();
  process.exit(0);
});

const authRoutes = require ("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const productRoutes = require("./routes/productRoutes");
app.use("/api/products",productRoutes);

const cartRoutes = require("./routes/cartRoutes");
app.use("/api/cart", cartRoutes); 

const orderRoutes = require("./routes/orderRoutes");
app.use("/api/orders",orderRoutes)