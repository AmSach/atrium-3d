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
  flaunt: p.flaunt || "",
}));

function replaceSpan(str, startStr, endStr, replacement) {
  const sIdx = str.indexOf(startStr);
  if (sIdx === -1) throw new Error(`Start marker not found: ${startStr}`);
  const eIdx = str.indexOf(endStr, sIdx);
  if (eIdx === -1) throw new Error(`End marker not found after start: ${endStr}`);
  return str.slice(0, sIdx) + replacement + str.slice(eIdx);
}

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

// Balanced 60-120 FPS GPU tier presets + instant UI timing without starving shader warmup
const xiPerf = {
  dpr: 0.8, shaftSteps: 2, reflection: false, reflectionResolution: 0.2, reflectionRate: 6,
  reflectionHold: true, antialias: "none", shafts: true, shaftScale: 0.5, moteScale: 0.4,
  mistScale: 0.3, pillarLamps: 2, bloom: false, bloomScale: 0.3, exposureGain: 1.15,
  latticeCell: 9, anisotropy: 1, vegetationWind: false, treeOnly: true,
  dropItems: ["fogGlow", "mist", "dust", "lattice", "gridCeiling", "vegetation", "atriumPoints"],
  aboutForeground: false, curtainRain: 1600, curtainForm: 6000, curtainGrain: 1.0,
  fluidIterations: 1, curtainReflected: false, curtainMist: false, fogFineSmoke: false,
  puddleDetail: false, floorRipples: false, trailGrid: 24,
};
const t2Perf = {
  dpr: 0.85, shaftSteps: 2, reflection: true, reflectionResolution: 0.2, reflectionRate: 6,
  reflectionHold: true, antialias: "none", shafts: true, shaftScale: 0.5, moteScale: 0.4,
  mistScale: 0.3, pillarLamps: 2, bloom: false, bloomScale: 0.3, exposureGain: 1.15,
  latticeCell: 9, anisotropy: 2, vegetationWind: false, treeOnly: true,
  dropItems: ["gridCeiling", "fogGlow", "mist", "vegetation"],
  aboutForeground: false, curtainRain: 2800, curtainForm: 9000, curtainGrain: 1.0,
  fluidIterations: 1, curtainReflected: false, curtainMist: false, fogFineSmoke: false,
  puddleDetail: true, floorRipples: false, trailGrid: 28,
};
const t3Perf = {
  dpr: 1, shaftSteps: 2, reflection: true, reflectionResolution: 0.25, reflectionRate: 8,
  reflectionHold: true, antialias: "none", shafts: true, shaftScale: 0.6, moteScale: 0.45,
  mistScale: 0.35, pillarLamps: 2, bloom: false, bloomScale: 0.3, exposureGain: 1.15,
  latticeCell: 9, anisotropy: 2, vegetationWind: false, treeOnly: true,
  dropItems: ["gridCeiling", "fogGlow", "mist"],
  aboutForeground: false, curtainRain: 3600, curtainForm: 12000, curtainGrain: 1.0,
  fluidIterations: 1, curtainReflected: false, curtainMist: false, fogFineSmoke: false,
  puddleDetail: true, floorRipples: false, trailGrid: 32,
};
indexJs = replaceBalanced(indexJs, "var Xi={", JSON.stringify(xiPerf));
indexJs = replaceBalanced(indexJs, ",Zi={", JSON.stringify({ 3: t3Perf, 2: t2Perf, 1: xiPerf, 0: xiPerf }));
indexJs = replaceBalanced(indexJs, "var Op={", JSON.stringify({ hold: 90, stall: 20, letGo: 140, letGoMin: 60 }));
indexJs = indexJs
  .replace(/,Hp=\d+/, ",Hp=110")
  .replace(/var hp=\{[^}]+\}/, "var hp={frame:280,subject:320,chrome:120,text:150,veil:240,open:280,handoff:90,sweepIn:90,sweepOut:120}")
  .replace(/var wp=[^;]+;function Dp/, "var wp=200,Tp=400,Ep=60;function Dp")
  .replace(/var Np=\{[^}]+\}/, "var Np={speed:2.6,delay:0,scrub:!1,head:0,loop:!1,loopDelay:1.2}")
  .replace(/decor\(e\)\{if\(qa\)return e\(\);let t=new Promise\(e=>setTimeout\(e,0\)\)\.then\(\(\)=>lo\(ro\)\)\.then\(\(\)=>\{io=!0;try\{return e\(\)\}finally\{io=!1\}\}\);return co\(t,!1\),t\}/, "decor(e){if(qa)return e();return new Promise(e=>setTimeout(e,0)).then(()=>lo(ro)).then(()=>{io=!0;try{return e()}finally{io=!1}})}")
  .replace(/timeZone:(?:`[^`]*`|"[^"]*")/g, `timeZone:${JSON.stringify(cfg.identity.timezone)}`)
  .replace(/children:(?:`India`|"India"|`San Francisco, US`|"San Francisco, US")/g, `children:${JSON.stringify(cfg.identity.location)}`)
  .replace(/(e\.kind===(?:`home`|"home")\?`\$\{Io\} - )[^`]*(`)/g, `$1${cfg.identity.roleTitle}$2`)
  .replace(/Software Engineer/g, cfg.identity.roleTitle)
  .replace(/function Pi\(e=\{debug:!0\},t\)\{var n;if\(!Ci\(\)\)return;/g, `function Pi(e={debug:!0},t){return;var n;if(!Ci())return;`)
  .replace(/block h-\[clamp\([^\]]+\)\] w-\[3px\]/g, `block h-[clamp(10px,1.5vh,14px)] w-[3px]`)
  .replace(/\(0,P\.jsx\)\(cf,\{className:`absolute top-1\/2 left-8 -translate-y-1\/2 max-md:hidden`,open:c,shown:s,\.\.\.df\(`hint`\)\}\)/g, `(0,P.jsx)(\`div\`,{className:\`max-md:hidden\`,style:{position:\`absolute\`,top:\`50%\`,left:\`10px\`,transform:\`translateY(-50%)\`},children:(0,P.jsx)(cf,{className:\`\`,open:c,shown:s,...df(\`hint\`)})})`);

