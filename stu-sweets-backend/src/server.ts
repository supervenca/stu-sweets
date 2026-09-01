import dotenv from "dotenv";
dotenv.config();

import { ENV } from "./config/env.js";

import http from "http";
import app from "./app.js";
import { initWebSocket } from "./ws/wsServer.js";

const PORT = ENV.PORT;
const server = http.createServer(app);

initWebSocket(server);

server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
