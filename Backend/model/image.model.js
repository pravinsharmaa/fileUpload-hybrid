import mongoose from "mongoose";

const imageSchema = new mongoose.Schema({
    url: {
        type: String,
        required: true,
        trim: true
    },
    gcsPath: {
        type: String,
        required: true,
        trim: true
    }
},
    { timestamps: true }
)

export default mongoose.model("Image", imageSchema)