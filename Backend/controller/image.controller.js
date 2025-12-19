import { deleteGCSObj, streamToGCS } from "../services/gcs.service.js";
import Image from "../model/image.model.js";
import { v4 as uuid } from "uuid"
import busboy from "busboy";

export const uploadFile = (req, res) => {
    const uploadId = req.headers["x-upload-id"];
    if (!uploadId) {
        return res.status(400).json({ message: "Upload ID missing!" });
    }

    const bus = busboy({ headers: req.headers });
    let responded = false;

    bus.on("file", async (field, file, info) => {
        if (responded) return;

        const { filename, mimeType, mimetype } = info;
        const type = mimeType || mimetype;
        const totalBytes = Number(req.headers["content-length"]);

        try {
            const { url, gcsPath } = await streamToGCS(
                file,
                filename,
                uploadId,
                type,
                totalBytes
            );

            await Image.create({ url, gcsPath });

            responded = true;
            res.status(201).json({ success: true, url });
        } catch (err) {
            console.error(err);
            if (!responded) {
                responded = true;
                res.status(500).json({ message: "Upload failed" });
            }
        }
    });

    req.pipe(bus);
};


export const fetchAllFiles = async (req, res) => {
    try {
        const images = await Image.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "All Images fetched successfully",
            data: images
        })
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Error occurred while fetching images"
        });
    }
}

export const deleteFile = async (req, res) => {
    try {
        const id = req.headers["x-file-id"];

        const file = await Image.findById(id);
        if (!file) {
            return res.status(404).json({ message: "File not found" });
        }

        await deleteGCSObj(file.gcsPath);
        await Image.findByIdAndDelete(id);

        res.json({
            success: true,
            message: "File deleted successfully",
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Error occurred while deleting file",
        });
    }
};
