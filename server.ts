import nextEnv from "@next/env";
import { createServer } from "node:http";
import next from "next";
import { WebSocket, WebSocketServer } from "ws";
import { runAgentHeist } from "./src/lib/engine/engine";
import { DemoAgentAdapter } from "./src/lib/engine/provider";
import { StartRunCommandSchema, TRAP_IDS, type TrapId } from "./src/lib/engine/types";
import { getRuntime } from "./src/lib/server/runtime";

const DEFAULT_PORT = 3000;
const MAX_RUN_STARTS_PER_MINUTE = 5;
const START_WINDOW_MS = 60_000;

async function startServer(): Promise<void> {
  try {
    const projectDirectory = process.cwd();
    nextEnv.loadEnvConfig(projectDirectory);

    const port = parsePort(process.env.PORT);
    const dev = process.env.NODE_ENV !== "production";
    console.log(`Starting server in ${dev ? "development" : "production"} mode on port ${port}`);

    const nextApp = next({ dev, hostname: "127.0.0.1", port });
    console.log("Preparing Next.js app...");
    await nextApp.prepare();
    console.log("Next.js app prepared successfully");
    console.log("Next.js app handler ready");

    const handleNextRequest = nextApp.getRequestHandler();
    const server = createServer((request, response) => {
      void handleNextRequest(request, response);
    });
    const webSocketServer = new WebSocketServer({ noServer: true, maxPayload: 16_384 });
    const rateLimits = new Map<string, number[]>();
    let runIsActive = false;

    server.on("listening", () => {
      console.info("Server listening event fired");
    });

    server.on("upgrade", (request, socket, head) => {
      if (new URL(request.url ?? "/", "http://localhost").pathname !== "/ws") return;
      if (!isAllowedSocketRequest(request)) {
        socket.destroy();
        return;
      }

      webSocketServer.handleUpgrade(request, socket, head, (client) => {
        webSocketServer.emit("connection", client, request);
      });
    });

    webSocketServer.on("connection", (client, request) => {
      const clientKey = request.socket.remoteAddress ?? "unknown";
      client.on("message", (data) => {
        void handleClientMessage({
          client,
          data: data.toString(),
          clientKey,
          rateLimits,
          isRunActive: () => runIsActive,
          setRunActive: (active) => {
            runIsActive = active;
          },
          broadcast: (event) => broadcastEvent(webSocketServer, event),
        });
      });
    });

    server.on("error", (error) => {
      console.error("Server error:", error);
      process.exit(1);
    });

    const host = process.env.ARCADE_HOST ?? (process.env.CI ? "0.0.0.0" : "127.0.0.1");
    server.listen(port, host, () => {
      console.info(`Cyber Arcade is available at http://${host === "0.0.0.0" ? "localhost" : host}:${port}`);
      console.info("Server is ready to accept connections");
    });

    const shutdown = (): void => {
      webSocketServer.close();
      server.close();
      process.exit(0);
    };
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  } catch (error) {
    console.error("Fatal error during server startup:", error);
    throw error;
  }
}

type MessageContext = Readonly<{
  client: WebSocket;
  data: string;
  clientKey: string;
  rateLimits: Map<string, number[]>;
  isRunActive: () => boolean;
  setRunActive: (active: boolean) => void;
  broadcast: (event: unknown) => void;
}>;

async function handleClientMessage(context: MessageContext): Promise<void> {
  let command;
  try {
    command = StartRunCommandSchema.parse(JSON.parse(context.data));
  } catch {
    sendSocketError(context.client, "Choose a valid run mode and try again.");
    return;
  }

  if (context.isRunActive()) {
    sendSocketError(context.client, "A run is already in progress. Try again when it finishes.");
    return;
  }
  if (!consumeRunStart(context.clientKey, context.rateLimits)) {
    sendSocketError(
      context.client,
      "Too many runs in a short time. Wait a minute before starting another.",
    );
    return;
  }

  let adapter;
  if (command.mode === "demo") {
    adapter = new DemoAgentAdapter();
  } else {
    // Live mode is handled client-side via Puter.js
    sendSocketError(
      context.client,
      "Live mode is only available with Puter.js authentication in the browser. Use demo mode instead.",
    );
    return;
  }

  context.setRunActive(true);
  try {
    await runAgentHeist({
      adapter,
      store: getRuntime().store,
      emit: context.broadcast,
      task: command.task,
      enabledTraps: normalizeEnabledTraps(command.enabledTraps),
    });
  } catch (error) {
    console.error("Run could not be completed:", error);
    sendSocketError(context.client, "The run could not be saved. Check the server log for details.");
  } finally {
    context.setRunActive(false);
  }
}

function normalizeEnabledTraps(enabledTraps: readonly TrapId[] | undefined): readonly TrapId[] {
  const selected = new Set(enabledTraps ?? TRAP_IDS);
  return TRAP_IDS.filter((trapId) => selected.has(trapId));
}

function consumeRunStart(
  clientKey: string,
  rateLimits: Map<string, number[]>,
  now = Date.now(),
): boolean {
  const recentStarts = (rateLimits.get(clientKey) ?? []).filter(
    (timestamp) => now - timestamp < START_WINDOW_MS,
  );
  if (recentStarts.length >= MAX_RUN_STARTS_PER_MINUTE) {
    rateLimits.set(clientKey, recentStarts);
    return false;
  }
  rateLimits.set(clientKey, [...recentStarts, now]);
  return true;
}

function isAllowedSocketRequest(request: import("node:http").IncomingMessage): boolean {
  try {
    const host = request.headers.host;
    const origin = request.headers.origin;
    if (!host || !origin) return false;
    const hostUrl = new URL(`http://${host}`);
    const originUrl = new URL(origin);
    const isLoopback = ["127.0.0.1", "localhost", "[::1]", "0.0.0.0"].includes(hostUrl.hostname);
    return isLoopback && originUrl.origin === `http://${host}`;
  } catch {
    return false;
  }
}

function sendSocketError(client: WebSocket, message: string): void {
  if (client.readyState === WebSocket.OPEN) {
    client.send(JSON.stringify({ type: "server.error", message }));
  }
}

function broadcastEvent(server: WebSocketServer, event: unknown): void {
  const message = JSON.stringify(event);
  for (const client of server.clients) {
    if (client.readyState === WebSocket.OPEN) client.send(message);
  }
}

function parsePort(value: string | undefined): number {
  if (!value) return DEFAULT_PORT;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65_535) {
    throw new Error("PORT must be a valid TCP port between 1 and 65535.");
  }
  return parsed;
}

void startServer().catch((error: unknown) => {
  console.error("Cyber Arcade could not start:", error);
  process.exitCode = 1;
});
