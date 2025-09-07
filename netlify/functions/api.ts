import serverless from "serverless-http";

import serverless from "serverless-http";
import dotenv from "dotenv";
import { createServer } from "../../server";

// Load local .env during development
dotenv.config();

export const handler = serverless(createServer());