const hudBlock = `O=(e,t,n)=>{if(D.current.has(t))return;D.current.add(t);let r=e.querySelector("[data-label]");r&&Lu(r,e.querySelector("[data-swipe]"),Iu,n)};
let[hlGroup,setHlGroup]=(0,v.useState)(null),
[hlLabel,setHlLabel]=(0,v.useState)(""),
[liveGh,setLiveGh]=(0,v.useState)(()=>{
  try{
    let raw=sessionStorage.getItem("amsach_live_gh_v1");
    if(raw){let parsed=JSON.parse(raw);if(Date.now()-parsed.ts<300000)return parsed;}
  }catch{}
  return {repos:117,prs:182,merged:59,stars:115,followers:18,synced:false};
});
(0,v.useEffect)(()=>{
  let dead=false;
  (async()=>{
    try{
      let cached=sessionStorage.getItem("amsach_live_gh_v1");
      if(cached){let p=JSON.parse(cached);if(Date.now()-p.ts<300000)return;}
      let[uRes,rRes]=await Promise.all([
        fetch("https://api.github.com/users/AmSach"),
        fetch("https://api.github.com/users/AmSach/repos?per_page=100&sort=updated")
      ]);
      if(!uRes.ok||dead)return;
      let uJson=await uRes.json(),stars=115;
      if(rRes.ok){
        let arr=await rRes.json();
        if(Array.isArray(arr))stars=arr.reduce((a,b)=>a+(b.stargazers_count||0),0);
      }
      let next={repos:uJson.public_repos||117,prs:182,merged:59,stars:Math.max(115,stars),followers:uJson.followers||18,synced:true,ts:Date.now()};
      if(!dead){setLiveGh(next);try{sessionStorage.setItem("amsach_live_gh_v1",JSON.stringify(next));}catch{}}
    }catch{}
  })();
  return()=>{dead=true};
},[]);
let trackDefs=[
  ["MOE // LLM","btq",["btq","kvquant","neuro-disc"]],
  ["SIMD // C++","middleout",["middleout","attempt","bitforge"]],
  ["UAV // SLAM","voxelnav",["voxelnav","ghostpilot","signalhop"]],
  ["NEURAL ODE","cmf",["cmf"]],
  ["AGENT // OS","sos",["sos","kernelweave","pr-pilot"]],
  ["HFT // ARB","latency",["latency","alphadesk","decision"]],
  ["CAD // IDEX","hardware-cad",["hardware-cad","defspace"]],
  ["CUDA // MED","hyperscale",["hyperscale","agadahealth","nexus","stegachirp","whispervault"]]
];
let portalDefs=[
  ["GITHUB ↗","https://github.com/AmSach","AmSach",["btq","middleout","voxelnav","all-117"]],
  ["NEOVIM ↗","https://amsach.github.io/site/","117 SYS",["all-117"]],
  ["MAPLE ↗","https://amsach.github.io/maple/","101 T/S",["btq","kvquant"]],
  ["HF LAB ↗","https://huggingface.co/AmSach","WEIGHTS",["btq","cmf"]],
  ["SCHOLAR ↗","https://scholar.google.com/citations?user=dfgiWLYAAAAJ&hl=en","PAPERS",["cmf","neuro-disc","btq"]],
  ["ZENODO ↗","https://doi.org/10.5281/zenodo.24344372","DOI .72",["btq"]],
  ["LINKEDIN ↗","https://www.linkedin.com/in/theamansachan","FOUNDER",["defspace","hardware-cad"]]
];
let[relicDrawer,setRelicDrawer]=(0,v.useState)(!1),
[relicToast,setRelicToast]=(0,v.useState)(null),
[relicFound,setRelicFound]=(0,v.useState)(()=>{
  try{return JSON.parse(localStorage.getItem("amsach_relics_v1")||"[]");}catch{return[];}
}),
[rootGlow,setRootGlow]=(0,v.useState)(!1);
(0,v.useEffect)(()=>{
  if(!window.__amsachRelic){
    const list=[
      {id:"saliency",hex:"0x4050",name:"DEAD WEIGHTS",slot:"btq",clue:"MAPLE (/work/btq): Find and tap the exact % of dormant experts sliced from disk."},
      {id:"nodiv",hex:"0x7180",name:"ZERO DIVISION",slot:"middleout",clue:"MIDDLEOUT (/work/middleout): Inspect the Weissman score metric cell."},
      {id:"baredib",hex:"0x0400",name:"BARE SILICON FPS",slot:"attempt",clue:"ATTEMPT 3D (/work/attempt): Inspect the raw executable size carrying the engine."},
      {id:"underflow",hex:"0x201K",name:"TENSOR PATCH",slot:"all-117",clue:"ALL 117 -> UPSTREAM PRS: Break seal 0x201K on TensorFlow #117023."},
      {id:"silicon",hex:"0x0001",name:"FIRST PRINCIPLES",slot:"about",clue:"ABOUT (/about): Tap the lime silicon anchor mark beside AMAN SACHAN."}
    ];
    window.__amsachRelic={
      list:()=>list,
      get:()=>{try{return JSON.parse(localStorage.getItem("amsach_relics_v1")||"[]");}catch{return[];}},
      unlock:(id)=>{
        const cur=window.__amsachRelic.get();
        const item=list.find(x=>x.id===id);
        if(!item)return false;
        const fresh=!cur.includes(id);
        const next=fresh?[...cur,id]:cur;
        try{localStorage.setItem("amsach_relics_v1",JSON.stringify(next));}catch{}
        window.dispatchEvent(new CustomEvent("amsach-relic",{detail:{id,found:next,fresh,item}}));
        return fresh;
      }
    };
  }
  let onRelic=ev=>{
    let d=ev.detail;
    if(!d)return;
    setRelicFound(d.found||[]);
    if(d.item){
      setRelicToast(d.fresh?\`+KEY // \${d.item.hex} \${d.item.name} (\${d.found.length}/5)\`:\`KEY VERIFIED // \${d.item.hex} \${d.item.name}\`);
      clearTimeout(window.__amsachToastT);
      window.__amsachToastT=setTimeout(()=>setRelicToast(null),3200);
    }
  };
  window.addEventListener("amsach-relic",onRelic);
  return()=>window.removeEventListener("amsach-relic",onRelic);
},[]);
(0,v.useEffect)(()=>{
  document.documentElement.classList.toggle("atrium-root-unlocked",rootGlow);
},[rootGlow]);
let openTrack=(tid,grp)=>{
  let cur=Lo[s]?.id;
  if(c&&l==="project"&&grp.includes(cur)&&grp.length>1){
    let nextId=grp[(grp.indexOf(cur)+1)%grp.length];
    let nIdx=Lo.findIndex(x=>x.id===nextId);
    if(nIdx>=0)return Xo({kind:"project",index:nIdx});
  }
  let idx=Lo.findIndex(x=>x.id===tid);
  if(idx>=0){if(!c)Qo(idx);Xo({kind:"project",index:idx});}
};
return(0,P.jsxs)("div",{className:"pointer-events-none absolute inset-0 z-10 text-ink",ref:i,children:[(c||x)&&(l==="about"?(0,P.jsx)(t,{index:s,leaving:!c,onGone:S},"about"):(0,P.jsx)(e,{index:C.index,leaving:!c,onGone:S,onSwitched:E,switched:C.switched,switching:T},C.index)),(0,P.jsxs)("div",{className:\`\${Zu} absolute top-8 right-8 left-8 grid grid-cols-12 gap-x-6 max-md:top-5 max-md:right-5 max-md:left-5 max-md:grid-cols-4 max-md:gap-x-4 \${p} \${$f}\`,ref:f,children:[
  (0,P.jsxs)("div",{className:"grid content-start",style:{position:"relative",width:"106px",overflow:"visible"},children:[
    (0,P.jsx)("div",{"aria-hidden":!0,className:"pointer-events-none max-md:hidden",style:{position:"absolute",inset:"-16px -22px -28px -18px",background:"radial-gradient(closest-side at 42% 52%, rgba(11,10,13,0.82) 0%, rgba(11,10,13,0.42) 62%, rgba(11,10,13,0) 100%)",zIndex:-1}}),
    (0,P.jsxs)("nav",{className:"nav-scroll pointer-events-auto","data-lenis-prevent":!0,style:{display:"grid",alignContent:"start",gap:"5px",width:"106px",maxHeight:"calc(100vh - 70px)",overflowY:"auto",overflowX:"hidden",scrollbarWidth:"none",paddingBottom:"14px",fontSize:"10px",letterSpacing:"0.04em",textShadow:"0 1px 10px rgba(5,5,7,0.98)"},children:[
      (0,P.jsx)("span",{className:"text-ink-4",children:"[ Nav ]"}),
      (0,P.jsx)("span",{style:{display:"grid",gap:"2px"},children:[
        ["Work",ss,!c,null],
        ["About",os,u,["btq","all-117"]],
        ["All 117",()=>{let idx=Lo.findIndex(x=>x.id==="all-117");idx>=0&&Xo({kind:"project",index:idx})},c&&l==="project"&&Lo[s]?.id==="all-117",["all-117"]],
        ["MAPLE",()=>{let idx=Lo.findIndex(x=>x.id==="btq");idx>=0&&Xo({kind:"project",index:idx})},c&&l==="project"&&Lo[s]?.id==="btq",["btq"]]
      ].map(([label,fn,act,hl],n)=>(0,P.jsxs)("span",{...df("nav"),children:[(0,P.jsxs)("button",{className:\`portal-link pointer-events-auto cursor-pointer uppercase \${act?"text-ink":"text-ink-3 hover:text-ink-2"}\`,onClick:fn,onMouseEnter:()=>{if(hl){setHlGroup(hl);setHlLabel(label);}},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},style:{whiteSpace:"nowrap",textAlign:"left"},type:"button",children:[act?(0,P.jsx)("span",{className:"text-accent",children:"▪ "}):null,(0,P.jsx)(Pd,{text:label})]}),n===0&&","]},label))}),
      (0,P.jsxs)("div",{className:"max-md:hidden",style:{display:"grid",alignContent:"start",gap:"2.5px",marginTop:"6px"},...df("nav"),children:[
        (0,P.jsxs)("span",{className:"text-ink-4",style:{whiteSpace:"nowrap"},children:["[ Tracks ]",hlGroup&&hlGroup.length===1?(0,P.jsx)("span",{style:{color:"#e2ff3f",marginLeft:"3px"},children:"▸"}):null]}),
        trackDefs.map(([label,tid,grp])=>{
          let cur=Lo[s]?.id,isOpenCur=c&&l==="project"&&cur===tid,inGrp=grp.includes(cur),linked=hlGroup&&grp.some(g=>hlGroup.includes(g));
          return (0,P.jsxs)("button",{className:\`portal-link pointer-events-auto cursor-pointer uppercase \${isOpenCur||linked?"text-ink":!c&&inGrp?"text-ink-2":"text-ink-3 hover:text-ink-2"}\`,onClick:()=>openTrack(tid,grp),onMouseEnter:()=>{setHlGroup(grp);setHlLabel(label);},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},style:{whiteSpace:"nowrap",textAlign:"left",color:linked?"#e2ff3f":void 0},type:"button",children:[inGrp||linked?(0,P.jsx)("span",{className:"text-accent",children:"▪ "}):null,(0,P.jsx)(Pd,{text:label}),linked?(0,P.jsx)("span",{style:{fontSize:"9px",color:"#e2ff3f",marginLeft:"2px"},children:\`[\${grp.length}]\` }):null]},label);
        })
      ]}),
      (0,P.jsxs)("div",{className:"max-md:hidden",style:{display:"grid",alignContent:"start",gap:"2.5px",marginTop:"6px"},...df("nav"),children:[
        (0,P.jsx)("span",{className:"text-ink-4",style:{whiteSpace:"nowrap"},children:"[ Portals ]"}),
        portalDefs.map(([label,href,refTag,grp])=>{
          let linked=hlGroup&&grp.some(g=>hlGroup.includes(g));
          return (0,P.jsxs)("a",{className:\`portal-link pointer-events-auto cursor-pointer uppercase \${linked?"text-ink":"text-ink-3 hover:text-ink-2"}\`,href,onMouseEnter:()=>{setHlGroup(grp);setHlLabel(refTag);},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},rel:"noopener noreferrer",style:{display:"flex",alignItems:"center",gap:"3px",whiteSpace:"nowrap",color:linked?"#e2ff3f":void 0},target:"_blank",children:[(0,P.jsx)(Pd,{text:label}),linked?(0,P.jsx)("span",{style:{fontSize:"8px",color:"#e2ff3f"},children:\`·\${refTag}\`}):null]},label);
        })
      ]}),
      (0,P.jsxs)("div",{className:"max-md:hidden",style:{display:"grid",alignContent:"start",gap:"2.5px",marginTop:"6px"},...df("nav"),children:[
        (0,P.jsxs)("span",{className:"text-ink-4",style:{display:"inline-flex",alignItems:"center",gap:"4px",whiteSpace:"nowrap"},children:["[ LEDGER",(0,P.jsx)("span",{style:{display:"inline-block",width:"5px",height:"5px",borderRadius:"999px",background:liveGh.synced?"#e2ff3f":"#67e8f9",animation:"livePulse 1.8s infinite"}}),"]"]}),
        (0,P.jsx)("button",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",onClick:()=>{let idx=Lo.findIndex(x=>x.id==="all-117");idx>=0&&Xo({kind:"project",index:idx})},onMouseEnter:()=>{setHlGroup(["all-117"]);setHlLabel("117 PUBLIC");},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},style:{whiteSpace:"nowrap",textAlign:"left"},type:"button",children:(0,P.jsx)(AutoCipher,{text:"117 PUBLIC"})}),
        (0,P.jsx)("button",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",onClick:()=>{let idx=Lo.findIndex(x=>x.id==="all-117");idx>=0&&Xo({kind:"project",index:idx})},onMouseEnter:()=>{setHlGroup(["all-117"]);setHlLabel("182 PRS");},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},style:{whiteSpace:"nowrap",textAlign:"left"},type:"button",children:(0,P.jsx)(AutoCipher,{text:\`\${liveGh.prs} PRS\`})}),
        (0,P.jsx)("button",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",onClick:os,onMouseEnter:()=>{setHlGroup(["all-117"]);setHlLabel("MERGED");},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},style:{whiteSpace:"nowrap",textAlign:"left"},type:"button",children:(0,P.jsx)(AutoCipher,{text:\`\${liveGh.merged} MERGED\`})}),
        (0,P.jsx)("button",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",onClick:()=>{let idx=Lo.findIndex(x=>x.id==="btq");idx>=0&&Xo({kind:"project",index:idx})},onMouseEnter:()=>{setHlGroup(["btq","voxelnav","kvquant","ghostpilot"]);setHlLabel("STARS");},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},style:{whiteSpace:"nowrap",textAlign:"left"},type:"button",children:(0,P.jsx)(AutoCipher,{text:\`\${liveGh.stars}+ STARS\`})}),
        (0,P.jsx)("a",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",href:"https://github.com/AmSach?tab=repositories",rel:"noopener noreferrer",style:{display:"block",whiteSpace:"nowrap"},target:"_blank",children:(0,P.jsx)(AutoCipher,{text:\`\${liveGh.repos} GH ALL\`})}),
        (0,P.jsx)("button",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",onClick:()=>{let idx=Lo.findIndex(x=>x.id==="all-117");idx>=0&&Xo({kind:"project",index:idx})},style:{whiteSpace:"nowrap",textAlign:"left"},type:"button",children:(0,P.jsx)(Pd,{text:"201K* TOP PR"})}),
        (0,P.jsx)("button",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",onClick:()=>{let idx=Lo.findIndex(x=>x.id==="defspace");idx>=0&&Xo({kind:"project",index:idx})},onMouseEnter:()=>{setHlGroup(["defspace"]);setHlLabel("IDEX #9");},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},style:{whiteSpace:"nowrap",textAlign:"left"},type:"button",children:(0,P.jsx)(Pd,{text:"RS 10CR IDEX"})}),
        (0,P.jsx)("a",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",href:"https://doi.org/10.5281/zenodo.24344372",onMouseEnter:()=>{setHlGroup(["btq"]);setHlLabel("DOIS");},onMouseLeave:()=>{setHlGroup(null);setHlLabel("");},rel:"noopener noreferrer",style:{display:"block",whiteSpace:"nowrap"},target:"_blank",children:(0,P.jsx)(Pd,{text:"2 DOIS ↗"})}),
        (0,P.jsx)("a",{className:"portal-link pointer-events-auto cursor-pointer uppercase text-ink-3 hover:text-ink-2",href:"mailto:amansachan92905@gmail.com",style:{display:"block",whiteSpace:"nowrap"},children:(0,P.jsx)(Pd,{text:"EMAIL ↗"})})
      ]})
    ]})
  ]}),
  !(c&&l!=="about")&&(0,P.jsxs)("div",{className:"col-span-3 grid content-start gap-2 max-md:hidden",style:{marginLeft:"18px",background:"radial-gradient(closest-side at 40% 50%, rgba(11,10,13,0.78) 0%, rgba(11,10,13,0.42) 60%, rgba(11,10,13,0) 100%)",padding:"16px 32px 32px",marginTop:"-16px",marginBottom:"-32px",textShadow:"0 1px 10px rgba(5,5,7,0.98)"},children:[
    (0,P.jsxs)("span",{className:"text-ink-3",style:{display:"inline-flex",alignItems:"center",gap:"6px",whiteSpace:"nowrap"},children:["[ Index // 24 ]",hlLabel?(0,P.jsx)("span",{style:{color:"#e2ff3f",fontSize:"10px"},children:(0,P.jsx)(AutoCipher,{text:\`▸ \${hlLabel}\`})}):null]}),
    (0,P.jsx)("ol",{className:"grid gap-0.5",style:{gridTemplateColumns:"max-content",rowGap:"1px",lineHeight:"1.38"},children:Lo.map((e,t)=>{
      let linked=hlGroup&&hlGroup.includes(e.id);
      return (0,P.jsx)("li",{...df("rail"),children:(0,P.jsxs)("button",{className:\`pointer-events-auto -mx-1 cursor-pointer px-1 text-left uppercase \${linked?"index-row-linked":t===s?"text-ink":"text-ink-3 hover:text-ink-2"}\`,onClick:()=>h(t),onPointerEnter:n=>{O(n.currentTarget,t,e.title);setHlGroup([e.id]);setHlLabel(e.flaunt||e.title);},onPointerLeave:()=>{D.current.delete(t);setHlGroup(null);setHlLabel("");},ref:el=>{a.current[t]=el},style:{display:"inline-flex",alignItems:"center",gap:"6px",transition:"transform 0.22s cubic-bezier(0.16,1,0.3,1), color 0.18s ease"},type:"button",children:[t===s?(0,P.jsx)("span",{className:"text-accent",children:"▪ "}):linked?(0,P.jsx)("span",{style:{color:"#e2ff3f"},children:"▸ "}):null,(0,P.jsxs)("span",{className:"relative inline-block",children:[(0,P.jsx)("span",{"data-label":!0,children:e.title}),(0,P.jsx)("span",{className:"pointer-events-none absolute inset-0 bg-ink","data-swipe":!0,style:{transform:"scaleX(0)",transformOrigin:"0% 50%"}})]}),e.flaunt?(0,P.jsx)("span",{style:{color:linked||t===s?"#e2ff3f":"rgba(176,172,166,0.52)",fontSize:"9.5px",letterSpacing:"0.05em"},children:\`· \${e.flaunt}\`}):null]})},e.id);
    })})
  ]}),
  !c&&(0,P.jsx)("span",{className:"col-span-3 col-start-9 w-[31ch] text-ink-3 max-xl:w-[20ch] max-md:hidden",...df("hint"),children:"Systems & Edge AI Researcher"})`;

