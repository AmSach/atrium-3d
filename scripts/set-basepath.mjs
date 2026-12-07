import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "/atrium-3d";

function findAsset(prefix, ext = ".js") {
  const dir = path.join(ROOT, "assets");
  const hit = fs.readdirSync(dir).find((f) => f.startsWith(prefix) && f.endsWith(ext));
  if (!hit) throw new Error(`Missing assets/${prefix}*${ext}`);
  return path.join(dir, hit);
}

// 1. index.html -> /atrium-3d/* and mirror to 404.html for GitHub Pages SPA deep links
let html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
for (const p of ["/assets/", "/fonts/", "/favicon.svg", "/apple-touch-icon.png"]) {
  html = html.replaceAll(`"${p}`, `"${BASE}${p}`).replaceAll(`${BASE}${BASE}/`, `${BASE}/`);
}
fs.writeFileSync(path.join(ROOT, "index.html"), html);
fs.writeFileSync(path.join(ROOT, "404.html"), html);
fs.writeFileSync(path.join(ROOT, ".nojekyll"), "");

// 2. index-*.css
const cssPath = findAsset("index-", ".css");
let css = fs.readFileSync(cssPath, "utf8");
css = css.replace(/url\(\/fonts\//g, `url(${BASE}/fonts/`).replaceAll(`${BASE}${BASE}/`, `${BASE}/`);
fs.writeFileSync(cssPath, css);

// 3. Project.shell-*.js
const psPath = findAsset("Project.shell-");
let ps = fs.readFileSync(psPath, "utf8");
ps = ps.replace(/`\/media\/\$\{/g, () => `\`${BASE}/media/\${`).replaceAll(`${BASE}${BASE}/`, `${BASE}/`);
fs.writeFileSync(psPath, ps);

// 4. Scene-*.js
const scPath = findAsset("Scene-");
let sc = fs.readFileSync(scPath, "utf8");
for (const p of ["/assets/Atrium.ltc-", "/models/atrium/", "/projects/"]) {
  sc = sc.replaceAll(`\`${p}`, `\`${BASE}${p}`).replaceAll(`"${p}`, `"${BASE}${p}`).replaceAll(`'${p}`, `'${BASE}${p}`);
}
sc = sc.replaceAll(`${BASE}${BASE}/`, `${BASE}/`);
fs.writeFileSync(scPath, sc);

// 5. index-*.js
const idxPath = findAsset("index-");
let idx = fs.readFileSync(idxPath, "utf8");
idx = idx.replace("Ao=function(e){return`/`+e}", () => `Ao=function(e){return"${BASE}/"+e}`);
idx = idx.replace(
  "function tm(e){let t=e.replace(/\\/+$/,``)",
  () => `function tm(e){let t=e.replace(/^\\/atrium-3d(?=\\/|$)/i,"").replace(/\\/+$/,"")`
);
if (!idx.includes(`basepath:\`${BASE}\``) && !idx.includes(`basepath:"${BASE}"`)) {
  idx = idx.replace("lm=mi({", () => `lm=mi({basepath:${JSON.stringify(BASE)},`);
}
fs.writeFileSync(idxPath, idx);

// 6. robots.txt & sitemap.xml
const origin = `https://amsach.github.io${BASE}`;
fs.writeFileSync(
  path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc></url>\n  <url><loc>${origin}/about</loc></url>\n  <url><loc>${origin}/work/btq</loc></url>\n  <url><loc>${origin}/work/shield-tower</loc></url>\n  <url><loc>${origin}/work/bynar</loc></url>\n  <url><loc>${origin}/work/map</loc></url>\n</urlset>\n`
);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);

console.log("Applied /atrium-3d subpath configuration to HTML, 404.html, CSS, Scene, Project.shell, and Router.");
