import { createServer } from "node:http";
import { APP_NAME } from "@resumetrik/shared";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

const app = createApp();
const server = createServer(app);

async function startServer() {
  try {
    await connectDatabase();

    server.listen(env.port, () => {
      console.log(`${APP_NAME} server listening on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

void startServer();
