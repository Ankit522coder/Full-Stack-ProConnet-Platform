import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const backendDirectory = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    ".."
);

export const uploadDirectory = process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(backendDirectory, "uploads");

fs.mkdirSync(uploadDirectory, { recursive: true });
