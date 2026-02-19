import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from "./models/User.js";
import { MongoClient } from 'mongodb';
import { setServers } from "node:dns/promises";



dotenv.config();

mongoose.connect(process.env.MONGODB_URI, {
    dbName: "users",
})
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));



