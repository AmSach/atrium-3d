import{F as e,J as t,L as n,R as r,St as i,W as a,bt as o,m as s,p as c,wt as l}from"./index-D3k1s_9w.js";import{a as u,c as d,d as f,f as p,i as m,l as h,n as g,o as _,p as v,r as y,t as b,u as x}from"./Project.shell-CvWw6I06.js";import{REPOS_117 as Z0,OSS_COUNTS as Z1,OSS_PRS as Z2}from"./catalog-117.js";import{PROJECT_STORIES as Z3}from"./project-stories.js";
var S=l(i(),1),C=o(),w="(max-width: 767px)";
function T(e){let t=window.matchMedia(w);return t.addEventListener("change",e),()=>t.removeEventListener("change",e)}
var E=()=>(0,S.useSyncExternalStore)(T,()=>window.matchMedia(w).matches),D="font-body text-[16px] leading-[1.625] font-extralight tracking-[-0.01em]";
function O(){let t=(0,S.useRef)(null),i=e=>{t.current&&n(t.current,e)};return(0,C.jsx)("button",{className:`${e} group pointer-events-auto flex h-11 cursor-pointer items-center self-center`,onClick:a,onPointerDown:()=>t.current&&r(t.current),onPointerEnter:()=>i(!0),onPointerLeave:()=>i(!1),type:"button",children:(0,C.jsx)("span",{className:"flex overflow-hidden",children:(0,C.jsxs)("span",{className:"flex items-center gap-3",...p("back"),children:[(0,C.jsx)("span",{className:"grid size-7 place-items-center border border-dashed border-white/40 text-ink",ref:t,children:(0,C.jsx)(c,{dir:-1})}),(0,C.jsx)(v,{text:"To index"})]})})})}
function ProjectLeftColumn({index:e,activeSlide,slideCount,onPickSlide}){
  let it=t[e],{headline:n,line:r,live:i,tags:o=[]}=s[it.id],st=Z3[it.id],caps=s[it.id]?.captions||[];
  let[tab,setTab]=(0,S.useState)("story");
  let[stepIdx,setStepIdx]=(0,S.useState)(0);
  let asideRef=(0,S.useRef)(null);
  let[stickyTop,setStickyTop]=(0,S.useState)("9vh");
  (0,S.useLayoutEffect)(()=>{
    let measure=()=>{
      let el=asideRef.current;
      if(!el)return;
      let vh=window.innerHeight||720,h=el.offsetHeight,topBase=Math.round(vh*0.09);
      setStickyTop(h+topBase+20<=vh?"9vh":`${Math.round(vh-h-20)}px`);
    };
    measure();
    window.addEventListener("resize",measure);
    return()=>window.removeEventListener("resize",measure);
  },[e,tab,stepIdx]);
  let switchSlide=(idx)=>{setTab("slides");onPickSlide(idx);};
  let tabBtn=(active)=>({
    background:"none",
    border:"none",
    borderBottom:active?"2px solid #e2ff3f":"2px solid transparent",
    padding:"4px 0 6px",
    color:active?"#f4f2ee":"#8e8882",
    fontSize:"10.5px",
    letterSpacing:"0.08em",
    textTransform:"uppercase",
    cursor:"pointer",
    fontWeight:active?700:500,
    transition:"color .18s ease, border-color .18s ease"
  });
  let steps=st?.architecture||[],notes=st?.notes||[],cmp=st?.compare||[];
  return(0,C.jsxs)("aside",{ref:asideRef,className:"pointer-events-auto",style:{gridColumn:"2 / span 4",position:"sticky",top:stickyTop,alignSelf:"start",paddingLeft:"14px",paddingRight:"16px",paddingBottom:"14px",display:"grid",alignContent:"start",gap:"13px"},children:[
    (0,C.jsx)(O,{}),
    (0,C.jsx)("h1",{className:d,style:{fontSize:"clamp(23px,2.2vw,33px)",lineHeight:1.12,margin:0},...p("title"),children:n??it.title}),
    (0,C.jsx)("p",{className:"font-body text-ink-2",style:{fontSize:"14.5px",lineHeight:1.52,margin:0,color:"#dfdcd5"},...p("text"),children:r}),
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
    st?(0,C.jsxs)("div",{style:{display:"grid",gap:"12px"},children:[
      (0,C.jsxs)("div",{className:"font-readout",style:{display:"flex",alignItems:"center",gap:"14px",borderBottom:"1px solid rgba(255,255,255,0.12)",flexWrap:"wrap"},children:[
        (0,C.jsx)("button",{type:"button",onClick:()=>setTab("story"),style:tabBtn(tab==="story"),children:(0,C.jsx)(v,{text:"[ Story ]"})}),
        (0,C.jsx)("button",{type:"button",onClick:()=>setTab("pipe"),style:tabBtn(tab==="pipe"),children:(0,C.jsx)(v,{text:"[ Architecture ]"})}),
        (0,C.jsx)("button",{type:"button",onClick:()=>setTab("slides"),style:tabBtn(tab==="slides"),children:(0,C.jsx)(v,{text:`[ Slide ${String(activeSlide+1).padStart(2,"0")}/${String(Math.max(1,slideCount)).padStart(2,"0")} ]`})})
      ]}),
      tab==="story"?(0,C.jsxs)("div",{style:{display:"grid",gap:"11px"},children:[
        (0,C.jsxs)("div",{style:{borderLeft:"2px solid #e2ff3f",paddingLeft:"12px",display:"grid",gap:"4px"},children:[
          (0,C.jsx)("span",{className:"font-readout",style:{fontSize:"9.5px",color:"#e2ff3f",letterSpacing:"0.08em"},children:"THE CORE IDEA"}),
          (0,C.jsx)("p",{className:"font-body",style:{margin:0,fontSize:"13.5px",lineHeight:1.5,color:"#e8e5de"},children:st.hook})
        ]}),
        (0,C.jsx)("p",{className:"font-body",style:{margin:0,fontSize:"13px",lineHeight:1.5,color:"#a8a39d"},children:st.problem}),
        (0,C.jsx)("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px 14px",paddingTop:"4px"},children:(st.metrics||[]).map(([val,lbl])=>(0,C.jsxs)("div",{style:{borderBottom:"1px solid rgba(255,255,255,0.1)",paddingBottom:"6px",display:"grid",gap:"2px"},children:[
          (0,C.jsx)("span",{className:"font-readout",style:{color:"#e2ff3f",fontSize:"13px",fontWeight:700},children:(0,C.jsx)(v,{text:val})}),
          (0,C.jsx)("span",{className:"font-readout",style:{color:"#8e8882",fontSize:"9.5px",letterSpacing:"0.04em"},children:lbl})
        ]},val+lbl))})
      ]}):tab==="pipe"?(0,C.jsxs)("div",{style:{display:"grid",gap:"8px"},children:[
        (0,C.jsx)("div",{className:"font-readout",style:{display:"flex",gap:"6px",flexWrap:"wrap"},children:steps.map(([stTitle],idx)=>{
          let act=stepIdx===idx;
          return (0,C.jsx)("button",{type:"button",onClick:()=>{setStepIdx(idx);onPickSlide(Math.min(idx,Math.max(0,slideCount-1)));},style:{padding:"3px 8px",fontSize:"10px",letterSpacing:"0.06em",cursor:"pointer",border:act?"1px solid #e2ff3f":"1px solid rgba(255,255,255,0.16)",background:act?"#e2ff3f":"transparent",color:act?"#0b0a0d":"#b5b0a8",fontWeight:act?700:500},children:`STEP 0${idx+1}`},idx);
        })}),
        steps[stepIdx]?(0,C.jsxs)("div",{style:{borderLeft:"2px solid #e2ff3f",paddingLeft:"12px",display:"grid",gap:"5px",marginTop:"2px"},children:[
          (0,C.jsx)("span",{className:"font-readout",style:{color:"#e2ff3f",fontSize:"11px",fontWeight:600,letterSpacing:"0.05em"},children:(0,C.jsx)(v,{text:steps[stepIdx][0]})}),
          (0,C.jsx)("p",{className:"font-body",style:{margin:0,fontSize:"13.5px",lineHeight:1.52,color:"#dfdcd5"},children:steps[stepIdx][1]})
        ]}):null
      ]}):(0,C.jsxs)("div",{style:{display:"grid",gap:"9px"},children:[
        (0,C.jsx)("div",{className:"font-readout",style:{display:"flex",gap:"6px",flexWrap:"wrap"},children:Array.from({length:Math.max(1,slideCount)},(_,idx)=>{
          let act=activeSlide===idx;
          return (0,C.jsx)("button",{type:"button",onClick:()=>switchSlide(idx),style:{padding:"3px 8px",fontSize:"10px",letterSpacing:"0.06em",cursor:"pointer",border:act?"1px solid #e2ff3f":"1px solid rgba(255,255,255,0.16)",background:act?"#e2ff3f":"transparent",color:act?"#0b0a0d":"#b5b0a8",fontWeight:act?700:500},children:`0${idx+1}`},idx);
        })}),
        (0,C.jsxs)("div",{style:{borderLeft:"2px solid #e2ff3f",paddingLeft:"12px",display:"grid",gap:"4px"},children:[
          (0,C.jsx)("span",{className:"font-readout",style:{color:"#e2ff3f",fontSize:"10.5px",fontWeight:600,letterSpacing:"0.06em"},children:(0,C.jsx)(v,{text:caps[activeSlide]||`VISUAL 0${activeSlide+1}`})}),
          (0,C.jsx)("p",{className:"font-body",style:{margin:0,fontSize:"13.5px",lineHeight:1.52,color:"#dfdcd5"},children:notes[activeSlide]||r})
        ]})
      ]})
    ]}):null,
    st&&tab!=="slides"&&notes[activeSlide]?(0,C.jsxs)("button",{type:"button",onClick:()=>setTab("slides"),style:{textAlign:"left",background:"none",border:"none",borderLeft:"2px solid rgba(226,255,63,0.45)",padding:"2px 0 2px 10px",cursor:"pointer",display:"grid",alignContent:"start",gap:"4px",minHeight:"6.2em"},children:[
      (0,C.jsx)("span",{className:"font-readout",style:{fontSize:"9.5px",color:"#e2ff3f",letterSpacing:"0.07em"},children:`ACTIVE RIGHT VISUAL 0${activeSlide+1} -> READ BREAKDOWN`}),
      (0,C.jsx)("span",{className:"font-body",style:{fontSize:"12.5px",color:"#b8b3ac",lineHeight:1.45},children:notes[activeSlide]})
    ]}):null,
    (0,C.jsx)(g,{index:e}),
    i||o.length>0?(0,C.jsx)(h,{live:i,tags:o}):(0,C.jsx)("span",{hidden:!0,...p("meta")})
  ]});
}
function MobileStory({story:st,notes:notes}){
  if(!st)return null;
  let[openStep,setOpenStep]=(0,S.useState)(0);
  return(0,C.jsxs)("div",{className:"pointer-events-auto mt-6",style:{display:"grid",gap:"12px",borderTop:"1px solid rgba(255,255,255,0.12)",paddingTop:"14px"},children:[
    (0,C.jsx)("p",{className:"font-body",style:{margin:0,fontSize:"14px",color:"#f4f2ee",lineHeight:1.5},children:st.hook}),
    (0,C.jsx)("p",{className:"font-body",style:{margin:0,fontSize:"13px",color:"#a8a39d",lineHeight:1.5},children:st.problem}),
    (0,C.jsx)("div",{className:"font-readout",style:{display:"flex",gap:"6px",flexWrap:"wrap"},children:(st.architecture||[]).map((_,idx)=>(0,C.jsx)("button",{type:"button",onClick:()=>setOpenStep(idx),style:{padding:"3px 8px",fontSize:"10px",border:openStep===idx?"1px solid #e2ff3f":"1px solid rgba(255,255,255,0.2)",background:openStep===idx?"#e2ff3f":"transparent",color:openStep===idx?"#0b0a0d":"#cfccc6"},children:`0${idx+1}`},idx))}),
    st.architecture?.[openStep]?(0,C.jsxs)("div",{style:{borderLeft:"2px solid #e2ff3f",paddingLeft:"10px"},children:[
      (0,C.jsx)("div",{className:"font-readout",style:{color:"#e2ff3f",fontSize:"11px"},children:st.architecture[openStep][0]}),
      (0,C.jsx)("div",{className:"font-body",style:{color:"#dfdcd5",fontSize:"13px",lineHeight:1.48},children:st.architecture[openStep][1]})
    ]}):null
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
    border:`1px solid ${active?"#e2ff3f":"rgba(255,255,255,0.18)"}`,
    background:active?"#e2ff3f":"rgba(15,14,19,0.92)",
    color:active?"#0b0a0d":"#cfccc6",
    fontWeight:active?700:500,
    cursor:"pointer"
  });
  return(0,C.jsxs)("section",{className:"pointer-events-auto font-readout",id:"catalog-117",style:{display:"grid",gap:"14px"},children:[
    (0,C.jsxs)("div",{style:{border:"1px dashed rgba(255,255,255,0.24)",background:"rgba(12,11,16,0.94)",padding:"16px",display:"grid",gap:"12px"},children:[
      (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:"8px"},children:[
        (0,C.jsx)("span",{style:{color:"#e2ff3f",fontSize:"11px",letterSpacing:"0.1em",fontWeight:600},children:`COMPLETE PUBLIC INDEX // ${Z0.length} REPOS · ${Z1.total} UPSTREAM PRS`}),
        (0,C.jsx)("span",{style:{color:"#8e8882",fontSize:"11px",letterSpacing:"0.08em"},children:`SHOWING ${items.length} OF ${mode==="repos"?Z0.length:Z2.length}`})
      ]}),
      (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",gap:"8px"},children:[
        (0,C.jsx)("button",{type:"button",onClick:()=>{setMode("repos");setTab("ALL")},style:btnStyle(mode==="repos"),children:`ALL ${Z0.length} PUBLIC REPOS`}),
        (0,C.jsx)("button",{type:"button",onClick:()=>{setMode("prs");setTab("ALL")},style:btnStyle(mode==="prs"),children:`UPSTREAM PRS (${Z1.total}: ${Z1.merged}M / ${Z1.open}O / ${Z1.submitted}S)`})
      ]}),
      (0,C.jsx)("div",{style:{display:"flex",flexWrap:"wrap",gap:"6px"},children:tabs.map(tName=>(0,C.jsx)("button",{type:"button",onClick:()=>setTab(tName),style:{...btnStyle(tab===tName),fontSize:"10px",padding:"4px 8px"},children:tName},tName))}),
      (0,C.jsx)("input",{type:"search",value:query,onChange:ev=>setQuery(ev.target.value),placeholder:"Filter repo name, architecture, stack, metric, PR...",style:{width:"100%",background:"#08070a",border:"1px solid rgba(255,255,255,0.2)",padding:"9px 12px",color:"#f4f2ee",fontSize:"12px",outline:"none"}})
    ]}),
    mode==="repos"?(0,C.jsx)("div",{style:{display:"grid",gap:"10px"},children:items.map(it=>(0,C.jsxs)("article",{style:{border:"1px solid rgba(255,255,255,0.12)",background:"rgba(14,13,18,0.92)",padding:"14px 16px",display:"grid",gap:"7px"},children:[
      (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:"8px"},children:[
        (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"8px",fontSize:"11px",letterSpacing:"0.06em"},children:[
          (0,C.jsx)("span",{style:{color:"#e2ff3f",fontWeight:700},children:`#${String(it.rank).padStart(3,"0")}`}),
          (0,C.jsx)("span",{style:{color:"#f4f2ee",fontSize:"14px",fontWeight:600,letterSpacing:"0.02em",textTransform:"none"},children:it.repo}),
          (0,C.jsx)("span",{style:{border:"1px solid rgba(255,255,255,0.16)",padding:"1px 6px",color:"#a5a09a",fontSize:"10px"},children:`${it.tier} · TCS ${it.tcs}`}),
          it.stars>0?(0,C.jsx)("span",{style:{color:"#e2ff3f",fontSize:"10px"},children:`${it.stars}*`}):null,
          (0,C.jsx)("span",{style:{color:"#8e8882",fontSize:"10px"},children:`${it.lang} · ${it.commits}c · ${it.files}f`})
        ]}),
        (0,C.jsx)("a",{href:it.url,target:"_blank",rel:"noopener noreferrer",style:{border:"1px solid rgba(255,255,255,0.25)",padding:"3px 8px",fontSize:"10px",color:"#f4f2ee",letterSpacing:"0.08em",textDecoration:"none"},children:"GITHUB ↗"})
      ]}),
      it.tag?(0,C.jsx)("div",{style:{color:"#67e8f9",fontSize:"11px",letterSpacing:"0.04em"},children:it.tag}):null,
      (0,C.jsx)("p",{className:"font-body",style:{color:"#d0cdc6",fontSize:"13px",lineHeight:1.5,textTransform:"none",margin:0},children:it.desc}),
      it.stack.length>0?(0,C.jsx)("div",{style:{display:"flex",flexWrap:"wrap",gap:"5px",marginTop:"2px"},children:it.stack.map(st=>(0,C.jsx)("span",{style:{border:"1px solid rgba(255,255,255,0.1)",padding:"1px 6px",fontSize:"10px",color:"#8e8882"},children:st},st))}):null
    ]},it.repo))}):(0,C.jsx)("div",{style:{display:"grid",gap:"8px"},children:items.map(pr=>(0,C.jsxs)("div",{style:{border:"1px solid rgba(255,255,255,0.12)",background:"rgba(14,13,18,0.92)",padding:"12px 15px",display:"grid",gap:"5px"},children:[
      (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",justifyContent:"space-between",alignItems:"center",gap:"8px"},children:[
        (0,C.jsxs)("div",{style:{display:"flex",flexWrap:"wrap",alignItems:"center",gap:"8px",fontSize:"11px"},children:[
          (0,C.jsx)("span",{style:{color:pr.status==="MERGED"?"#e2ff3f":pr.status==="OPEN"?"#67e8f9":"#a5a09a",fontWeight:700},children:`[${pr.status}]`}),
          (0,C.jsx)("span",{style:{color:"#f4f2ee",fontWeight:600,textTransform:"none"},children:`${pr.repo} #${pr.num}`}),
          pr.stars>0?(0,C.jsx)("span",{style:{color:"#e2ff3f",fontSize:"10px"},children:`${(pr.stars/1000).toFixed(1)}k*`}):null,
          pr.lang?(0,C.jsx)("span",{style:{color:"#8e8882",fontSize:"10px"},children:pr.lang}):null
        ]}),
        (0,C.jsx)("a",{href:pr.url,target:"_blank",rel:"noopener noreferrer",style:{border:"1px solid rgba(255,255,255,0.25)",padding:"2px 7px",fontSize:"10px",color:"#f4f2ee",letterSpacing:"0.08em",textDecoration:"none"},children:"PR ↗"})
      ]}),
      (0,C.jsx)("div",{className:"font-body",style:{color:"#cfccc6",fontSize:"13px",lineHeight:1.45,textTransform:"none"},children:pr.title})
    ]},`${pr.repo}#${pr.num}`))})
  ]});
}
function k(e){let n=t[e.index],{headline:r,line:i,live:a,tags:o=[]}=s[n.id],st=Z3[n.id],c=Math.max(1,f(e.index).length),l=Array.from({length:c-1},(e,t)=>t+1),isAll=n.id==="all-117";return(0,C.jsx)(b,{...e,back:!1,overlay:(0,C.jsx)(u,{}),children:(0,C.jsxs)("article",{className:"flex flex-col px-5 pt-28 pb-40",...p("page"),children:[(0,C.jsx)(O,{}),(0,C.jsx)("h1",{className:`${d} mt-[72px]`,...p("title"),children:r??n.title}),(0,C.jsx)(x,{className:"mt-[48px]",index:e.index,ratio:"16:9",slot:0}),(0,C.jsx)("p",{className:`${D} mt-[40px]`,...p("text"),children:i}),(0,C.jsx)(MobileStory,{story:st,notes:st?.notes}),(0,C.jsx)("div",{className:"mt-[40px]",children:(0,C.jsx)(g,{index:e.index,stacked:!0})}),a||o.length>0?(0,C.jsx)("div",{className:"mt-10",children:(0,C.jsx)(h,{live:a,tags:o})}):(0,C.jsx)("span",{hidden:!0,...p("meta")}),isAll?(0,C.jsx)("div",{className:"mt-[48px]",children:(0,C.jsx)(All117Catalog,{})}):null,l.map((t,idx)=>(0,C.jsx)(x,{className:idx===0?"mt-[72px]":"mt-[48px]",index:e.index,ratio:"16:9",slot:t},t)),(0,C.jsx)(_,{className:"mt-[120px]"}),(0,C.jsx)(m,{className:"mt-[80px]",index:e.index})]})})}
var A=[{ratio:"16:9",still:!0},{ratio:"16:10",still:!0}];
function j(e){return E()?(0,C.jsx)(k,{...e}):(0,C.jsx)(M,{...e})}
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
    let el=rightRef.current?.querySelector(`[data-slide="${idx}"]`);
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
