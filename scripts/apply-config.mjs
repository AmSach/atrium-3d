// Applies portfolio.config.json to the 3D Atrium portfolio bundle, HTML, SVG, and SEO files.
// Usage: node scripts/apply-config.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "portfolio.config.json"), "utf8"));

const SLOT_SHAPE = {
  btq: "btq",
  "shield-tower": "shieldTower",
  bynar: "bynar",
  map: "map",
};

function findAsset(prefix) {
  const dir = path.join(ROOT, "assets");
  const hit = fs.readdirSync(dir).find((f) => f.startsWith(prefix) && f.endsWith(".js"));
  if (!hit) throw new Error(`Could not find assets/${prefix}*.js`);
  return path.join(dir, hit);
}

function replaceBalanced(str, prefix, replacement) {
  const start = str.indexOf(prefix);
  if (start === -1) throw new Error(`Prefix not found: ${prefix}`);
  const openPos = start + prefix.length - 1;
  const openCh = str[openPos];
  const closeCh = openCh === "{" ? "}" : openCh === "[" ? "]" : null;
  if (!closeCh) throw new Error(`Expected { or [ at end of ${prefix}, got ${openCh}`);
  let depth = 0;
  let quote = null;
  let esc = false;
  for (let i = openPos; i < str.length; i++) {
    const ch = str[i];
    if (esc) { esc = false; continue; }
    if (quote) {
      if (ch === "\\") esc = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) {
        return str.slice(0, openPos) + replacement + str.slice(i + 1);
      }
    }
  }
  throw new Error(`Unbalanced ${prefix}`);
}

// 1. Update assets/index-*.js
const indexJsPath = findAsset("index-");
let indexJs = fs.readFileSync(indexJsPath, "utf8");

const listing = cfg.projects.map((p) => ({
  id: p.slot,
  title: p.title,
  kind: p.kind,
  shape: p.shape || SLOT_SHAPE[p.slot] || "btq",
}));

const details = {};
for (const p of cfg.projects) {
  details[p.slot] = {
    headline: p.headline,
    line: p.desc,
    tags: p.tags || [],
    captions: p.captions || ["Overview", "Architecture", "Benchmarks", "Source"],
    role: p.role || "Creator",
    year: p.kind,
    client: p.kind,
    what: "Project",
    live: p.url,
  };
}

