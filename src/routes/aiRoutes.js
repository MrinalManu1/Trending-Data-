import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { generateContent } from "../controllers/AI logic/contentGenerator.js";
import { generateThumbnail } from "../controllers/AI logic/thumbnailGenerator.js";

const router = express.Router();

router.post("/generate-content", authMiddleware, generateContent);

router.post("/generate-thumbnail", authMiddleware, generateThumbnail);



export default router;
