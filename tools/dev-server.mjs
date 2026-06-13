import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.cwd();
const entry = resolve(process.argv[2] ?? ".");
const port = Number(process.env.PORT ?? 5173);

const mimeTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".svg", "image/svg+xml; charset=utf-8"],
  [".wav", "audio/wav"],
  [".mp3", "audio/mpeg"],
  [".ogg", "audio/ogg"]
]);

function safeResolve(pathname) {
  const decoded = decodeURIComponent(pathname);
  const relative = decoded === "/" ? normalize(join(entry, "index.html")) : normalize(join(root, decoded));
  const resolved = resolve(relative);
  if (!resolved.startsWith(root) && !resolved.startsWith(entry)) {
    return null;
  }
  return resolved;
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  const filePath = safeResolve(url.pathname);
  if (!filePath || !existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  response.writeHead(200, {
    "content-type": mimeTypes.get(extname(filePath)) ?? "application/octet-stream",
    "cache-control": "no-store"
  });
  createReadStream(filePath).pipe(response);
});

server.listen(port, () => {
  const script = fileURLToPath(import.meta.url);
  console.log(`Giantus dev server`);
  console.log(`Serving ${root}`);
  console.log(`Entry ${entry}`);
  console.log(`URL http://localhost:${port}`);
  console.log(`Server ${script}`);
});
