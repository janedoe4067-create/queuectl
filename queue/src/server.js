const express = require("express");
const path = require("path");
require("dotenv").config();
const { connectDB } = require("./config/db");
const routes = require("./api/routes");
const logger = require("./utils/logger");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api", routes);

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      logger.info(`🚀 QueueCTL server running on http://localhost:${PORT}`);
      console.log(`\n🚀 QueueCTL server started on port ${PORT}\n`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
}

process.on("SIGINT", () => {
  logger.info("Shutting down server...");
  process.exit(0);
});

if (require.main === module) {
  start();
}

module.exports = app;
