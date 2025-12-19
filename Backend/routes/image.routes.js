import express from "express"
// import upload from "../config/multer.js";
import { deleteFile, fetchAllFiles, uploadFile } from "../controller/image.controller.js";

const router = express.Router();

router.post("/upload", uploadFile)
router.get("/fetch", fetchAllFiles)
router.delete("/delete", deleteFile)

export default router;