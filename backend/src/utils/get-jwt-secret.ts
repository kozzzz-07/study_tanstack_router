import dotenv from "dotenv";
dotenv.config();

// Unit8Arrayに変換
export const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);
