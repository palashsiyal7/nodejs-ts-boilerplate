import mongoose from "mongoose";
import config from "../../configs";
import logger from "../log/logger";

const connectWithMongoDb = async (): Promise<void> => {
  const { MONGODB_URI } = config;

  logger.info("Connecting to MongoDB...");
  mongoose.connection.once("open", () => {
    logger.info("MongoDB connection is open");
  });
  mongoose.connection.on("error", (error) => {
    logger.error("MongoDB connection error", error);
  });

  await mongoose.connect(MONGODB_URI, {
    autoIndex: true,
    autoCreate: true,
  });
  logger.info("Connected to MongoDB");
};

const disconnectWithMongoDb = async (): Promise<void> => {
  logger.info("Disconnecting from MongoDB...");
  await mongoose.disconnect();
  logger.info("Disconnected from MongoDB");
};

export { connectWithMongoDb, disconnectWithMongoDb };
