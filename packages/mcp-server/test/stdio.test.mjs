import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const bin = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../bin/yushi-mcp.js");

function startMock() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let raw = "";
      req.on("data", (chunk) => (raw += chunk));
      req.on("end", () => {
        const body = JSON.parse(raw || "{}");
        const auth = req.headers.authorization ?? "";
        const send = (payload) => {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify(payload));
        };
        if (body.method === "tools/list") {
          send({
            jsonrpc: "2.0",
            id: body.id,
            result: { tools: [{ name: "search_offers", inputSchema: { type: "object" } }, { name: "whoami", inputSchema: { type: "object" } }] },
          });
          return;
        }
        if (body.method === "tools/call") {
          const name = body.params?.name;
          if (name === "whoami" && auth !== "Bearer ysa_test_token") {
            send({ jsonrpc: "2.0", id: body.id, result: { content: [{ type: "text", text: JSON.stringify({ error: "missing token" }) }], isError: true } });
            return;
          }
          send({ jsonrpc: "2.0", id: body.id, result: { content: [{ type: "text", text: JSON.stringify({ ok: true, name, auth }) }], isError: false } });
          return;
        }
        send({ jsonrpc: "2.0", id: body.id, error: { code: -32601, message: "not found" } });
      });
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}

function runSession(env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [bin], {
      env: { ...process.env, ...env },
      stdio: ["pipe", "pipe", "pipe"],
    });
    const messages = [];
    let buffer = "";
    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString();
      let index;
      while ((index = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, index).trim();
        buffer = buffer.slice(index + 1);
        if (line) messages.push(JSON.parse(line));
      }
    });
    const send = (message) => child.stdin.write(`${JSON.stringify(message)}\n`);
    send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } });
    send({ jsonrpc: "2.0", method: "notifications/initialized" });
    send({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
    send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "whoami", arguments: {} } });
    setTimeout(() => {
      child.stdin.end();
    }, 250);
    child.on("error", reject);
    child.on("close", () => resolve(messages));
  });
}

test("stdio bridge initializes, lists tools and forwards auth token", async () => {
  const { server, base } = await startMock();
  try {
    const messages = await runSession({ YUSHI_API_BASE: base, YUSHI_AGENT_TOKEN: "ysa_test_token" });
    const byId = new Map(messages.map((message) => [message.id, message]));
    assert.equal(byId.get(1).result.serverInfo.name, "yushi-mcp-stdio");
    assert.deepEqual(byId.get(2).result.tools.map((tool) => tool.name), ["search_offers", "whoami"]);
    assert.equal(byId.get(3).result.isError, false);
    assert.match(byId.get(3).result.content[0].text, /ysa_test_token/);
  } finally {
    server.close();
  }
});

test("stdio bridge forwards tool errors without crashing", async () => {
  const { server, base } = await startMock();
  try {
    const messages = await runSession({ YUSHI_API_BASE: base });
    const call = messages.find((message) => message.id === 3);
    assert.equal(call.result.isError, true);
    assert.match(call.result.content[0].text, /missing token/);
  } finally {
    server.close();
  }
});
