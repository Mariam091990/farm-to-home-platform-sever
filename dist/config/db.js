import mongoose from "mongoose";
import env from './env.js';
export const connectDB = async () => {
    try {
        await mongoose.connect(env.DATABASE_URL, { dbName: env.DB_NAME });
        console.log("MongoDB connected successfully");
    }
    catch (error) {
        console.error("MongoDB connection error:", error);
        throw error;
    }
};
//  optional: listen for connection events
mongoose.connection.on("connected", () => {
    console.log("MongoDB connected");
});
mongoose.connection.on("disconnected", () => {
    console.log("MongoDB disconnected");
});
mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err);
});
export default connectDB;
//# sourceMappingURL=db.js.map