import mongoose from "mongoose";

// One shared connection. On Netlify each function instance reuses it
// between requests instead of reconnecting every time.
let connecting = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!connecting) {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not set");
    }
    const dbName = process.env.DB_NAME || "sehrish_cinema_hub";

    connecting = mongoose
      .connect(`${process.env.MONGODB_URI}/${dbName}`, {
        serverSelectionTimeoutMS: 10000,
      })
      .then(() => {
        console.log("Database connected");
        return mongoose.connection;
      })
      .catch((error) => {
        connecting = null; // allow a retry on the next request
        throw error;
      });
  }

  return connecting;
};

export default connectDB;
