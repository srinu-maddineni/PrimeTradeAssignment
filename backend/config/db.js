import mongoose from "mongoose";
import dns from "dns";

// Force Node.js to use public DNS servers (fixes the querySrv ECONNREFUSED error on Windows/certain networks)
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        // MongoDB connected successfully
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        process.exit(1);
    }
}
export default connectDB;
