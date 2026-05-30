import 'dotenv/config'
import express from "express";
import mysql from "mysql2/promise";
import db from "./db/db.config.js";
import mainRoutes from "./src/api/main.routes.js";
import {errorHandler} from "./src/middleware/error-handler.js";
import cors from 'cors';

const app = express();
app.use (cors());
app.use(express.json()); // Middleware to parse JSON bodies
app.use('/api', mainRoutes);

// Error handling middleware
app.use(errorHandler);



async function startServer() {
    try { 
     const connection = await db.getConnection();
    //  console.log("Connected to the database successfully!");       
       connection.release(); // Release the connection back to the pool 
        app.listen(3777, err => {
            if (err) {
                throw err;
            }

             console.log("Server is running on port http://localhost:3777");
        });
    }catch (error) {
        console.error("Error connecting to the database:", error.message);
      
    }

};

startServer();