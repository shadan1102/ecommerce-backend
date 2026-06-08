const mysql = require("mysql2/promise");

async function connectDB(){
    try{
        const connection =  await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT
        });
        console.log("MySQL DB connected");
        return connection;
        } catch(err){
            console.error("MySQL connection failed: ",err.message);
            process.exit(1);
        }
    }
module.exports = connectDB;    