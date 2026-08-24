#!/bin/bash
# Grade a built page.  Usage: run-audit.sh <file.html|url> [audit|diagnose]
set -e
D="$(cd "$(dirname "$0")" && pwd)"
T="$1"; M="${2:-audit}"
# ---- round counter. Prose said "three audit rounds maximum" and two runs did 8 and 16. ----
GL_ROUND_FILE="$(dirname "$(cd "$(dirname "$T")" 2>/dev/null && pwd)/$(basename "$T")")/.gl-audit-round"
GL_AUDIT_ROUND=$(( $(cat "$GL_ROUND_FILE" 2>/dev/null || echo 0) + 1 ))
echo "$GL_AUDIT_ROUND" > "$GL_ROUND_FILE" 2>/dev/null
export GL_AUDIT_ROUND
[ -z "$T" ] && { echo "usage: run-audit.sh <file.html|url> [audit|diagnose]"; exit 1; }

# find playwright-core (install once into a stable cache if missing)
RIG="${GL_RIG:-$HOME/.gl-rig}"
if [ ! -d "$RIG/node_modules/playwright-core" ]; then
  mkdir -p "$RIG"; (cd "$RIG" && npm i --silent playwright-core >/dev/null 2>&1) || true
fi
# find a chromium
CH="${GL_CHROME:-$(ls -d "$HOME"/Library/Caches/ms-playwright/chromium-*/chrome-mac*/*.app/Contents/MacOS/* 2>/dev/null | head -1)}"
[ -z "$CH" ] && CH="$(ls -d /Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome 2>/dev/null | head -1)"
[ -z "$CH" ] && { echo "no chromium found — set GL_CHROME"; exit 1; }

NODE_PATH="$RIG/node_modules" node -e '
const {chromium}=require("playwright-core"), fs=require("fs"), path=require("path");
/* THE ROUND GOVERNOR — mechanical, not advisory.
   The old governor PRINTED "SHIP IT" at round 7 and then handed over the full failure
   list anyway. A run read that and audited to round 11 — eleven rounds against a stated
   budget of three, on a build the operator needed in twenty minutes. Telling a build to
   stop while still handing it a to-do list does not work. Past the budget the audit
   stops supplying fuel: the three worst failures, the frames, and nothing else. */
const _ROUND = parseInt(process.env.GL_AUDIT_ROUND || "1", 10);
const _MINS  = parseInt(process.env.GL_ELAPSED || "0", 10);
/* Past the budget the audit stops being a to-do list. A run that is already at twenty
   minutes does not need thirteen more things to fix; it needs the three that a viewer
   would actually see, and then to ship. */
