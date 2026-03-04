import { createServer } from "node:http";
import { app } from "./app.js";
import { env } from "./config/env.js";
import { connectMongo } from "./config/mongo.js";
import { initRedis } from "./config/redis.js";

async function main() {
  await connectMongo(env.MONGODB_URI);
  await initRedis();

  const server = createServer(app);
  server.listen(env.PORT, () => {
    console.log(`URL Shortener listening on :${env.PORT}`);
  });
}

main().catch((err) => {
  console.error("Fatal startup error:", err);
  process.exit(1);
});