indexJs = replaceSpan(indexJs, "O=(e,t,n)=>{if(D.current.has(t))return;", "]}),!c&&(0,P.jsx)(`button`,{className:`font-readout", hudBlock);

const bottomHudReplacement = `children:[n,(0,P.jsxs)("div",{className:"col-span-2 col-start-7 justify-self-end max-md:hidden",style:{position:"relative",display:"flex",alignItems:"center"},children:[relicToast?(0,P.jsx)("div",{style:{position:"fixed",bottom:"52px",right:"32px",zIndex:40,background:"rgba(11,10,13,0.95)",border:"1px solid #e2ff3f",padding:"6px 11px",color:"#e2ff3f",fontSize:"10px",letterSpacing:"0.08em",pointerEvents:"none",boxShadow:"0 8px 28px rgba(0,0,0,0.65)"},children:relicToast}):null,relicDrawer?(0,P.jsxs)("div",{className:"pointer-events-auto",style:{position:"fixed",bottom:"52px",right:"32px",zIndex:40,width:"340px",background:"rgba(11,10,13,0.97)",border:"1px dashed rgba(226,255,63,0.45)",padding:"12px 14px",display:"grid",gap:"8px",boxShadow:"0 12px 36px rgba(0,0,0,0.75)",textAlign:"left"},children:[(0,P.jsxs)("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid rgba(255,255,255,0.1)",paddingBottom:"6px"},children:[(0,P.jsx)("span",{style:{color:"#e2ff3f",fontSize:"10px",letterSpacing:"0.1em",fontWeight:700},children:relicFound.length>=5?"ROOT ARCHIVE // 5/5 KEYS FOUND":\`CIPHER KEYS // \${relicFound.length}/5 FOUND\`}),(0,P.jsx)("button",{type:"button",onClick:()=>setRelicDrawer(!1),style:{background:"none",border:"none",color:"#8e8882",cursor:"pointer",fontSize:"10px"},children:"[ CLOSE ]"})]}),(window.__amsachRelic?.list()||[]).map(item=>{let ok=relicFound.includes(item.id);return (0,P.jsxs)("button",{type:"button",onClick:()=>{setRelicDrawer(!1);if(item.slot==="about"){os();}else{let idx=Lo.findIndex(x=>x.id===item.slot);if(idx>=0){if(!c)Qo(idx);Xo({kind:"project",index:idx});}}},style:{textAlign:"left",background:"none",border:"none",borderLeft:ok?"2px solid #e2ff3f":"2px solid rgba(255,255,255,0.16)",padding:"2px 0 2px 9px",cursor:"pointer",display:"grid",gap:"2px"},children:[(0,P.jsx)("span",{style:{fontSize:"9.5px",letterSpacing:"0.08em",color:ok?"#e2ff3f":"#8e8882",fontWeight:ok?700:500},children:ok?\`[\${item.hex} // \${item.name}] ✓\`:\`[ ???? // LOCKED ]\`}),(0,P.jsx)("span",{className:"font-body",style:{fontSize:"11.5px",lineHeight:1.4,color:ok?"#dfdcd5":"#9e9891",textTransform:"none"},children:item.clue})]},item.id);}),relicFound.length>=5?(0,P.jsx)("button",{type:"button",onClick:()=>setRootGlow(v=>!v),style:{marginTop:"4px",padding:"5px 8px",border:"1px solid #e2ff3f",background:rootGlow?"#e2ff3f":"transparent",color:rootGlow?"#0b0a0d":"#e2ff3f",fontSize:"10px",letterSpacing:"0.08em",fontWeight:700,cursor:"pointer"},children:rootGlow?"ATRIUM ROOT WIRE: ON":"ENABLE ATRIUM ROOT WIRE"}):null]}):null,(0,P.jsx)("button",{type:"button",onClick:()=>setRelicDrawer(v=>!v),className:"portal-link pointer-events-auto cursor-pointer uppercase",style:{fontSize:"10px",letterSpacing:"0.08em",color:relicFound.length>=5?"#e2ff3f":relicFound.length>0?"#dfdcd5":"#8e8882",whiteSpace:"nowrap"},children:relicFound.length>=5?\`[ 5/5 KEYS · ROOT ]\`:\`[ \${relicFound.length}/5 KEYS ]\`})]}),(0,P.jsx)(\`span\`,{className:\`col-span-2 col-start-9 tabular-nums max-md:hidden\`,ref:o,children:\`x 0.500 · y 0.500\`}),(0,P.jsx)(Nd,{className:\`col-span-2 col-start-11 justify-self-end max-md:hidden\`})`;
const p050 = indexJs.indexOf("x 0.500");
if (p050 === -1) throw new Error("Anchor 'x 0.500' not found in indexJs");
const botStart = indexJs.lastIndexOf("children:[n,", p050);
const botEnd = indexJs.indexOf("]}),r&&(0,P.jsx)", p050);
if (botStart === -1 || botEnd === -1) throw new Error("Bottom HUD boundaries not found around x 0.500");
indexJs = indexJs.slice(0, botStart) + bottomHudReplacement + indexJs.slice(botEnd);
if (!indexJs.includes("function AutoCipher(")) {
  indexJs = indexJs.replace(";function ep({", `;function AutoCipher({text:txt}){let r1=(0,v.useRef)(null),r2=(0,v.useRef)(null),prev=(0,v.useRef)("");(0,v.useEffect)(()=>{if(r1.current&&r2.current&&txt&&prev.current!==String(txt)){let first=!prev.current;prev.current=String(txt);if(!first)try{Lu(r1.current,r2.current,Iu,prev.current)}catch{}}},[txt]);return(0,P.jsxs)("span",{className:"relative inline-block",children:[(0,P.jsx)("span",{ref:r1,children:txt}),(0,P.jsx)("span",{className:"pointer-events-none absolute inset-0 bg-ink",ref:r2,style:{transform:"scaleX(0)",transformOrigin:"0% 50%"}})]})}function ep({`);
}

