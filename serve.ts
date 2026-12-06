// serve.ts — tiny static server for local playtesting only (game/ on :8080).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_DIR = path.resolve(__dirname, "game");
const PORT = 8080;
const HOST = "127.0.0.1";

const MIME_MAP: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json",
};

const server = http.createServer((req, res) => {
  const method = req.method ?? "GET";
  const rawUrl = req.url ?? "/";
  const parsedUrl = new URL(rawUrl, `http://${req.headers.host}`);
  let pathname = decodeURIComponent(parsedUrl.pathname);

  // Normalize and prevent path traversal
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  if (safePath.includes("..")) {
    res.statusCode = 403;
    res.end("Forbidden");
    console.log(`${method} ${pathname} -> 403`);
    return;
  }

  if (safePath === "/") {
    pathname = "/index.html";
  }

  const filePath = path.join(BASE_DIR, safePath);
  const resolvedPath = path.resolve(filePath);

  if (!resolvedPath.startsWith(BASE_DIR)) {
    res.statusCode = 403;
    res.end("Forbidden");
    console.log(`${method} ${pathname} -> 403`);
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.statusCode = 404;
      res.end("Not Found");
      console.log(`${method} ${pathname} -> 404`);
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const mime = MIME_MAP[ext] || "application/octet-stream";
    res.statusCode = 200;
    res.setHeader("Content-Type", mime);
    const stream = fs.createReadStream(resolvedPath);
    stream.pipe(res);
    stream.on("close", () => {
      console.log(`${method} ${pathname} -> 200`);
    });
    stream.on("error", () => {
      res.statusCode = 500;
      res.end("Server Error");
      console.log(`${method} ${pathname} -> 500`);
    });
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Serving game/ at http://localhost:${PORT}`);
});
