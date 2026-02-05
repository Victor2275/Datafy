require('dotenv').config(); // Loads variables from .env
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri);

async function connectDB() {
    try {
        await client.connect();
        console.log("Connected successfully to MongoDB Atlas");
    } catch (e) {
        console.error("Connection failed:", e);
    }
}

connectDB();