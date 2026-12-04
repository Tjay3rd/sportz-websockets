import express from "express";
import { matchRouter } from "./routes/matches.js";
import { commentaryRouter } from "./routes/commentary.js";
import * as http from "node:http";
import { attachWebsocketServer } from "./ws/server.js";
import { securityMiddleware } from "./arcjet.js";

const app = express();
const server = http.createServer(app);
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || "0.0.0.0";

app.use(express.json());
app.use(securityMiddleware());
app.use("/matches", matchRouter);
app.use("/matches/:id/commentary", commentaryRouter);

const { broadcastMatchCreated } = attachWebsocketServer(server);
app.locals.broadcastMatchCreated = broadcastMatchCreated;

server.listen(PORT, HOST || "0.0.0.0", () => {
	// Fallback to localhost if HOST is 0.0.0.0, otherwise use the specific HOST
	const displayHost = HOST === "0.0.0.0" || !HOST ? "localhost" : HOST;
	console.log(`Listening at http://${displayHost}:${PORT}`);
	console.log(`WebSocket server is running at ws://${displayHost}:${PORT}/ws`);
});
