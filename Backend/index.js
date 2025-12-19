import { configDotenv } from "dotenv";
configDotenv();

import express from "express"
import cors from "cors"
import connectDB from "./config/db.js";
import imageRoutes from "./routes/image.routes.js"
import http from "http"
import { initSocket } from "./config/socket.js";

connectDB()
const app = express();
const server = http.createServer(app);

initSocket(server)

app.use(cors({
    origin: "*",
}));
// app.use(express.json())

app.use((req, res, next) => {
    const start = Date.now();
    res.on("finish", () => {
        console.log(
            `[${req.method}] ${req.originalUrl} → ${res.statusCode} (${Date.now() - start} ms)`
        );
    });
    next();
});

app.use("/api/image", imageRoutes)

const PORT = process.env.PORT
server.listen(PORT, () => console.log(`Server running on port ${PORT}`))