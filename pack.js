import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync as ls,
} from "node:fs";
import { createHash } from "node:crypto";
const files = [
  "index.html",
  "app.webmanifest",
  "icon192.png",
  "icon512.png",
  ...ls("dist/assets").map((s) => "assets/" + s),
];
const name =
  "exogen-" +
  createHash("sha256")
    .update(files.map((f) => read("dist/" + f)).join(""))
    .digest("hex")
    .slice(0, 16);
write(
  "dist/sw.js",
  `const name='${name}',files=${JSON.stringify(["./", ...files])}
self.oninstall=e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('exogen-')&&k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
`,
);
let html = read("dist/index.html", "utf8")
  .replace(/<link rel="(manifest|icon)"[^>]+>/g, "")
  .replace(
    /<link rel="stylesheet"[^>]+>/,
    () =>
      "<style>" +
      read("dist/" + files.find((f) => f.endsWith(".css")), "utf8") +
      "</style>",
  )
  .replace(
    /<script [^>]+><\/script>/,
    () =>
      '<script type="module">' +
      read("dist/" + files.find((f) => f.endsWith(".js")), "utf8").replaceAll(
        "</script",
        "<\\/script",
      ) +
      "</script>",
  );
write("Exogenesis-V0.4.1.html", html);
