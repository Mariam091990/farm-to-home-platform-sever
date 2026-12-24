import mongoose, { Schema } from "mongoose";
const userSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    image: {
        type: String,
    },
    role: {
        type: String,
        enum: ["user", "operator", "admin"],
        default: "user",
        required: true,
    },
    phone: {
        type: String,
        trim: true,
    },
    district: {
        type: String,
        trim: true,
    },
    address: {
        type: String,
        trim: true,
    },
    farmName: {
        type: String,
        trim: true,
    },
    isVerified: {
        type: Boolean,
        default: false,
        required: true,
    },
}, {
    timestamps: true,
    collection: "user",
});
export const User = mongoose.model("User", userSchema);
//# sourceMappingURL=user.model.js.map