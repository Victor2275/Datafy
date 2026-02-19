import express from "express";
import { register } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);

export default router;


app.use("/api/auth", authRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});