import axios from "axios"

export const api = axios.create({
    baseURL: "http://localhost:5000"
})

export const uploadImage = async (data, uploadId) => {
    try {
        const res = await api.post("/api/image/upload", data, {
            headers: { "x-upload-id": uploadId }
        })
        return res.data
    } catch (err) {
        return err
    }
}

export const fetchAllFiles = async () => {
    try {
        const res = await api.get("/api/image/fetch");
        return res.data.data
    } catch (error) {
        return error
    }
}

export const deleteFile = async (id) => {
    try {
        const res = await api.delete("/api/image/delete", {
            headers: {"x-file-id": id}
        });
        return res.data
    } catch (error) {
        return error
    }
}