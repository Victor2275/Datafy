import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { MongoClient } from 'mongodb';
import { setServers } from "node:dns/promises";



dotenv.config();

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI, {
    dbName: "users",
})
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));


app.use("/api/auth", authRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
