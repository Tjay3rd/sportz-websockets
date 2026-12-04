import { WebSocket, WebSocketServer } from "ws";
import { wsArcjet } from "../arcjet.js";

function sendJson(socket, payload) {
	if (socket.readyState !== WebSocket.OPEN) return;
	socket.send(JSON.stringify(payload));
}

function broadcast(wss, payload) {
	const message = JSON.stringify(payload);
	for (const client of wss.clients) {
		if (client.readyState !== WebSocket.OPEN) continue;
		client.send(message);
	}
}

export function attachWebsocketServer(server) {
	const wss = new WebSocketServer({ noServer: true, path: "/ws", maxPayload: 1024 * 1024 });

	server.on("upgrade", async (req, socket, head) => {
		const { pathname } = new URL(req.url, `http://${req.headers.host}`);

		//This manual check happens on a TCP level(raw node.js http server) way before the req ever hits the express server, so arcjet only works on "/ws" routes, before " path: '/ws' " in "new WebSocketServer" according to Claude - The upgrade event fires on the raw Node HTTP server before ws even sees the request. .
		if (pathname !== "/ws") {
			socket.destroy();
			return;
		}

		if (wsArcjet) {
			try {
				const decision = await wsArcjet.protect(req);

				if (decision.isDenied()) {
					if (decision.reason.isRateLimit()) {
						socket.write("HTTP/1.1 429 Too Many Requests\r\n\r\n");
					} else {
						socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
					}
					socket.destroy();
					return;
				}
			} catch (e) {
				console.error("WS upgrade protection error", e);
				socket.write("HTTP/1.1 500 Internal Server Error\r\n\r\n");
				socket.destroy();
				return;
			}
		}

		wss.handleUpgrade(req, socket, head, (ws) => {
			wss.emit("connection", ws, req);
		});
	});

	wss.on("connection", async (socket, _ /*req*/) => {
		socket.isAlive = true;
		socket.on("pong", () => (socket.isAlive = true));

		sendJson(socket, { type: "welcome" });

		socket.on("error", (error) => {
			console.error("WebSocket error:", error);
			socket.terminate();
		});
	});

	const interval = setInterval(() => {
		wss.clients.forEach((client) => {
			if (client.isAlive === false) return client.terminate();
			client.isAlive = false;
			client.ping();
		});
	}, 30000);

	wss.on("close", () => clearInterval(interval));

	function broadcastMatchCreated(match) {
		broadcast(wss, { type: "match_created", data: match });
	}
	return { broadcastMatchCreated };
}
