const http = require("http");
const fs = require("fs");
const path = require("path");

const root = process.cwd();
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".txt": "text/plain"
};

http.createServer(function (request, response) {
  const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  let requestedPath = pathname === "/" ? "/index.html" : pathname;
  let filePath = path.resolve(root, "." + requestedPath);

  if (!filePath.startsWith(root) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.resolve(root, "404.html");
  }

  response.statusCode = filePath.endsWith("404.html") ? 404 : 200;
  response.setHeader("Content-Type", types[path.extname(filePath)] || "application/octet-stream");
  response.end(fs.readFileSync(filePath));
}).listen(4173, "127.0.0.1", function () {
  console.log("Serving http://127.0.0.1:4173");
});