const _SPENT = _ROUND >= 6 || _MINS >= 20;
const _log = console.log; let _shown = 0;
console.log = function(){
  const line = Array.from(arguments).join(" ");
  if (_SPENT){
    if (/^\s*warn\s/.test(line)) return;
    if (/^\s*FAIL\s/.test(line)){ if (++_shown > 3) return; }
  }
  return _log.apply(console, arguments);
};
(async()=>{
  const [,target,mode,dir,exe]=process.argv;
  const b=await chromium.launch({executablePath:exe});
  const p=await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on("pageerror",e=>errs.push(String(e.message).slice(0,90)));
  await p.goto(target.startsWith("http")?target:"file://"+path.resolve(target),{waitUntil:"domcontentloaded",timeout:40000});
  await p.waitForTimeout(2000);
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight)); await p.waitForTimeout(1200);
  await p.evaluate(()=>scrollTo(0,0)); await p.mouse.move(640,450); await p.waitForTimeout(600);
  await p.evaluate(m=>globalThis.__GL_MODE=m, mode);
  let fails=0, warns=0, treatPair=null;
  for(const f of ["selfcheck.js","floors.js"]){
    let code; try{ code=fs.readFileSync(path.join(dir,f),"utf8").replace(/;\s*$/,""); }catch{ continue; }
    try{
      const r=await p.evaluate(code);
      if(r&&r.failures){ r.failures.forEach(x=>console.log("  FAIL  "+x)); fails+=r.failures.length; }
      if(r&&r.warnings){ r.warnings.forEach(x=>console.log("  warn  "+x)); warns+=r.warnings.length; }
    }catch(e){
      console.log("\n  ################################################################");
      console.log("  #  "+f+" THREW — THE CHECKS DID NOT RUN.");
      console.log("  #  "+String(e.message).slice(0,140));
      console.log("  #  A low failure count here means NOTHING. Fix this before reading");
      console.log("  #  anything else in this report.");
      console.log("  ################################################################\n");
      fails += 999;
    }
  }
  // ---- scroll walk: fill profile. A static screenshot cannot see a thin middle. ----
  if(mode==="audit"){
    const H=await p.evaluate(()=>document.body.scrollHeight);
    // Sample every HALF VIEWPORT, never a fixed count — consecutive snapshots must
    // overlap heavily or the diff has nothing to compare and a taller page scores LOWER.
    const N=Math.max(12, Math.min(40, Math.ceil((H-860)/430)+1));
    const prof=[], motion=[], settled=[];
    for(let i=0;i<N;i++){
      const y=Math.round(i*(H-860)/(N-1));
      await p.evaluate(v=>scrollTo(0,v),y); await p.waitForTimeout(550);
      const settle = await p.evaluate(()=>{
        let faint=0,tot=0,worst=1,wt="";
        document.querySelectorAll("h1,h2,h3,p,img,li,figure,section").forEach(e=>{
          const b=e.getBoundingClientRect();
          if(b.bottom<40||b.top>innerHeight-40||b.width<60||b.height<20) return;
          tot++;
          let o=1,n=e;
          while(n&&n!==document.body){o*=parseFloat(getComputedStyle(n).opacity||1);n=n.parentElement;}
          if(o<0.6){faint++; if(o<worst){worst=o;wt=(e.textContent||e.tagName).trim().slice(0,24);}}
        });
        return {faint,tot,worst:+worst.toFixed(2),wt};
      });
      settled.push([y,settle]);
      const mo = await p.evaluate(()=>{
        const o={};
        const ALL=[document.body,document.documentElement].concat([...document.querySelectorAll("img,video,h1,h2,h3,p,section,figure,div,span,li")]);
        ALL.forEach((e,i)=>{
          if(i>320) return; const r=e.getBoundingClientRect();
          if(i>1 && (r.bottom<-160||r.top>innerHeight+160||r.width<8||r.height<8)) return;
          const c=getComputedStyle(e);
          o[i]=[c.transform,c.opacity,c.filter,Math.round(r.width),Math.round(r.height),c.backgroundPosition+c.backgroundImage+c.backgroundColor,c.clipPath,c.letterSpacing];
        });
        return o;
      });
      motion.push(mo);
      prof.push([y, await p.evaluate(()=>{
        let ink=0, biggest=0; const vh=innerHeight, vw=innerWidth;
        const COLS=48, ROWS=30, grid=new Uint8Array(COLS*ROWS);
        for(const e of document.querySelectorAll("img,video,h1,h2,h3,p,li,button,a,svg,figure")){
          const r=e.getBoundingClientRect();
          if(r.bottom<0||r.top>vh||r.width<4||r.height<4) continue;
          if(getComputedStyle(e).opacity==="0") continue;
          const w=Math.min(r.right,vw)-Math.max(r.left,0), h=Math.min(r.bottom,vh)-Math.max(r.top,0);
          if(w>0&&h>0){ ink+=w*h; if(w*h>biggest) biggest=w*h;
            const c0=Math.max(0,Math.floor(Math.max(r.left,0)/vw*COLS));
            const c1=Math.min(COLS-1,Math.floor((Math.min(r.right,vw)-1)/vw*COLS));
            const q0=Math.max(0,Math.floor(Math.max(r.top,0)/vh*ROWS));
            const q1=Math.min(ROWS-1,Math.floor((Math.min(r.bottom,vh)-1)/vh*ROWS));
            for(let rr=q0;rr<=q1;rr++) for(let cc=c0;cc<=c1;cc++) grid[rr*COLS+cc]=1;
          }
        }
        // largest ALL-EMPTY rectangle. A build shipped a screen that was three quarters
        // bare ground because the breathe check asked for space and nothing measured how
        // much. Ink percentage cannot see it: scattered ink and one dead half score alike.
        const hgt=new Int32Array(COLS); let best=0;
        for(let rr=0;rr<ROWS;rr++){
          for(let cc=0;cc<COLS;cc++) hgt[cc] = grid[rr*COLS+cc] ? 0 : hgt[cc]+1;
          const st=[];
          for(let cc=0;cc<=COLS;cc++){
            const cur = cc===COLS ? 0 : hgt[cc];
            while(st.length && hgt[st[st.length-1]] >= cur){
              const top=st.pop();
              const left = st.length ? st[st.length-1]+1 : 0;
              const area = hgt[top] * (cc-left);
              if(area>best) best=area;
            }
            st.push(cc);
          }
        }
        return [Math.min(100,Math.round(ink/(vw*vh)*100)), Math.round(biggest/(vw*vh)*100),
                Math.round(best/(COLS*ROWS)*100)];
      })]);
    }
    const thin=prof.filter(([,f])=>f[0]<25 && f[1]<12);
    console.log("\n  fill profile (scrollY : %)");
    prof.forEach(([y,f])=>console.log(`   ${String(y).padStart(5)} : ${String(f[0]).padStart(3)}%  ${"\u2588".repeat(Math.round(f[0]/5))}${f[2]>38?`   <- ${f[2]}% EMPTY RECT`:(f[0]<26&&f[1]>=14?"   <- quiet moment":"")}`));
    if(thin.length>Math.max(2,Math.round(N*0.18))){ console.log(`  FAIL  fill · ${thin.length}/${N} samples are HOLES — under 25% ink with nothing large in them. This is different from a deliberate quiet screen (one big element, lots of space), which the page SHOULD have.`); fails++; }

    // ---- content must BE THERE when you stop scrolling. Visible is the base state. ----
    {
      const bad = settled.filter(([,s]) => s.tot >= 3 && s.faint / s.tot > 0.5);
      const settleFloor = Math.max(2, Math.round(settled.length * 0.08));
      console.log("\n  settled visibility (after 550ms at rest)");
      settled.forEach(([y,s]) => {
        const pct = s.tot ? Math.round(s.faint/s.tot*100) : 0;
        console.log(`   ${String(y).padStart(5)} : ${String(s.faint).padStart(2)}/${String(s.tot).padStart(2)} faint  worst ${s.worst}  ${"\u2588".repeat(Math.round(pct/5))} ${s.wt}`);
      });
      if(bad.length > settleFloor){
        console.log(`  FAIL  settle · ${bad.length}/${settled.length} scroll positions (floor ${settleFloor}) where MOST content is still under 0.6 opacity at rest — you scroll to a section and it is not there. A reveal that has not fired, or a view() range that leaves elements parked at their start state. VISIBLE IS THE BASE STATE: animate FROM visible, or make the reveal complete well before the element reaches centre screen.`);
        fails++;
      }
    }

    // ---- THE PAGE MUST BREATHE - BUT QUIET IS NOT BLANK ----
    // This check used to ask for "one line of type alone on a field with ENORMOUS negative
    // space" and set the bar at a biggest-element of 5% of the viewport. A run obeyed it
    // literally and shipped a screen that was three quarters bare ground with a headline
    // adrift in it. The operator called it "big, empty, pointless space". A quiet screen is
    // COMPOSED: the type is large enough to hold the frame by itself. Space is the setting,
    // not the subject. So a quiet moment now has to EARN the name - one commanding element,
    // not one small one - and any screen with a dead region this big fails outright.
    {
      /* WHERE the quiet screen lands is a decision for the page, not for this check. Asking
         only for one quiet screen put one at section two in every build measured — a
         bookshop and a taqueria arrived at the same shape, because position two is
         the cheapest place to satisfy the requirement. A pause belongs where the story
         turns, which is never the second thing a reader sees. So an early lull does not
         count toward the requirement; it is simply not the beat being asked for. */
      const H = prof.length ? prof[prof.length-1][0] : 1;
      const isQuiet = f => f[0] < 26 && f[1] >= 14 && f[2] <= 52;
      const quiet    = prof.filter(([y,f]) => isQuiet(f) && y > H * 0.28);
      const tooEarly = prof.filter(([y,f]) => isQuiet(f) && y <= H * 0.28);
      const voids = prof.filter(([,f]) => f[2] > 38);
      const gulfs = prof.filter(([,f]) => f[2] > 52);
      const runts = prof.filter(([,f]) => f[0] < 26 && f[1] < 14);

      if(gulfs.length){
        console.log(`\n  FAIL  void · ${gulfs.length} screen(s) are more than half one empty rectangle at y=${gulfs.map(q=>q[0]).join(", ")} (worst ${Math.max(...gulfs.map(q=>q[1][2]))}%). That is not negative space, it is a gap. Either the type is too small for the frame it sits in, or a grid column has nothing in it. Scale the element up until it commands the screen, or close the column.`);
        fails++;
      }
      if(voids.length > 1){
        console.log(`\n  FAIL  void · ${voids.length} screens carry an empty rectangle over 38% of the frame (y=${voids.map(q=>q[0]).join(", ")}). ONE composed quiet screen is the reward for a dense page. Several is a page that ran out of material and spread what it had.`);
        fails++;
      }
      if(runts.length){
        console.log(`\n  FAIL  breathe · ${runts.length} screen(s) at y=${runts.map(q=>q[0]).join(", ")} are near-empty with nothing big enough to carry them (biggest element under 14% of the viewport). A quiet screen needs ONE element at display scale - type set large enough to fill the frame optically, or a single photograph held whole. Small type in a large emptiness reads as a mistake, not a pause.`);
        fails++;
      }
      if(quiet.length === 0 && tooEarly.length && !runts.length){
        console.log(`\n  FAIL  breathe · the only quiet screen is at y=${tooEarly[0][0]}, in the first quarter of the page. A pause that early reads as the page having nothing to say yet. Put the quiet beat where the story turns — past the halfway mark, after the reader has been given something to feel — and let this early screen do ordinary work.`);
        fails++;
      } else if(quiet.length === 0 && !runts.length){
        console.log(`\n  FAIL  breathe · the page never stops talking. Every one of ${N} screens is at least 26% full. Give it ONE quiet moment: a single line of display type set LARGE - occupying a real share of the frame, not floating in it - or one photograph held whole, with generous space around it. That screen is usually the emotional peak of the whole performance.`);
        fails++;
      } else if(quiet.length){
        console.log(`\n  breathe · ${quiet.length} composed quiet moment(s) at y=${quiet.map(q=>q[0]).join(", ")}`);
      }
    }

    // ---- WHAT THE TREATMENT COSTS THE PHOTOGRAPH ----
    // Shoot the biggest picture on the page twice: as it ships, and with the wash off.
    // The difference is what the readability treatment is charging the photography.
    {
      await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(350);
      const box = await p.evaluate(()=>{
        const best=[...document.querySelectorAll("section img")]
          .map(e=>({e,r:e.getBoundingClientRect()}))
          .filter(x=>x.r.width>300&&x.r.height>220&&x.r.top<innerHeight&&x.r.bottom>60)
          .sort((a,b)=>b.r.width*b.r.height-a.r.width*a.r.height)[0];
        if(!best) return null;
        const r=best.r;
        let x0=Math.max(0,r.left), x1=Math.min(innerWidth,r.right);
        // Darkening BEHIND the type is the treatment doing its job. What must survive is
        // the rest of the picture, so the copy block is excluded before measuring.
        const copy=document.querySelector(".gl-hero-copy,.gl-band > *:not(img)");
        if(copy){
          const c=copy.getBoundingClientRect();
          if(c.right < x1 - 120) x0 = Math.max(x0, c.right + 24);
          else if(c.left > x0 + 120) x1 = Math.min(x1, c.left - 24);
        }
        const y0=Math.max(70,r.top), y1=Math.min(innerHeight,r.bottom);
        if(x1-x0 < 120 || y1-y0 < 120) return null;
        return {x:Math.round(x0), y:Math.round(y0),
                width:Math.round(x1-x0), height:Math.round(y1-y0)};
      });
      if(box && box.width>120 && box.height>120){
        const od=path.dirname(path.resolve(target.startsWith("http")?"audit.html":target));
        const A=path.join(od,"_treat-dressed.png"), B=path.join(od,"_treat-bare.png");
        await p.screenshot({path:A, clip:box});
        await p.evaluate(()=>{
          document.querySelectorAll(".gl-hero,.gl-band,.gl-hold").forEach(s=>s.style.setProperty("--gl-scrim","0"));
          document.querySelectorAll(".gl-hero-copy").forEach(s=>s.style.setProperty("--gl-plate","0"));
          document.querySelectorAll(".gl-lume,.gl-grain").forEach(s=>{ s.style.filter="none"; });
        });
        await p.waitForTimeout(180);
        await p.screenshot({path:B, clip:box});
        treatPair=[A,B];
        await p.evaluate(()=>{
          document.querySelectorAll(".gl-hero,.gl-band,.gl-hold").forEach(s=>s.style.removeProperty("--gl-scrim"));
          document.querySelectorAll(".gl-hero-copy").forEach(s=>s.style.removeProperty("--gl-plate"));
        });
        await p.waitForTimeout(120);
      }
    }

    // ---- CONTRAST, ON THE COMPOSITED PIXEL ----
    // The DOM walk in floors.js cannot see a scrim painted on ::after, so a correctly
    // scrimmed hero reads as white-on-white. Judge what the SCREEN shows: screenshot the
    // element, mask out pixels close to the text colour, and measure what is left.
    {
      await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(400);
      const cands = await p.evaluate(()=>{
        const out=[];
        document.querySelectorAll("h1,h2,h3,p,a,li,span,cite,strong").forEach((e,i)=>{
          if(e.children.length) return;
          const t=(e.textContent||"").trim(); if(t.length<4) return;
          const r=e.getBoundingClientRect();
          if(r.width<40||r.height<10||r.height>320) return;
          if(r.top<-200||r.top>document.body.scrollHeight) return;
          const c=getComputedStyle(e);
          if(parseFloat(c.opacity)<0.15) return;
          const pos=c.position;
          const sticky = (pos==="sticky"||pos==="fixed") || !!e.closest("header,nav");
          out.push({i, sticky, y:Math.round(r.top+window.scrollY), h:Math.round(r.height),
                    x:Math.round(r.left), w:Math.round(r.width),
                    col:c.color, txt:t.slice(0,20),
                    sec:(e.closest("section,header,footer")||{}).className||""});
        });
        return out.slice(0,220);
      });
      const srgb=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};
      const L=(r,g,b)=>.2126*srgb(r)+.7152*srgb(g)+.0722*srgb(b);
      const parse=c=>{const m=(c||"").match(/[\d.]+/g);return m?[+m[0],+m[1],+m[2]]:null};
      const bad=[]; const seen=new Set();
      const PAGE = await p.evaluate(()=>document.body.scrollHeight);
      const jobs = [];
      for(const el of cands){
        const key=el.txt+el.y; if(seen.has(key)) continue; seen.add(key);
        if(el.sticky){                       // rides the whole page — sample it at depth
          for(const f of [0.15,0.4,0.65,0.9]) jobs.push({el, at:Math.round(f*(PAGE-900))});
        } else jobs.push({el, at:Math.max(0, el.y-300)});
      }
      for(const {el, at} of jobs){
        const fg=parse(el.col); if(!fg) continue;
        await p.evaluate(y=>scrollTo(0,y), at);
        await p.waitForTimeout(110);
        const box=await p.evaluate(i=>{
          const e=document.querySelectorAll("h1,h2,h3,p,a,li,span,cite,strong")[i];
          if(!e) return null; const r=e.getBoundingClientRect();
          if(r.bottom<0||r.top>innerHeight) return null;
          return {x:Math.max(0,Math.round(r.left)), y:Math.max(0,Math.round(r.top)),
                  w:Math.min(Math.round(r.width),innerWidth-Math.max(0,Math.round(r.left))),
                  h:Math.min(Math.round(r.height),innerHeight-Math.max(0,Math.round(r.top)))};
        }, el.i);
        if(!box||box.w<8||box.h<6) continue;
        let buf; try{ buf=await p.screenshot({clip:box}); }catch(e){ continue; }
        const png=require("zlib"), PNG=null;
        // decode via the browser: cheaper than adding a png lib
        const b64=buf.toString("base64");
        const stat=await p.evaluate(async d=>{
          const im=new Image(); im.src="data:image/png;base64,"+d;
          await im.decode();
          const c=document.createElement("canvas"); c.width=im.width; c.height=im.height;
          const g=c.getContext("2d",{willReadFrequently:true}); g.drawImage(im,0,0);
          return Array.from(g.getImageData(0,0,c.width,c.height).data);
        }, b64);
        const fl=L(fg[0],fg[1],fg[2]);
        let sum=0,n=0;
        for(let k=0;k<stat.length;k+=4){
          const l=L(stat[k],stat[k+1],stat[k+2]);
          if(Math.abs(l-fl)<0.06) continue;      // that pixel is the glyph, not the ground
          sum+=l; n++;
        }
        if(n<12) continue;
        const bl=sum/n;
        // BUSY GROUND. An operator reported nav lettering "just not visible over that wood
        // grain" on a page whose contrast RATIO was fine. Text over a high-frequency ground
        // is hard to read regardless of mean luminance. Measure the spread, not just the mean.
        let v=0, m=0;
        for(let k=0;k<stat.length;k+=4){
          const l=L(stat[k],stat[k+1],stat[k+2]);
          if(Math.abs(l-fl)<0.06) continue;
          v+=(l-bl)*(l-bl); m++;
        }
        const sd = m ? Math.sqrt(v/m) : 0;
        const ratio=(Math.max(fl,bl)+.05)/(Math.min(fl,bl)+.05);
        const big=el.h>=30;
        if(sd > 0.16 && ratio < 7){
          const sid=String(el.sec).trim().split(/\s+/)[0]||"";
          const tag=`"${el.txt}" on a BUSY ground (spread ${sd.toFixed(2)}, ratio ${ratio.toFixed(1)}:1)${el.sticky?" (sticky, at y="+at+")":""}${sid?" in "+sid:""}`;
          if(!bad.includes(tag)) bad.push(tag);
          continue;
        }
        if(ratio < (big?3:4.5)){
          const sid=String(el.sec).trim().split(/\s+/)[0]||"";
          const tag=`"${el.txt}" ${ratio.toFixed(1)}:1${el.sticky?" (sticky, at y="+at+")":""}${sid?" in "+sid:""}`;
          if(!bad.includes(tag)) bad.push(tag);
        }
      }
      if(bad.length){
        console.log(`\n  FAIL  contrast(pixel) · ${bad.length} text run(s) that are hard to read on the RENDERED PIXELS — this sees scrims, photographs and TEXTURE: ${bad.slice(0,6).join(" · ")}`);
        console.log(`        A "BUSY ground" failure means the ratio is fine but the background is high-frequency (wood grain, foliage, brick). Put a scrim, a solid plate or a blur behind the text — raising the colour contrast alone will not fix it.`);
        fails++;
      } else {
        console.log("\n  contrast(pixel) · all sampled text clears AA against what is actually behind it");
      }
      await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(250);
    }

    // ---- SECTION HEADINGS MUST CLEAR THE MASTHEAD ----
    // Content scrolling PAST an opaque bar is normal. The defect is a section whose heading
    // comes to REST underneath it - no scroll-padding, no top padding clear of the bar - so
    // an anchor jump or a natural stop hides the title. Measure that, not mere overlap.
    {
      const bar = await p.evaluate(()=>{
        const e=[...document.querySelectorAll("header,nav,div")].find(x=>{
          const c=getComputedStyle(x), r=x.getBoundingClientRect();
          return (c.position==="fixed"||c.position==="sticky") && r.top<=2 && r.height>30
                 && r.height<170 && r.width>innerWidth*0.8
                 && (c.backgroundColor!=="rgba(0, 0, 0, 0)" || c.backdropFilter!=="none");});
        return e ? Math.round(e.getBoundingClientRect().height) : 0;
      });
      if(bar){
        const tops = await p.evaluate(()=>[...document.querySelectorAll("section")]
          .map(s=>({y: Math.round(window.scrollY + s.getBoundingClientRect().top)})));
        let hidden=0, worst=null;
        for(const t of tops){
          await p.evaluate(v=>scrollTo(0,v), t.y); await p.waitForTimeout(150);
          const r = await p.evaluate(barH=>{
            const s=[...document.querySelectorAll("section")]
              .find(x=>Math.abs(x.getBoundingClientRect().top)<6);
            if(!s) return null;
            const h=s.querySelector("h1,h2,h3"); if(!h) return null;
            const hr=h.getBoundingClientRect();
            if(hr.top >= barH-2) return null;
            return {t:(h.textContent||"").trim().slice(0,26), under: Math.round(barH-hr.top)};
          }, bar);
          if(r){ hidden++; if(!worst||r.under>worst.under) worst=r; }
        }
        if(hidden>0){
          console.log(`\n  FAIL  masthead · ${hidden} section heading(s) come to rest UNDER the ${bar}px opaque bar - worst: "${worst.t}" hidden by ${worst.under}px. Set scroll-padding-top on :root and give every section top padding that clears the bar (the kit does this with .gl-s). An anchor jump or a natural stop hides the title.`);
          fails++;
        }
        await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(200);
      }
    }

    // ---- A PIN MUST EARN ITS HOLD ----
    // Taking the scroll away is the most expensive thing a page can do. It is not enough that
    // something drifts while you are held there — a reader who is stopped expects an EVENT.
    // An operator described a 1.8-screen pin as "a missed opportunity for a sweeping colour or
    // a camera push" even though things were technically moving. So measure MAGNITUDE, not
    // whether anything changed at all.
    {
      const pins = await p.evaluate(()=>[...document.querySelectorAll("*")]
        .filter(e=>{
          const c=getComputedStyle(e), r=e.getBoundingClientRect();
          if(c.position!=="sticky") return false;
          // the MASTHEAD is sticky too — a short bar pinned to the top of the page is
          // navigation, not a narrative hold. Excluding it stopped a 13.5-screen phantom pin.
          if(r.height<170 && r.width>innerWidth*0.8) return false;
          if(e.parentElement===document.body||e.parentElement===document.documentElement) return false;
          return true;})
        .map(e=>{const pr=e.parentElement.getBoundingClientRect();
          return {top: Math.round(window.scrollY + pr.top), h: Math.round(pr.height),
                  label:(e.className||"").toString().slice(0,24)||e.tagName};})
        .filter(x=>x.h > innerHeight*1.15 && x.h < innerHeight*6));
      for(const pin of pins){
        let prev=null, peak=0, steps=10;
        for(let i=0;i<=steps;i++){
          await p.evaluate(v=>scrollTo(0,v), Math.round(pin.top + i*pin.h/steps));
          await p.waitForTimeout(300);
          const snap = await p.evaluate(()=>{
            const o={};
            document.querySelectorAll("img,h1,h2,h3,p,div,span,figure,video").forEach((e,i)=>{
              if(i>240) return; const r=e.getBoundingClientRect();
              if(r.bottom<0||r.top>innerHeight||r.width<20||r.height<20) return;
              const c=getComputedStyle(e);
              o[i]=[c.opacity, c.transform, c.filter, c.clipPath, Math.round(r.width), Math.round(r.height)];
            });
            return o;
          });
          if(prev){
            let big=0;
            for(const k in snap){ const A=prev[k], C=snap[k]; if(!A) continue;
              let notable=0;
              if(Math.abs(+A[0]-+C[0]) > 0.15) notable=1;                 // a real fade
              if(A[2]!==C[2]) notable=1;                                   // a filter/colour shift
              if(A[3]!==C[3]) notable=1;                                   // a clip/wipe
              if(Math.abs(A[4]-C[4]) > A[4]*0.06 || Math.abs(A[5]-C[5]) > A[5]*0.06) notable=1;  // >6% scale
              if(A[1]!==C[1]){
                const na=(A[1].match(/-?\d+\.?\d*/g)||[]).map(Number);
                const nc=(C[1].match(/-?\d+\.?\d*/g)||[]).map(Number);
                let d=0; for(let j=0;j<Math.min(na.length,nc.length);j++) d=Math.max(d, Math.abs(na[j]-nc[j]));
                if(d > 24) notable=1;                                      // a real move, not a 2px drift
              }
              big += notable;
            }
            if(big > peak) peak = big;
          }
          prev=snap;
        }
        const screens=(pin.h/860).toFixed(1);
        console.log(`\n  pin "${pin.label}" holds ${screens} screens · peak event = ${peak} element(s) changing substantially`);
        if(peak < 3){
          console.log(`  FAIL  pin · a ${screens}-screen hold whose biggest moment moves only ${peak} element(s) meaningfully. Subtle drift is not a payoff. Taking the scroll away is the most expensive move on the page — spend it on a real EVENT (colour sweeping across the frame, the camera pushing in, a crossfade between two images, a number landing) — or release the pin and let it ADVANCE.`);
          fails++;
        }
      }
    }

    // ---- scroll-coupled motion. A page that does not change as you scroll is a brochure. ----
    let tx=0,op=0,sz=0,fl=0,bg=0,cp=0,ls=0; const liveAt=[];
    for(let i=1;i<motion.length;i++){
      const a=motion[i-1], c=motion[i]; let n=0;
      for(const k in c){ const A=a[k],C=c[k]; if(!A) continue;
        if(A[0]!==C[0]){tx++;n++;}
        if(Math.abs(+A[1]-+C[1])>0.02){op++;n++;}
        if(A[2]!==C[2]){fl++;n++;}
        if(Math.abs(A[3]-C[3])>2||Math.abs(A[4]-C[4])>2){sz++;n++;}
        if(A[5]!==C[5]){bg++;n++;}
        if(A[6]!==C[6]){cp++;n++;}
        if(A[7]!==C[7]){ls++;n++;}
      }
      liveAt.push(n);
    }
    const total=tx+op+sz+fl+bg+cp+ls;
    const deadSamples=liveAt.filter(n=>n<3).length;
    console.log("\n  scroll-coupled motion");
    console.log(`   transform ${tx} · opacity ${op} · scale ${sz} · filter ${fl} · ground ${bg} · clip ${cp} · tracking ${ls}`);
    console.log(`   total property changes across the scroll: ${total}`);
    console.log(`   dead stretches (under 3 changes): ${deadSamples}/${liveAt.length}`);
    const st = await p.evaluate(()=>({
      sticky:[...document.querySelectorAll("*")].filter(e=>getComputedStyle(e).position==="sticky").length,
      timeline:[...document.querySelectorAll("*")].filter(e=>{const t=getComputedStyle(e).animationTimeline;return t&&t!=="auto"&&t!=="none";}).length
    }));
    console.log(`   sticky elements ${st.sticky} · scroll-timeline elements ${st.timeline}`);
    const perSample = total / Math.max(1, liveAt.length);
    if(perSample < 6){ console.log(`  FAIL  motion · ${perSample.toFixed(1)} property changes per half-viewport of scroll (floor 6; ${total} total across ${liveAt.length} steps) — this is a brochure, not a scroll performance. ADVANCE means CONTINUOUS scroll-coupled motion inside ordinary flow, not a fade-in on entry. See 01-scroll-score.md.`); fails++; }
    if(deadSamples > Math.max(3, Math.round(liveAt.length*0.25))){ console.log(`  FAIL  motion · ${deadSamples}/${liveAt.length} stretches of scroll where almost nothing changes — the story stops.`); fails++; }
    const jsWeld = await p.evaluate(()=>{
      const h=document.documentElement.outerHTML;
      return /addEventListener/.test(h) && /scroll/.test(h)
          && /setProperty/.test(h) && /requestAnimationFrame/.test(h);
    });
    if(st.sticky===0 && st.timeline===0 && !jsWeld){ console.log(`  FAIL  motion · nothing is welded to scroll position — no sticky, no animation-timeline, and no scroll loop writing a CSS custom property. Every reveal is a one-shot fade.`); fails++; }
    else if(st.sticky===0 && st.timeline===0){ console.log(`   welded via a JS scroll loop writing custom properties (GL runtime)`); }
  }
  if(errs.length) console.log("  page error: "+errs[0]);
  // ---- ALWAYS hand back a picture. The audit reads properties; only your eyes read
  // the page. Two runs took zero screenshots and shipped a clipped hero and ghost digits.
  try{
    const os2 = require("os"), fs2 = require("fs"), pth = require("path");
    const dir = pth.dirname(pth.resolve(target.startsWith("http") ? "audit" : target));
    const H2 = await p.evaluate(()=>document.body.scrollHeight);
    const shots = [];
    for(let i=0;i<6;i++){
      await p.evaluate(v=>scrollTo(0,v), Math.round(i*(H2-900)/5));
      await p.waitForTimeout(500);
      const f = pth.join(dir, `_audit-frame-${i}.png`);
      await p.screenshot({path:f}); shots.push(f);
    }
    console.log(`\n  EYES · ${shots.length} frames written next to the file:`);
    console.log(`    ${pth.join(dir,"_audit-frame-0.png")} ... -5.png`);
    console.log("    OPEN THEM. The audit reads properties; only your eyes catch a clipped heading,");
    console.log("    a squashed photo, or type running under the masthead.");
  }catch(e){ console.log("  (filmstrip skipped: "+String(e.message).slice(0,60)+")"); }

  // Did the imagery gate ever run? Every prose instruction today was skipped under
  // pressure; this one leaves a receipt so skipping it is visible rather than silent.
  try{
    const fs3=require("fs"), p3=require("path");
    const base=p3.dirname(p3.resolve(target.startsWith("http")?"audit":target));
    const found=[base, p3.join(base,"assets"), p3.join(base,"..","assets"), p3.join(base,"img")]
      .some(d=>{ try{ return fs3.existsSync(p3.join(d,".gl-harvest-pass")); }catch{ return false; } });
    if(!found){
      console.log("\n  ################################################################");
      console.log("  #  THE IMAGERY GATE NEVER PASSED.");
      console.log("  #  Run:  p1 harvest <assets-dir>");
      console.log("  #  It refuses a thin set (15 images, 3 at 1400px+) and prescribes");
      console.log("  #  how many SCREENS the page should be. A build that skipped it made");
      console.log("  #  13.6 screens from 10 images: 20% image area and two consecutive");
      console.log("  #  screens at 11% ink. Fixing that after the fact costs an hour.");
      console.log("  ################################################################");
      warns++;
    }
  }catch(e){}

  const round = _ROUND;
  console.log(`\n  ${fails} FAIL · ${warns} warn · mode=${mode} · AUDIT ROUND ${round}`);
  if(round >= 7){
    console.log("  ################################################################");
    console.log("  #  ROUND " + round + ". THE AUDIT IS DONE HELPING YOU.");
    console.log("  #  A build ignored the round-4 warning and ground to round 10.");
    console.log("  #  Rounds 5-7 found real bugs. Rounds 8-10 found nothing and cost");
    console.log("  #  three rounds guessing at one check. You are in that zone now.");
    console.log("  #  SHIP IT. Log what is unresolved in the manifest and stop.");
    console.log("  #  Anything still failing is worth less than the time to chase it.");
    console.log("  ################################################################");
  } else if(round >= 4){
    console.log("  ================================================================");
    console.log("  STOP AUDITING. This is round " + round + ". The budget is three.");
    console.log("  Two measured runs did 8 and 16 rounds and spent their whole second");
    console.log("  half grinding on the checker instead of the page. Fix ONLY what a");
    console.log("  viewer would see - clipped text, squashed photos, unreadable copy,");
    console.log("  a dead scroll - then SHIP. Warnings are paperwork. An operator gets");
    if(fails>0) console.log("  Round 1 is NOT that zone. A run audited ONCE, left 8 FAIL open -");
    if(fails>0) console.log("  washed-out photos, unreadable hero type, an empty screen - and shipped.");
    if(fails>0) console.log("  Every defect the operator named was already printed here.");
    console.log("  more from a page in 20 minutes they can refine with one prompt than");
    console.log("  from a perfect audit at minute 70 with the credits gone.");
    console.log("  ================================================================");
  }

  if(_MINS >= 20) console.log(`\n  >> ${_MINS} MINUTES SPENT. The budget is 20. Everything above that a viewer` +
    ` would not notice is now noise — fix what is visible on the screen and ship.`);
  if(fails>0) console.log(`  >> FIX ALL ${fails} IN ONE PASS, then re-run. Fix-one-and-rerun is what turns a 20-minute build into 70.`);
  if(fails>0) console.log(`  >> A FAILING CHECK USUALLY MEANS THIN MATERIAL, NOT BAD ARRANGEMENT.` +
    ` An image-area or resolution failure is solved by p1 fetch or their Instagram — never by` +
    ` backfilling the page with weak auto-crops to make a number move.`);
  if(fails>0) console.log(`  >> MEASURE BEFORE YOU CORRECT. For any image failure run` +
    ` "p1 img probe <file>" first and compute the fix. A build guessed at` +
    ` blown highlights three times and drove them from 15.7% to 26%.`);
  if(fails>0) console.log(`  >> Every failure above names its SECTION. Open that file. Do not grep.`);
  if(warns>0) console.log(fails>0
    ? `  >> warnings are paperwork — but you still have ${fails} FAIL. Do not ship on a failing round.`
    : `  >> warnings are paperwork, not pixels — fix what is cheap and ship.`);
  await b.close();
})();' "$T" "$M" "$D" "$CH"

# ---- WHAT THE TREATMENT COST THE PHOTOGRAPH --------------------------------
# The browser wrote the same crop twice, dressed and bare. Comparing them needs a
# PNG decoder, so it happens here rather than inside the node script.
OUTDIR="$(cd "$(dirname "$T")" 2>/dev/null && pwd)"
if [ -f "$OUTDIR/_treat-dressed.png" ] && [ -f "$OUTDIR/_treat-bare.png" ]; then
  python3 "$D/treatcost.py" "$OUTDIR/_treat-dressed.png" "$OUTDIR/_treat-bare.png"
  if [ $? -ne 0 ]; then
    echo "  >> That failure is not in the count above — it is measured after the page closes."
    echo "  >> It is still a failure, and on food it is the one that matters most."
  fi
  rm -f "$OUTDIR/_treat-dressed.png" "$OUTDIR/_treat-bare.png"
fi
