const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");

// ── Config ────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY || "";

if (!API_KEY) {
  console.error("❌  ANTHROPIC_API_KEY environment variable is not set.");
  process.exit(1);
}

// ── Helper: read request body ─────────────────────────────
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", chunk => (data += chunk));
    req.on("end", () => {
      try { resolve(JSON.parse(data)); }
      catch (e) { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

// ── Helper: call Anthropic ────────────────────────────────
function callAnthropic(payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const options = {
      hostname: "api.anthropic.com",
      path: "/v1/messages",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
    };

    const req = https.request(options, res => {
      let data = "";
      res.on("data", chunk => (data += chunk));
      res.on("end", () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch (e) { reject(new Error("Bad response from Anthropic")); }
      });
    });

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

// ── HTTP Server ───────────────────────────────────────────
const server = http.createServer(async (req, res) => {

  // CORS headers — allow any origin for demo purposes
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Preflight
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  // ── GET / → serve the frontend HTML ──
  if (req.method === "GET" && req.url === "/") {
    const htmlPath = path.join(__dirname, "index.html");
    if (!fs.existsSync(htmlPath)) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      return res.end("index.html not found. Place it in the same folder as server.js");
    }
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(fs.readFileSync(htmlPath));
  }

  // ── POST /chat → proxy to Anthropic ──
  if (req.method === "POST" && req.url === "/chat") {
    try {
      const { system, messages, max_tokens } = await readBody(req);

      if (!messages || !Array.isArray(messages)) {
        res.writeHead(400, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ error: "messages array required" }));
      }

      const result = await callAnthropic({
        model: "claude-sonnet-4-20250514",
        max_tokens: max_tokens || 800,
        system: system || "",
        messages,
      });

      res.writeHead(result.status, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(result.body));

    } catch (err) {
      console.error("Error:", err.message);
      res.writeHead(500, { "Content-Type": "application/json" });
      return res.end(JSON.stringify({ error: err.message }));
    }
  }

  // ── 404 for everything else ──
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`✅  HireBot server running on http://localhost:${PORT}`);
});
