const http = require("http");
const fs = require("fs");
const path = require("path");

const types = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "text/javascript",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp"
};

http.createServer((req, res) => {
    const requestedFile = req.url === "/" ? "/index.html" : req.url.split("?")[0];
    const filePath = path.join(__dirname, requestedFile.replace(/^[/\\]+/, ""));
    const contentType = types[path.extname(filePath)] || "application/octet-stream";

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(error.code === "ENOENT" ? 404 : 500);
            res.end(error.code === "ENOENT" ? "404 Not Found" : "Server error");
            return;
        }

        res.writeHead(200, { "Content-Type": contentType });
        res.end(content);
    });
}).listen(3000, () => console.log("Open http://localhost:3000"));
