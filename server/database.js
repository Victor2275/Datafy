import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import { setServers } from "node:dns/promises";

setServers(["1.1.1.1", "8.8.8.8"]);


dotenv.config();


//const uri = process.env.MONGODB_URI;
const uri = "mongodb+srv://datafyAdmin:DATAFY5@datafyserver.rdp3qxr.mongodb.net/?appName=DatafyServer";

const client = new MongoClient(uri);

async function connectDB() {
    try {
        console.log("Hi");
        await client.connect();
        console.log("Connected successfully to MongoDB Atlas");

        const dbs = await client.db().admin().listDatabases();
        console.log("Databases:", dbs.databases.map(db => db.name));

    } catch (e) {
        console.error("Connection failed:", e);
    } finally {
        await client.close();
    }
}


connectDB();



