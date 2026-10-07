// Netlify Function: runs the whole Express API on Netlify.
// netlify.toml sends every /api/* request here.
import express from "express";
import serverless from "serverless-http";
import app from "../app.js";

const FUNCTION_PATH = "/.netlify/functions/api";

// Requests arrive as /api/... (through the redirect) or as
// /.netlify/functions/api/... (direct call). Normalise both to /api/...
const netlifyApp = express();
netlifyApp.use((req, res, next) => {
  if (req.url.startsWith(FUNCTION_PATH)) {
    req.url = "/api" + (req.url.slice(FUNCTION_PATH.length) || "/");
  }
  next();
});
netlifyApp.use(app);

const serverlessHandler = serverless(netlifyApp);

export const handler = async (event, context) => {
  // Don't wait for the open database connection to close before replying
  context.callbackWaitsForEmptyEventLoop = false;
  return serverlessHandler(event, context);
};
