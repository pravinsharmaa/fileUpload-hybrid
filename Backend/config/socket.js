import { Server } from "socket.io"
let io;

export const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: "*"
        }
    })

    io.on("connection", (socket) => {
        console.log("Socket connected", socket.id);

        socket.on("join-upload", (uploadId) => {
            console.log("Joining room: ", uploadId)
            socket.join(uploadId)
        })
    })

    return io;
}

export const getIO = () => {
    if (!io) throw new Error("Socket.io not initialized");
    return io;
};