indexJs = indexJs.replace(/(?<=,)Io=(?:`[^`]*`|"[^"]*")/, () => `Io=${JSON.stringify(cfg.identity.name)}`);
indexJs = replaceBalanced(indexJs, "Lo=[", JSON.stringify(listing));
indexJs = replaceBalanced(indexJs, "mf={", JSON.stringify(details));

// Streamlined high-FPS GPU tier presets & crisp fast entry timing
const xiPerf = {
  dpr: 0.8, shaftSteps: 2, reflection: false, reflectionResolution: 0.2, reflectionRate: 6,
  reflectionHold: true, antialias: "none", shafts: true, shaftScale: 0.5, moteScale: 0.4,
  mistScale: 0.3, pillarLamps: 2, bloom: false, bloomScale: 0.3, exposureGain: 1.15,
  latticeCell: 9, anisotropy: 1, vegetationWind: false, treeOnly: true,
  dropItems: ["fogGlow", "mist", "dust", "lattice", "gridCeiling", "vegetation", "atriumPoints"],
  aboutForeground: false, curtainRain: 2500, curtainForm: 10000, curtainGrain: 1.0,
  fluidIterations: 1, curtainReflected: false, curtainMist: false, fogFineSmoke: false,
  puddleDetail: false, floorRipples: false, trailGrid: 32,
};
const t2Perf = {
  dpr: 0.85, shaftSteps: 2, reflection: true, reflectionResolution: 0.2, reflectionRate: 8,
  reflectionHold: true, antialias: "none", shafts: true, shaftScale: 0.55, moteScale: 0.45,
  mistScale: 0.35, pillarLamps: 2, bloom: false, bloomScale: 0.3, exposureGain: 1.15,
  latticeCell: 9, anisotropy: 2, vegetationWind: false, treeOnly: true,
  dropItems: ["gridCeiling", "fogGlow", "mist", "vegetation"],
  aboutForeground: false, curtainRain: 4000, curtainForm: 14000, curtainGrain: 1.0,
  fluidIterations: 1, curtainReflected: false, curtainMist: false, fogFineSmoke: false,
  puddleDetail: true, floorRipples: false, trailGrid: 32,
};
const t3Perf = {
  dpr: 1, shaftSteps: 2, reflection: true, reflectionResolution: 0.25, reflectionRate: 12,
  reflectionHold: true, antialias: "none", shafts: true, shaftScale: 0.65, moteScale: 0.5,
  mistScale: 0.45, pillarLamps: 2, bloom: false, bloomScale: 0.3, exposureGain: 1.15,
  latticeCell: 9, anisotropy: 2, vegetationWind: false, treeOnly: true,
  dropItems: ["gridCeiling", "fogGlow", "mist"],
  aboutForeground: false, curtainRain: 6000, curtainForm: 24000, curtainGrain: 1.0,
  fluidIterations: 2, curtainReflected: false, curtainMist: true, fogFineSmoke: false,
  puddleDetail: true, floorRipples: false, trailGrid: 48,
};
indexJs = replaceBalanced(indexJs, "var Xi={", JSON.stringify(xiPerf));
indexJs = replaceBalanced(indexJs, ",Zi={", JSON.stringify({ 3: t3Perf, 2: t2Perf, 1: xiPerf, 0: xiPerf }));
indexJs = replaceBalanced(indexJs, "var Op={", JSON.stringify({ hold: 200, stall: 30, letGo: 260, letGoMin: 100 }));
indexJs = indexJs
  .replace(/,Hp=\d+/, ",Hp=200")
  .replace(/timeZone:(?:`[^`]*`|"[^"]*")/g, `timeZone:${JSON.stringify(cfg.identity.timezone)}`)
  .replace(/children:(?:`India`|"India"|`San Francisco, US`|"San Francisco, US")/g, `children:${JSON.stringify(cfg.identity.location)}`)
  .replace(/(e\.kind===(?:`home`|"home")\?`\$\{Io\} - )[^`]*(`)/g, `$1${cfg.identity.roleTitle}$2`)
  .replace(/Software Engineer/g, cfg.identity.roleTitle)
  .replace(/function Pi\(e=\{debug:!0\},t\)\{var n;if\(!Ci\(\)\)return;/g, `function Pi(e={debug:!0},t){return;var n;if(!Ci())return;`)
  .replace(/className:`col-span-3 grid content-start gap-3 max-md:hidden`,children:\[\(0,P\.jsx\)\(`span`,\{className:`text-ink-4`,children:`\[ Index \]`\}\),\(0,P\.jsx\)\(`ol`,\{className:`grid gap-0\.5`,/g, `className:\`col-span-4 grid content-start gap-3 max-md:hidden\`,children:[(0,P.jsx)(\`span\`,{className:\`text-ink-4\`,children:\`[ Index ]\`}),(0,P.jsx)(\`ol\`,{className:\`grid gap-0.5\`,style:{gridTemplateColumns:\`max-content max-content\`,columnGap:\`1.75rem\`},`)
  .replace(/\}\),(?!\!\(c&&)\(0,P\.jsxs\)\(`div`,\{className:`col-span-[34] grid content-start gap-3 max-md:hidden`/g, `}),!(c&&l!==\`about\`)&&(0,P.jsxs)(\`div\`,{className:\`col-span-4 grid content-start gap-3 max-md:hidden\``)
  .replace(/\}\),(?!\!\(c&&)\(0,P\.jsx\)\(`span`,\{className:`col-span-3 col-start-9 /g, `}),!(c&&l!==\`about\`)&&(0,P.jsx)(\`span\`,{className:\`col-span-3 col-start-9 `);

fs.writeFileSync(indexJsPath, indexJs);
console.log("updated", path.basename(indexJsPath));

// 1b. Update Scene-*.js efficiency (reflector MSAA 4->0, faster enter speed, snappy About camera, tight warmup watchdog)
const sceneJsPath = findAsset("Scene-");
let sceneJs = fs.readFileSync(sceneJsPath, "utf8");
sceneJs = sceneJs
  .replace(/samples:4/g, "samples:0")
  .replace(/Lee=oe\(\{id:`enter`,name:`Reveal Play`,values:\{speed:[\d.]+,delay:0\}/, "Lee=oe({id:`enter`,name:`Reveal Play`,values:{speed:2.8,delay:0}")
  .replace(/treeLength:[\d.]+/g, "treeLength:1.1")
  .replace(/var g2=6e4/, "var g2=12e3");
fs.writeFileSync(sceneJsPath, sceneJs);
console.log("updated", path.basename(sceneJsPath));

// 1c. Update Project.shell-*.js gallery map H + crisp responsive scrolling without backdrop blur lag
const psPath = findAsset("Project.shell-");
let ps = fs.readFileSync(psPath, "utf8");
const mediaMap = {};
for (const p of cfg.projects) {
  const n = Math.max(4, (p.captions || []).length);
  for (let i = 0; i < n; i++) {
    const isAlt = i % 2 === 1;
    mediaMap[`${p.slot}/s${i + 1}`] = { kind: "image", width: 1600, height: isAlt ? 1000 : 900 };
  }
}
ps = replaceBalanced(ps, "var H={", JSON.stringify(mediaMap));
ps = ps
  .replace(/var I=\{page:\d+,rise:\d+\},L=\{line:\d+,fact:\d+\}/, "var I={page:140,rise:320},L={line:8,fact:12}")
  .replace(/var le=\.14/, "var le=.04")
  .replace(/Ne=\{blur:[\d.]+,dim:[\d.]+,scrollLerp:[\d.]+\}/, "Ne={blur:0,dim:.82,scrollLerp:.28}")
  .replace(/duration-\[1600ms\]/g, "duration-[350ms]")
  .replace(/`Got a project like this in mind\?`/g, "`Want to build something impossible?`")
  .replace(/`Start a project →`/g, "`Get in touch →`")
  .replace(/sticky top-\[(?:24|12)vh\] col-span-3 col-start-2 grid content-start justify-items-start gap-(?:10|5) self-start/g, "sticky top-[12vh] col-span-3 col-start-2 grid content-start justify-items-start gap-5 self-start")
  .replace(/justify-items-start gap-(?:5|3)`,children:\[\(0,D\.jsx\)\(Y,\{className:`mb-(?:3|1)`\}/g, "justify-items-start gap-3`,children:[(0,D.jsx)(Y,{className:`mb-1`}")
  .replace(/bottom-5 left-8 grid grid-cols-12/g, "bottom-14 left-8 grid grid-cols-12");
fs.writeFileSync(psPath, ps);
console.log("updated", path.basename(psPath));

// 1d. Update Project-*.js fallback media aspect sequence
const projPath = findAsset("Project-");
let proj = fs.readFileSync(projPath, "utf8");
proj = proj.replace(/var A=\[\{ratio:`16:9`,still:!1\},.*?\]\];/, "var A=[{ratio:`16:9`,still:!0},{ratio:`16:10`,still:!0}];")
           .replace(/var A=\[\{ratio:`16:9`,still:!1\}.*?\];/, "var A=[{ratio:`16:9`,still:!0},{ratio:`16:10`,still:!0}];")
           .replace(/pt-\[24vh\] pb-\[24vh\]/g, "pt-[12vh] pb-[16vh]");
fs.writeFileSync(projPath, proj);
console.log("updated", path.basename(projPath));

// 2. Update assets/About-*.js
const aboutJsPath = findAsset("About-");
let aboutJs = fs.readFileSync(aboutJsPath, "utf8");

const aboutObj = {
  headline: cfg.about.headline,
  intro: cfg.about.intro,
  bio: cfg.about.bio,
  availability: cfg.about.availability,
  email: cfg.about.contactValue,
  links: cfg.about.links,
  scope: cfg.about.scope,
  budget: [],
  blocks: cfg.about.blocks,
};

aboutJs = replaceBalanced(aboutJs, "var h={", JSON.stringify(aboutObj));
const label = cfg.about.contactLabel || "Email";
aboutJs = aboutJs
  .replace(/w,\{label:"Email"/, `w,{label:${JSON.stringify(label)}`)
  .replace(/w,\{label:`X`/, `w,{label:"GitHub"`)
  .replace(/`Send a DM ↗`/, `\`View Profile ↗\``)
  .replace(/className:`grid w-full grid-cols-2 gap-x-12 max-md:grid-cols-\[auto_auto\] max-md:justify-start max-md:gap-x-7`/g, `className:\`grid w-full gap-x-12 max-md:justify-start max-md:gap-x-7\`,style:{gridTemplateColumns:\`minmax(0,1.75fr) minmax(0,1fr)\`}`)
  .replace(/\{className:C,children:h\.email\}/g, `{className:C,style:{fontSize:\`clamp(14px,1.2vw,18px)\`},children:h.email}`)
  .replace(/\{className:C,children:S\}/g, `{className:C,style:{fontSize:\`clamp(14px,1.2vw,18px)\`},children:S}`);

fs.writeFileSync(aboutJsPath, aboutJs);
console.log("updated", path.basename(aboutJsPath));

// 3. Update index.html
let html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
html = html.replace(/<title>[^<]*<\/title>/, `<title>${cfg.identity.name} - ${cfg.identity.roleTitle}</title>`);
html = html.replace(/<meta name="robots" content="noindex,nofollow">\s*/g, "");
html = html.replace(/<div style="position:fixed;left:50%;bottom:4px;.*?PRIVATE STUDY COPY.*?<\/div>\s*/gs, "");
fs.writeFileSync(path.join(ROOT, "index.html"), html);
console.log("updated index.html");

// 4. Update favicon.svg & projects/Bynar logo.svg
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -4 88 88"><title>${cfg.identity.domain}</title><style>path{fill:#0c0b0d}@media (prefers-color-scheme:dark){path{fill:#d8d1cc}}</style><path d="M8 16L36 40L8 64L18 74L54 40L18 6Z"/><path d="M52 62H84V74H52Z"/></svg>\n`;
const bynarLogoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 80" width="88" height="80"><path fill="#fff" d="M8 16L36 40L8 64L18 74L54 40L18 6Z"/><path fill="#fff" d="M52 62H84V74H52Z"/></svg>\n`;
fs.writeFileSync(path.join(ROOT, "favicon.svg"), logoSvg);
fs.writeFileSync(path.join(ROOT, "projects/Bynar logo.svg"), bynarLogoSvg);
console.log("updated favicon.svg & projects/Bynar logo.svg");

// 5. Update sitemap.xml & robots.txt
const origin = `https://${cfg.identity.domain}`;
const workUrls = cfg.projects.map((p) => `  <url><loc>${origin}/work/${p.slot}</loc></url>`).join("\n");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${origin}/</loc></url>
  <url><loc>${origin}/about</loc></url>
${workUrls}
</urlset>
`;
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);
fs.writeFileSync(path.join(ROOT, "robots.txt"), robots);
console.log("updated sitemap.xml & robots.txt");
