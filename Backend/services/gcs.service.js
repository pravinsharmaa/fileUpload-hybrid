import { Storage } from "@google-cloud/storage"
import path from "path"
import { getIO } from "../config/socket.js";

const storage = new Storage({ keyFilename: path.resolve("gcs-key.json") })

export const streamToGCS = (filestream, filename, uploadId, mimeType, totalBytes) => {
    return new Promise((resolve, reject) => {
        const bucket = storage.bucket(process.env.GCS_BUCKET_NAME)

        const io = getIO();

        let uploadedBytes = 0;
        const blob = bucket.file(`images/${Date.now()}-${filename}`)

        const gcsStream = blob.createWriteStream({
            resumable: false,
            metadata: { contentType: mimeType }
        })

        filestream.on("data", (chunk) => {
            uploadedBytes += chunk.length;
            const percent = Math.round((uploadedBytes / totalBytes) * 100);

            io.to(uploadId).emit("upload-progress", percent)
            console.log("Emit:", percent, uploadId);
        })

        gcsStream.on("finish", () => {
            io.to(uploadId).emit("upload-progress", 100)
            resolve({
                url: `https://storage.googleapis.com/${bucket.name}/${blob.name}`,
                gcsPath: blob.name
            });
        })

        gcsStream.on("error", reject);

        filestream.pipe(gcsStream)
    })
}

export const deleteGCSObj = async (gcsPath) => {
    const bucket = storage.bucket(process.env.GCS_BUCKET_NAME)
    await bucket.file(gcsPath).delete()
}