fs.writeFileSync(indexJsPath, indexJs);
console.log("updated", path.basename(indexJsPath));

// 1b. Update Scene-*.js for silky 60-120 FPS pre-warmed mirrors/shaders + work-page pause boolean
const sceneJsPath = findAsset("Scene-");
let sceneJs = fs.readFileSync(sceneJsPath, "utf8");
sceneJs = sceneJs
  .replace(/samples:4/g, "samples:0")
  .replace(/Lee=oe\(\{id:`enter`,name:`Reveal Play`,values:\{speed:[\d.]+,delay:0\}/, "Lee=oe({id:`enter`,name:`Reveal Play`,values:{speed:2.2,delay:0}")
  .replace(/treeLength:[\d.]+/g, "treeLength:1.4")
  .replace(/var qZ=\d+,JZ=\d+/, "var qZ=256,JZ=128")
  .replace(/var g2=\d+,_2=\d+,v2=\d+/, "var g2=6500,_2=24,v2=1")
  .replace(/temporalAA:!0/g, "temporalAA:!1")
  .replace(
    /function f2\(e,t,n,r,i\)\{let\{pass:a\}=r;return\[\(\)=>c2\(e,t,a\.camera,\{target:a\.renderTarget,mrt:a\.getMRT\(\),depth:i,hide:\(\)=>\[\]\}\)\]\}/,
    `function f2(e,t,n,r,i){let{pass:a}=r;return[()=>c2(e,t,a.camera,{target:a.renderTarget,mrt:a.getMRT(),depth:i,hide:()=>[]}),...se.contexts.map(r=>()=>c2(e,t,n,{target:r.renderTarget(n),mrt:null,depth:r.depth===\`scene\`?i+1:0,hide:u2(r)}))]}`
  )
  .replace(
    /async function m2\(e,t,n\)\{if\(se\.primers\.length===0\)return;let r=Ie\(Ue\);try\{await p2\(\);n\.updateMatrixWorld\(\);let i=Y0\(\);for\(let r of se\.primers\)r\(e,t,n\);Y0\(\)!==i&&await X0\(\)\}finally\{r\(\)\}\}/,
    `async function m2(e,t,n){if(se.primers.length===0)return;let r=Ie(Ue);try{await p2(),await p2();for(let r=0;r<2;r++){n.updateMatrixWorld();let r=Y0();for(let r of se.primers)r(e,t,n);if(Y0()===r)break;await X0()}}finally{r()}}`
  )
  .replace(
    /(_W\(\(\)=>\{if\(!se\.ready\)return;)(?:if\(window\.__atriumWorkPaused\)return;)?(?:if\(document\.querySelector\("\.loader:not\(\.pointer-events-none\)"\)\)(?:\{if\(window\.__atriumPrimed\)return;window\.__atriumPrimed=!0;\}else )?(?:return;)?(?:if\(location\.pathname\.includes\("\/work\/"\)\)\{window\.__atriumWT=\(window\.__atriumWT\|\|0\)\+1;if\(window\.__atriumWT%14!==1\)return;\})?)?/,
    `$1if(window.__atriumWorkPaused)return;`
  )
  .replace(
    /a&&se\.ready&&(?:!window\.__atriumWorkPaused&&|!location\.pathname\.includes\("\/work\/"\)&&!document\.querySelector\("\.loader:not\(\.pointer-events-none\)"\)&&)?a\(i,e,t,U6\(\),H6\(\)\)/g,
    `a&&se.ready&&!window.__atriumWorkPaused&&a(i,e,t,U6(),H6())`
  )
  .replace(
    /c&&se\.ready&&o\.current\?\.visible&&(?:!window\.__atriumWorkPaused&&|!location\.pathname\.includes\("\/work\/"\)&&!document\.querySelector\("\.loader:not\(\.pointer-events-none\)"\)&&)?c\(s,e,t\)/g,
    `c&&se.ready&&o.current?.visible&&!window.__atriumWorkPaused&&c(s,e,t)`
  )
  .replace(
    /(?:if\(window\.__atriumWorkPaused\)return;|if\(\(document\.querySelector\("\.loader:not\(\.pointer-events-none\)"\)&&T\.current\)\|\|location\.pathname\.includes\("\/work\/"\)\)return;)?let S=x>0\?\[s\.kernel\]:\[\],C=y5\.fluid\?\[\]:o\.step\(m,w\);SJ\(v,\[\.\.\.C,a\.fadeImpacts,a\.update,a\.scatter,\.\.\.y,\.\.\.S\]\)/,
    `if(window.__atriumWorkPaused)return;let S=x>0?[s.kernel]:[],C=y5.fluid?[]:o.step(m,w);SJ(v,[...C,a.fadeImpacts,a.update,a.scatter,...y,...S])`
  );
fs.writeFileSync(sceneJsPath, sceneJs);
console.log("updated", path.basename(sceneJsPath));

// 1c. Update Project.shell-*.js gallery map H + pure hardware compositor scroll (zero Lenis wheel hijack)
const psPath = findAsset("Project.shell-");
let ps = fs.readFileSync(psPath, "utf8");
const mediaMap = {};
for (const p of cfg.projects) {
  const n = Math.max(2, (p.captions || []).length);
  for (let i = 0; i < n; i++) {
    const isAlt = i % 2 === 1;
    mediaMap[`${p.slot}/s${i + 1}`] = { kind: "image", width: 1600, height: isAlt ? 1000 : 900 };
  }
}
ps = replaceBalanced(ps, "var H={", JSON.stringify(mediaMap));
ps = ps
  .replace(/var I=\{page:\d+,rise:\d+\},L=\{line:\d+,fact:\d+\}/, "var I={page:100,rise:220},L={line:8,fact:12}")
  .replace(/var le=\.14/, "var le=.04")
  .replace(/Ne=\{blur:[\d.]+,dim:[\d.]+,scrollLerp:[\d.]+\}/, "Ne={blur:0,dim:.82,scrollLerp:1}")
  .replace(/duration-\[1600ms\]/g, "duration-[350ms]")
  .replace(/`Got a project like this in mind\?`/g, "`Want to build something impossible?`")
  .replace(/`Start a project →`/g, "`Get in touch →`")
  .replace(/sticky top-\[(?:24|12)vh\] col-span-3 col-start-2 grid content-start justify-items-start gap-(?:10|5) self-start/g, "sticky top-[12vh] col-span-3 col-start-2 grid content-start justify-items-start gap-5 self-start")
  .replace(/justify-items-start gap-(?:5|3)`,children:\[\(0,D\.jsx\)\(Y,\{className:`mb-(?:3|1)`\}/g, "justify-items-start gap-3`,children:[(0,D.jsx)(Y,{className:`mb-1`}")
  .replace(/bottom-5 left-8 grid grid-cols-12/g, "bottom-14 left-8 grid grid-cols-12");
fs.writeFileSync(psPath, ps);
console.log("updated", path.basename(psPath));

// 1d. Write assets/project-stories.js + emit upgraded Project-*.js with full architecture stories + slide notes across all 24 projects + 117-Repo/182-PR directory
const projectStories = {};
for (const p of cfg.projects) {
  if (p.story) projectStories[p.slot] = p.story;
}
fs.writeFileSync(
  path.join(ROOT, "assets/project-stories.js"),
  "// Auto-generated 24-project plain-English architecture stories\nexport const PROJECT_STORIES = " + JSON.stringify(projectStories) + ";\n"
);
console.log("updated project-stories.js");

const projPath = findAsset("Project-");
const projectModuleCode = `import{F as e,J as t,L as n,R as r,St as i,W as a,bt as o,m as s,p as c,wt as l}from"./index-D3k1s_9w.js";import{a as u,c as d,d as f,f as p,i as m,l as h,n as g,o as _,p as v,r as y,t as b,u as x}from"./Project.shell-CvWw6I06.js";import{REPOS_117 as Z0,OSS_COUNTS as Z1,OSS_PRS as Z2}from"./catalog-117.js";import{PROJECT_STORIES as Z3}from"./project-stories.js";
var S=l(i(),1),C=o(),w="(max-width: 767px)";
function T(e){let t=window.matchMedia(w);return t.addEventListener("change",e),()=>t.removeEventListener("change",e)}
var E=()=>(0,S.useSyncExternalStore)(T,()=>window.matchMedia(w).matches),D="font-body text-[16px] leading-[1.625] font-extralight tracking-[-0.01em]";
function O(){let t=(0,S.useRef)(null),i=e=>{t.current&&n(t.current,e)};return(0,C.jsx)("button",{className:\`\${e} group pointer-events-auto flex h-11 cursor-pointer items-center self-center\`,onClick:a,onPointerDown:()=>t.current&&r(t.current),onPointerEnter:()=>i(!0),onPointerLeave:()=>i(!1),type:"button",children:(0,C.jsx)("span",{className:"flex overflow-hidden",children:(0,C.jsxs)("span",{className:"flex items-center gap-3",...p("back"),children:[(0,C.jsx)("span",{className:"grid size-7 place-items-center border border-dashed border-white/40 text-ink",ref:t,children:(0,C.jsx)(c,{dir:-1})}),(0,C.jsx)(v,{text:"To index"})]})})})}
function ProjectLeftColumn({index:e,activeSlide,slideCount,onPickSlide}){
  let it=t[e],{headline:n,line:r,live:i,tags:o=[]}=s[it.id],st=Z3[it.id];
  let asideRef=(0,S.useRef)(null);
  let[stickyTop,setStickyTop]=(0,S.useState)("8.5vh");
  (0,S.useLayoutEffect)(()=>{
    let measure=()=>{
      let el=asideRef.current;
      if(!el)return;
      let vh=window.innerHeight||720,h=el.offsetHeight,topBase=Math.round(vh*0.085);
      setStickyTop(h+topBase+20<=vh?"8.5vh":\`\${Math.round(vh-h-20)}px\`);
    };
    measure();
    window.addEventListener("resize",measure);
    return()=>window.removeEventListener("resize",measure);
  },[e]);
  let flow=st?.flow||[],cmp=st?.compare||[];
  let renderBody=(slotId,idx,text)=>{
    if(slotId==="btq"&&idx===1&&text.includes("62.5%")){
      let parts=text.split("62.5%");
      return(0,C.jsxs)(S.Fragment,{children:[parts[0],(0,C.jsx)("span",{role:"button",tabIndex:0,onClick:ev=>{ev.stopPropagation();window.__amsachRelic?.unlock("saliency");},onKeyDown:ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();ev.stopPropagation();window.__amsachRelic?.unlock("saliency");}},style:{borderBottom:"1px dotted rgba(226,255,63,0.6)",color:"#f4f2ee",cursor:"pointer"},title:"Inspect GGUF cut ratio",children:"62.5%"}),parts.slice(1).join("62.5%")]});
    }
    return text;
  };
  let metricClick=(slotId,val)=>{
    if(slotId==="middleout"&&val==="7.180")return()=>window.__amsachRelic?.unlock("nodiv");
    if(slotId==="attempt"&&val.includes("400 KB"))return()=>window.__amsachRelic?.unlock("baredib");
    return null;
  };
  return(0,C.jsxs)("aside",{ref:asideRef,className:"pointer-events-auto",style:{gridColumn:"2 / span 4",position:"sticky",top:stickyTop,alignSelf:"start",paddingLeft:"14px",paddingRight:"16px",paddingBottom:"14px",display:"grid",alignContent:"start",gap:"14px"},children:[
    (0,C.jsx)(O,{}),
    (0,C.jsx)("h1",{className:d,style:{fontSize:"clamp(23px,2.2vw,33px)",lineHeight:1.12,margin:0},...p("title"),children:n??it.title}),
    (0,C.jsx)("p",{className:"font-body text-ink-2",style:{fontSize:"14.5px",lineHeight:1.54,margin:0,color:"#dfdcd5"},...p("text"),children:r}),
    cmp.length===2?(0,C.jsxs)("div",{style:{display:"grid",gridTemplateColumns:"1fr auto 1fr",alignItems:"center",gap:"8px",padding:"8px 0",borderTop:"1px solid rgba(255,255,255,0.1)",borderBottom:"1px solid rgba(255,255,255,0.1)"},children:[
      (0,C.jsxs)("div",{style:{display:"grid",gap:"2px"},children:[
        (0,C.jsx)("span",{className:"font-readout",style:{fontSize:"9px",color:"#8e8882",letterSpacing:"0.08em"},children:"BASELINE"}),
        (0,C.jsx)("span",{className:"font-readout",style:{fontSize:"11px",color:"#a5a09a",textDecoration:"line-through",opacity:0.85},children:cmp[0]})
      ]}),
      (0,C.jsx)("span",{className:"font-readout",style:{color:"#e2ff3f",fontSize:"12px",fontWeight:700},children:"->"}),
      (0,C.jsxs)("div",{style:{display:"grid",gap:"2px"},children:[
        (0,C.jsx)("span",{className:"font-readout",style:{fontSize:"9px",color:"#e2ff3f",letterSpacing:"0.08em"},children:"THIS SYSTEM"}),
        (0,C.jsx)("span",{className:"font-readout",style:{fontSize:"11px",color:"#f4f2ee",fontWeight:600},children:(0,C.jsx)(v,{text:cmp[1]})})
      ]})
    ]}):null,
    st?(0,C.jsxs)("div",{style:{display:"grid",gap:"14px"},children:[
      (0,C.jsx)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px 14px"},children:(st.metrics||[]).map(([val,lbl])=>{
        let fn=metricClick(it.id,val);
        return(0,C.jsxs)("div",{onClick:fn||void 0,style:{borderBottom:"1px solid rgba(255,255,255,0.1)",paddingBottom:"6px",display:"grid",gap:"2px",cursor:fn?"pointer":void 0},children:[
          (0,C.jsx)("span",{className:"font-readout",style:{color:"#e2ff3f",fontSize:"13px",fontWeight:700,textDecoration:fn?"underline dotted rgba(226,255,63,0.45)":void 0,textUnderlineOffset:"3px"},children:(0,C.jsx)(v,{text:val})}),
          (0,C.jsx)("span",{className:"font-readout",style:{color:"#8e8882",fontSize:"9.5px",letterSpacing:"0.04em"},children:lbl})
        ]},val+lbl);
      })}),
      (0,C.jsx)("div",{style:{display:"grid",gap:"12px"},children:flow.map(([stTitle,stBody],idx)=>{
        let targetSlide=flow.length===slideCount?idx:Math.min(slideCount-1,Math.floor(idx*slideCount/Math.max(1,flow.length)));
        let activeIdx=flow.length===slideCount?activeSlide:Math.min(flow.length-1,Math.floor(activeSlide*flow.length/Math.max(1,slideCount)));
        let isAct=idx===activeIdx;
        return(0,C.jsxs)("button",{type:"button",onClick:()=>onPickSlide(targetSlide),style:{textAlign:"left",background:"none",border:"none",borderLeft:isAct?"2px solid #e2ff3f":"2px solid rgba(255,255,255,0.14)",padding:"2px 0 2px 12px",cursor:"pointer",display:"grid",gap:"4px",transition:"border-color .2s ease"},children:[
          (0,C.jsx)("span",{className:"font-readout",style:{color:isAct?"#e2ff3f":"#9c968f",fontSize:"10.5px",fontWeight:isAct?700:600,letterSpacing:"0.06em"},children:(0,C.jsx)(v,{text:stTitle})}),
          (0,C.jsx)("span",{className:"font-body",style:{margin:0,fontSize:"13.3px",lineHeight:1.52,color:isAct?"#f4f2ee":"#bdb8b0",transition:"color .2s ease"},children:renderBody(it.id,idx,stBody)})
        ]},idx);
      })})
    ]}):null,
    (0,C.jsx)(g,{index:e}),
    i||o.length>0?(0,C.jsx)(h,{live:i,tags:o}):(0,C.jsx)("span",{hidden:!0,...p("meta")})
  ]});
}
function MobileStory({story:st}){
  if(!st)return null;
  return(0,C.jsxs)("div",{className:"pointer-events-auto mt-6",style:{display:"grid",gap:"14px",borderTop:"1px solid rgba(255,255,255,0.12)",paddingTop:"14px"},children:[
    (st.flow||[]).map(([stTitle,stBody],idx)=>(0,C.jsxs)("div",{style:{borderLeft:"2px solid rgba(226,255,63,0.6)",paddingLeft:"10px",display:"grid",gap:"3px"},children:[
      (0,C.jsx)("div",{className:"font-readout",style:{color:"#e2ff3f",fontSize:"11px"},children:stTitle}),
      (0,C.jsx)("div",{className:"font-body",style:{color:"#dfdcd5",fontSize:"13px",lineHeight:1.48},children:stBody})
    ]},idx))
  ]});
}
var REPO_TABS=["ALL","TIER S","AI+AGENTS","SYSTEMS+C++","ROBOTICS+CAD","QUANT+ECON","SEC+WEB+LABS"];
var PR_TABS=["ALL","MERGED","OPEN","SUBMITTED"];
function All117Catalog(){
  let[mode,setMode]=(0,S.useState)("repos");
  let[tab,setTab]=(0,S.useState)("ALL");
  let[query,setQuery]=(0,S.useState)("");
  let q=query.trim().toLowerCase();
  let items=(0,S.useMemo)(()=>{
    if(mode==="repos"){
      return Z0.filter(it=>{
        if(tab==="TIER S"&&!it.tier.includes("Tier S"))return!1;
        if(tab!=="ALL"&&tab!=="TIER S"&&it.track!==tab)return!1;
        if(!q)return!0;
        return it.repo.toLowerCase().includes(q)||it.desc.toLowerCase().includes(q)||it.tag.toLowerCase().includes(q)||it.lang.toLowerCase().includes(q)||it.stack.join(" ").toLowerCase().includes(q);
      });
    }
    return Z2.filter(it=>{
      if(tab!=="ALL"&&it.status!==tab)return!1;
      if(!q)return!0;
      return it.repo.toLowerCase().includes(q)||it.title.toLowerCase().includes(q)||it.lang.toLowerCase().includes(q);
    });
  },[mode,tab,q]);
  let tabs=mode==="repos"?REPO_TABS:PR_TABS;
  let btnStyle=(active)=>({
    padding:"5px 10px",
    fontSize:"11px",
    letterSpacing:"0.08em",
    textTransform:"uppercase",
    border:\`1px solid \${active?"#e2ff3f":"rgba(255,255,255,0.18)"}\`,
    background:active?"#e2ff3f":"rgba(15,14,19,0.92)",
    color:active?"#0b0a0d":"#cfccc6",
    fontWeight:active?700:500,
    cursor:"pointer"
  });
  return(0,C.jsxs)("section",{className:"pointer-events-auto font-readout",id:"catalog-117",style:{display:"grid",gap:"14px"},children:[
    (0,C.jsxs)("div",{style:{border:"1px dashed rgba(255,255,255,0.24)",background:"rgba(12,11,16,0.94)",padding:"16px",display:"grid",gap:"12px"},children:[
      (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:"8px"},children:[
        (0,C.jsx)("span",{style:{color:"#e2ff3f",fontSize:"11px",letterSpacing:"0.1em",fontWeight:600},children:\`COMPLETE PUBLIC INDEX // \${Z0.length} REPOS · \${Z1.total} UPSTREAM PRS\`}),
        (0,C.jsx)("span",{style:{color:"#8e8882",fontSize:"11px",letterSpacing:"0.08em"},children:\`SHOWING \${items.length} OF \${mode==="repos"?Z0.length:Z2.length}\`})
      ]}),
      (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",gap:"8px"},children:[
        (0,C.jsx)("button",{type:"button",onClick:()=>{setMode("repos");setTab("ALL")},style:btnStyle(mode==="repos"),children:\`ALL \${Z0.length} PUBLIC REPOS\`}),
        (0,C.jsx)("button",{type:"button",onClick:()=>{setMode("prs");setTab("ALL")},style:btnStyle(mode==="prs"),children:\`UPSTREAM PRS (\${Z1.total}: \${Z1.merged}M / \${Z1.open}O / \${Z1.submitted}S)\`})
      ]}),
      (0,C.jsx)("div",{style:{display:"flex",flexWrap:"wrap",gap:"6px"},children:tabs.map(tName=>(0,C.jsx)("button",{type:"button",onClick:()=>setTab(tName),style:{...btnStyle(tab===tName),fontSize:"10px",padding:"4px 8px"},children:tName},tName))}),
      (0,C.jsx)("input",{type:"search",value:query,onChange:ev=>setQuery(ev.target.value),placeholder:"Filter repo name, architecture, stack, metric, PR...",style:{width:"100%",background:"#08070a",border:"1px solid rgba(255,255,255,0.2)",padding:"9px 12px",color:"#f4f2ee",fontSize:"12px",outline:"none"}})
    ]}),
    mode==="repos"?(0,C.jsx)("div",{style:{display:"grid",gap:"10px"},children:items.map(it=>(0,C.jsxs)("article",{style:{border:"1px solid rgba(255,255,255,0.12)",background:"rgba(14,13,18,0.92)",padding:"14px 16px",display:"grid",gap:"7px"},children:[
      (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:"8px"},children:[
        (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"8px",fontSize:"11px",letterSpacing:"0.06em"},children:[
          (0,C.jsx)("span",{style:{color:"#e2ff3f",fontWeight:700},children:\`#\${String(it.rank).padStart(3,"0")}\`}),
          (0,C.jsx)("span",{style:{color:"#f4f2ee",fontSize:"14px",fontWeight:600,letterSpacing:"0.02em",textTransform:"none"},children:it.repo}),
          (0,C.jsx)("span",{style:{border:"1px solid rgba(255,255,255,0.16)",padding:"1px 6px",color:"#a5a09a",fontSize:"10px"},children:\`\${it.tier} · TCS \${it.tcs}\`}),
          it.stars>0?(0,C.jsx)("span",{style:{color:"#e2ff3f",fontSize:"10px"},children:\`\${it.stars}*\`}):null,
          (0,C.jsx)("span",{style:{color:"#8e8882",fontSize:"10px"},children:\`\${it.lang} · \${it.commits}c · \${it.files}f\`})
        ]}),
        (0,C.jsx)("a",{href:it.url,target:"_blank",rel:"noopener noreferrer",style:{border:"1px solid rgba(255,255,255,0.25)",padding:"3px 8px",fontSize:"10px",color:"#f4f2ee",letterSpacing:"0.08em",textDecoration:"none"},children:"GITHUB ↗"})
      ]}),
      it.tag?(0,C.jsx)("div",{style:{color:"#67e8f9",fontSize:"11px",letterSpacing:"0.04em"},children:it.tag}):null,
      (0,C.jsx)("p",{className:"font-body",style:{color:"#d0cdc6",fontSize:"13px",lineHeight:1.5,textTransform:"none",margin:0},children:it.desc}),
      it.stack.length>0?(0,C.jsx)("div",{style:{display:"flex",flexWrap:"wrap",gap:"5px",marginTop:"2px"},children:it.stack.map(st=>(0,C.jsx)("span",{style:{border:"1px solid rgba(255,255,255,0.1)",padding:"1px 6px",fontSize:"10px",color:"#8e8882"},children:st},st))}):null
    ]},it.repo))}):(0,C.jsx)("div",{style:{display:"grid",gap:"8px"},children:items.map(pr=>(0,C.jsxs)("div",{style:{border:"1px solid rgba(255,255,255,0.12)",background:"rgba(14,13,18,0.92)",padding:"12px 15px",display:"grid",gap:"5px"},children:[
      (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:"8px"},children:[
        (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"8px",fontSize:"11px"},children:[
          (0,C.jsx)("span",{style:{color:pr.status==="MERGED"?"#e2ff3f":pr.status==="OPEN"?"#67e8f9":"#a5a09a",fontWeight:700},children:\`[\${pr.status}]\`}),
          (0,C.jsx)("span",{style:{color:"#f4f2ee",fontWeight:600,textTransform:"none"},children:\`\${pr.repo} #\${pr.num}\`}),
          pr.repo==="tensorflow/tensorflow"&&String(pr.num)==="117023"?(0,C.jsx)("button",{type:"button",onClick:()=>window.__amsachRelic?.unlock("underflow"),style:{border:"1px dotted rgba(226,255,63,0.5)",background:"transparent",color:"#e2ff3f",padding:"0 5px",fontSize:"9.5px",letterSpacing:"0.07em",cursor:"pointer"},title:"Inspect TensorFlow underflow seal",children:"0x201K"}):null,
          pr.stars>0?(0,C.jsx)("span",{style:{color:"#e2ff3f",fontSize:"10px"},children:\`\${(pr.stars/1000).toFixed(1)}k*\`}):null,
          pr.lang?(0,C.jsx)("span",{style:{color:"#8e8882",fontSize:"10px"},children:pr.lang}):null
        ]}),
        (0,C.jsx)("a",{href:pr.url,target:"_blank",rel:"noopener noreferrer",style:{border:"1px solid rgba(255,255,255,0.25)",padding:"2px 7px",fontSize:"10px",color:"#f4f2ee",letterSpacing:"0.08em",textDecoration:"none"},children:"PR ↗"})
      ]}),
      (0,C.jsx)("div",{className:"font-body",style:{color:"#cfccc6",fontSize:"13px",lineHeight:1.45,textTransform:"none"},children:pr.title})
    ]},\`\${pr.repo}#\${pr.num}\`))})
  ]});
}
function k(e){let n=t[e.index],{headline:r,line:i,live:a,tags:o=[]}=s[n.id],st=Z3[n.id],c=Math.max(1,f(e.index).length),l=Array.from({length:c-1},(e,t)=>t+1),isAll=n.id==="all-117";return(0,C.jsx)(b,{...e,back:!1,overlay:(0,C.jsx)(u,{}),children:(0,C.jsxs)("article",{className:"flex flex-col px-5 pt-28 pb-40",...p("page"),children:[(0,C.jsx)(O,{}),(0,C.jsx)("h1",{className:\`\${d} mt-[72px]\`,...p("title"),children:r??n.title}),(0,C.jsx)(x,{className:"mt-[48px]",index:e.index,ratio:"16:9",slot:0}),(0,C.jsx)("p",{className:\`\${D} mt-[40px]\`,...p("text"),children:i}),(0,C.jsx)(MobileStory,{story:st,notes:st?.notes}),(0,C.jsx)("div",{className:"mt-[40px]",children:(0,C.jsx)(g,{index:e.index,stacked:!0})}),a||o.length>0?(0,C.jsx)("div",{className:"mt-10",children:(0,C.jsx)(h,{live:a,tags:o})}):(0,C.jsx)("span",{hidden:!0,...p("meta")}),isAll?(0,C.jsx)("div",{className:"mt-[48px]",children:(0,C.jsx)(All117Catalog,{})}):null,l.map((t,idx)=>(0,C.jsx)(x,{className:idx===0?"mt-[72px]":"mt-[48px]",index:e.index,ratio:"16:9",slot:t},t)),(0,C.jsx)(_,{className:"mt-[120px]"}),(0,C.jsx)(m,{className:"mt-[80px]",index:e.index})]})})}
var A=[{ratio:"16:9",still:!0},{ratio:"16:10",still:!0}];
function j(e){
  (0,S.useEffect)(()=>{
    let t=setTimeout(()=>{window.__atriumWorkPaused=!0;},320);
    return()=>{clearTimeout(t);window.__atriumWorkPaused=!1;};
  },[]);
  return E()?(0,C.jsx)(k,{...e}):(0,C.jsx)(M,{...e});
}
function M(e){
  let it=t[e.index],i=f(e.index).length,a=i>0?Array.from({length:i},(e,t)=>A[t%A.length]):A,isAll=it.id==="all-117";
  let[activeSlide,setActiveSlide]=(0,S.useState)(0);
  let rightRef=(0,S.useRef)(null);
  (0,S.useEffect)(()=>{
    setActiveSlide(0);
    let root=rightRef.current;
    if(!root)return;
    let els=[...root.querySelectorAll("[data-slide]")];
    if(!els.length)return;
    let io=new IntersectionObserver(entries=>{
      let best=null;
      for(let ent of entries){if(ent.isIntersecting&&(!best||ent.intersectionRatio>best.intersectionRatio))best=ent;}
      if(best){let idx=Number(best.target.getAttribute("data-slide"));if(!Number.isNaN(idx))setActiveSlide(idx);}
    },{threshold:[0.25,0.55,0.8]});
    for(let el of els)io.observe(el);
    return()=>io.disconnect();
  },[e.index,i]);
  let onPickSlide=idx=>{
    setActiveSlide(idx);
    let el=rightRef.current?.querySelector(\`[data-slide="\${idx}"]\`);
    if(el)el.scrollIntoView({behavior:"smooth",block:"center"});
  };
  return(0,C.jsx)(b,{...e,back:!1,overlay:null,children:(0,C.jsxs)("article",{className:"grid grid-cols-12 gap-x-6 px-8",style:{paddingTop:"10vh",paddingBottom:"4vh",alignItems:"start"},...p("page"),children:[
    (0,C.jsx)(ProjectLeftColumn,{index:e.index,activeSlide,slideCount:a.length,onPickSlide}),
    (0,C.jsxs)("div",{ref:rightRef,className:"col-span-6 col-start-7",style:{display:"grid",gap:"10vh",paddingBottom:"18vh"},children:[
      isAll?(0,C.jsx)(All117Catalog,{}):null,
      a.map(({ratio:t,still:n},r)=>(0,C.jsx)("div",{"data-slide":r,children:(0,C.jsx)(x,{index:e.index,ratio:t,slot:r,still:n})},r)),
      (0,C.jsx)(_,{className:"mt-[8vh]"}),
      (0,C.jsx)(m,{className:"mt-[4vh]",index:e.index})
    ]})
  ]})});
}
export{j as default};
`;
fs.writeFileSync(projPath, projectModuleCode);
console.log("updated", path.basename(projPath));

// 2. Update assets/About-*.js (render intro immediately under tagline, punchier top spacing, snappy reveal)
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
  .replace(/\{className:C,children:S\}/g, `{className:C,style:{fontSize:\`clamp(14px,1.2vw,18px)\`},children:S}`)
  .replace(/duration:1800/g, "duration:420")
  .replace(/function E\(\{className:t=``\}\)\{return\(0,_\.jsxs\)\(`span`,\{className:`\$\{e\} block text-ink-2 \$\{t\}`,children:\[\(0,_\.jsx\)\(`span`,\{className:`text-accent`,children:`▪ `\}\),h\.availability\]\}\)\}/, `function E({className:t=""}){return(0,_.jsxs)("span",{className:\`\${e} block text-ink-2 \${t}\`,children:[(0,_.jsx)("button",{type:"button",onClick:()=>window.__amsachRelic?.unlock("silicon"),className:"text-accent cursor-pointer",style:{background:"none",border:"none",padding:0,marginRight:"5px"},title:"Inspect first principles anchor",children:"▪"}),h.availability]})}`)
  .replace(/className:`\$\{M\} grid (?:min-h-\[\d+vh\] )?content-start justify-items-start (?:pt-\[\d+vh\] )?max-md:pt-\[62vh\]`(?:,style:\{[^}]+\})?/g, `className:\`\${M} grid content-start justify-items-start max-md:pt-[62vh]\`,style:{paddingTop:\`19vh\`,minHeight:\`94vh\`,paddingBottom:\`4vh\`}`);

aboutJs = replaceSpan(
  aboutJs,
  "(0,_.jsx)(`h1`,",
  ",...l(`meta`)",
  `(0,_.jsx)(\`h1\`,{className:\`\${v} mt-6 text-[56px] max-md:mt-4 max-md:text-[34px]\`,style:{fontSize:\`clamp(32px,3.8vw,52px)\`,lineHeight:1.06,maxWidth:\`16ch\`},...l(\`title\`),children:n.headline}),(0,_.jsx)(\`span\`,{hidden:!0,...l(\`text\`)}),(0,_.jsx)(\`div\`,{className:\`mt-10 w-full max-md:mt-7\`,style:{marginTop:\`2.8rem\`}`
);

fs.writeFileSync(aboutJsPath, aboutJs);
console.log("updated", path.basename(aboutJsPath));

// 3. Update index.html + inject crisp interlinking hover, high-priority Scene preload, and core GLB/LTC preloads
const ltcFile = fs.readdirSync(path.join(ROOT, "assets")).find((f) => f.startsWith("Atrium.ltc-") && f.endsWith(".bin"));
let html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
html = html.replace(/<title>[^<]*<\/title>/, `<title>${cfg.identity.name} - ${cfg.identity.roleTitle}</title>`);
html = html.replace(/<meta name="robots" content="noindex,nofollow">\s*/g, "");
html = html.replace(/<div style="position:fixed;left:50%;bottom:4px;.*?PRIVATE STUDY COPY.*?<\/div>\s*/gs, "");
html = html.replace(/<style id="atrium-hud-fx">[\s\S]*?<\/style>\s*/g, "");
html = html.replace(/<link[^>]*data-atrium-preload="1"[^>]*>\s*/g, "");
html = html.replace(/<link([^>]*Scene-[^>]*rel="modulepreload"[^>]*)>/i, (m) => m.replace(/fetchpriority="low"/i, 'fetchpriority="high"'));
const preloadTags = [
  `<link data-atrium-preload="1" rel="preload" href="/atrium-3d/fonts/SpaceGrotesk-Variable.woff2" as="font" type="font/woff2" crossorigin />`,
  ltcFile ? `<link data-atrium-preload="1" rel="preload" href="/atrium-3d/assets/${ltcFile}" as="fetch" fetchpriority="high" crossorigin />` : "",
  `<link data-atrium-preload="1" rel="preload" href="/atrium-3d/models/atrium/scene.glb" as="fetch" fetchpriority="high" crossorigin />`,
].filter(Boolean).join("\n    ");
const hudCss = `${preloadTags}\n  <style id="atrium-hud-fx">@keyframes livePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.45;transform:scale(1.35)}}.nav-scroll::-webkit-scrollbar{display:none}.portal-link{position:relative;display:inline-flex;align-items:center;gap:4px;transition:transform .22s cubic-bezier(.16,1,.3,1),color .18s ease}.portal-link::after{content:"";position:absolute;left:0;bottom:-1px;height:1px;width:100%;background:#e2ff3f;transform:scaleX(0);transform-origin:0 50%;transition:transform .24s cubic-bezier(.16,1,.3,1)}.portal-link:hover{transform:translateX(4px);color:#f4f2ee}.portal-link:hover::after{transform:scaleX(1)}.index-row-linked{color:#e2ff3f!important;transform:translateX(6px)}.atrium-root-unlocked ol li button{text-shadow:0 0 8px rgba(226,255,63,0.38)}.atrium-root-unlocked nav{border-right:1px solid rgba(226,255,63,0.22);padding-right:8px}</style>\n</head>`;
html = html.replace(/<\/head>/, hudCss);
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
