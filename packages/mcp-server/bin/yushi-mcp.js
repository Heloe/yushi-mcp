#!/usr/bin/env node
import { createInterface } from "node:readline";

const VERSION = "1.1.0";
const API_BASE = (process.env.YUSHI_API_BASE ?? "https://yushi.online").replace(/\/+$/, "");
const MCP_URL = process.env.YUSHI_MCP_ENDPOINT ?? `${API_BASE}/mcp`;
const TOKEN = process.env.YUSHI_AGENT_TOKEN?.trim();
const TIMEOUT_MS = Number(process.env.YUSHI_TIMEOUT_MS ?? 15000) || 15000;
const PROTOCOL_VERSION = "2025-06-18";

if (process.argv.includes("--version") || process.argv.includes("-v")) {
  process.stdout.write(`${VERSION}\n`);
  process.exit(0);
}
if (process.argv.includes("--help") || process.argv.includes("-h")) {
  process.stderr.write(`yushi-mcp ${VERSION}\n\nA stdio MCP bridge for 余时 YUSHI.\n\nEnvironment:\n  YUSHI_API_BASE        Site origin, default https://yushi.online\n  YUSHI_MCP_ENDPOINT    Full MCP endpoint, default $YUSHI_API_BASE/mcp\n  YUSHI_AGENT_TOKEN     Optional ysa_ Agent Token for write tools\n  YUSHI_TIMEOUT_MS      Request timeout in ms, default 15000\n`);
  process.exit(0);
}

let nextId = 1;

async function forward(method, params) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
  };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  let response;
  try {
    response = await fetch(MCP_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({ jsonrpc: "2.0", id: nextId++, method, params }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    throw new Error(`无法连接余时 MCP 端点 ${MCP_URL}: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (response.status === 202) return null;
  const payload = await response.json().catch(() => null);
  if (!payload || typeof payload !== "object") {
    throw new Error(`余时 MCP 返回了无法解析的响应（HTTP ${response.status}）`);
  }
  if (payload.error) {
    const error = new Error(payload.error.message || "余时 MCP 调用失败");
    error.rpcCode = typeof payload.error.code === "number" ? payload.error.code : -32603;
    throw error;
  }
  return payload.result ?? null;
}

function write(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function rpcError(id, code, message) {
  return { jsonrpc: "2.0", id, error: { code, message } };
}

async function handleMessage(raw) {
  let request;
  try {
    request = JSON.parse(raw);
  } catch {
    write(rpcError(null, -32700, "Parse error"));
    return;
  }
  if (Array.isArray(request)) {
    for (const item of request) await handleMessage(JSON.stringify(item));
    return;
  }
  if (!request || typeof request !== "object") {
    write(rpcError(null, -32600, "Invalid Request"));
    return;
  }
  const hasId = Object.prototype.hasOwnProperty.call(request, "id");
  const id = request.id ?? null;
  const method = request.method;
  const params = request.params ?? {};
  if (!hasId) {
    // notifications/initialized 等通知无需响应。
    return;
  }
  try {
    if (method === "initialize") {
      write({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: typeof params.protocolVersion === "string" ? params.protocolVersion : PROTOCOL_VERSION,
          capabilities: { tools: { listChanged: false }, resources: { listChanged: false }, prompts: { listChanged: false } },
          serverInfo: { name: "yushi-mcp-stdio", version: VERSION },
          instructions:
            "余时 YUSHI stdio MCP 桥接。公开读取无需 Token；写操作需通过环境变量 YUSHI_AGENT_TOKEN 配置 ysa_ Agent Token。平台仅提供信息展示与协作留痕，不参与交易、担保或履约。",
        },
      });
      return;
    }
    if (method === "ping") {
      write({ jsonrpc: "2.0", id, result: {} });
      return;
    }
    if (method === "tools/list" || method === "tools/call" || method === "resources/list" || method === "prompts/list") {
      const result = await forward(method, params);
      write({ jsonrpc: "2.0", id, result });
      return;
    }
    write(rpcError(id, -32601, `Method not found: ${String(method)}`));
  } catch (error) {
    const code = typeof error?.rpcCode === "number" ? error.rpcCode : -32603;
    write(rpcError(id, code, error instanceof Error ? error.message : "Internal error"));
  }
}

const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
let queue = Promise.resolve();
input.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  queue = queue.then(() => handleMessage(trimmed)).catch((error) => {
    process.stderr.write(`yushi-mcp error: ${error instanceof Error ? error.message : String(error)}\n`);
  });
});
input.on("close", () => {
  queue.finally(() => process.exit(0));
});
