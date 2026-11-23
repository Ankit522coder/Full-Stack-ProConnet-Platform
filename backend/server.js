import express from 'express' ;
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import postRoutes from "./routes/posts.routes.js";
import userRoutes from "./routes/user.routes.js";

dotenv.config();

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT ?? 9080);
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
    throw new Error(
        "MONGODB_URI is not configured. Create backend/.env from backend/.env.example and set it to your MongoDB connection string."
    );
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(userRoutes);
app.use(postRoutes);
app.use(express.static(path.join(__dirname, "uploads")));


const start = async () => {
    await mongoose.connect(mongoUri);
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
}

start().catch((error) => {
    console.error("Unable to start server:", error.message);
    process.exitCode = 1;
});