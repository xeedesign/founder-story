import serverless from "serverless-http";
import { app, ensureStoreReady } from "../../server/index.mjs";

const serverlessHandler = serverless(app);

export async function handler(event, context) {
  context.callbackWaitsForEmptyEventLoop = false;
  await ensureStoreReady();

  // Normalize Netlify function path (/.netlify/functions/api/...) -> /api/...
  if (typeof event.path === "string" && event.path.startsWith("/.netlify/functions/api")) {
    const rest = event.path.slice("/.netlify/functions/api".length);
    event.path = `/api${rest || ""}`;
  }

  return serverlessHandler(event, context);
}
