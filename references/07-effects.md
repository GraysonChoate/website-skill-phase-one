# EFFECTS LIBRARY (converted from VERSION 2026-08-20 · v8 — newest in this build: STEP 0 sight gate · BLD 05a · 35 checks · VER card · transform-containing-block trap · PROTECT · SHOW-NEVER-SEND)

## Contents

  - SYS-01 · Native CSS scroll timelines
  - SYS-02 · FLIP layout animation
  - SYS-03 · Spring physics vs easing
  - SYS-04 · View Transitions
  - SYS-05 · Speculation Rules
  - GL-01 · Raymarched SDF field
  - GL-02 · Dispersion glass
  - GL-03 · Displacement transition
  - GL-04 · Fluid cursor
  - GL-05 · GPGPU particles
  - GL-06 · Post-processing stack
  - GL-07 · Mesh distortion on scroll
  - GL-08 · Domain-warped field
  - GL-09 · Ordered dithering
  - DEP-01 · Multi-plane parallax
  - DEP-02 · Pointer-tilted panel
  - DEP-03 · Focus falloff carousel
  - REA-01 · Particle field with pointer wake
  - REA-02 · Velocity trail + magnetic control
  - REA-03 · Spotlight mask
  - TYP-01 · Character blur-stagger
  - TYP-02 · Line mask reveal
  - TYP-03 · Tracking open
  - TYP-04 · Weight response
  - TYP-05 · Text scramble
  - TYP-06 · Counter roll
  - TYP-07 · Velocity skew & settle
  - TYP-08 · Sticky set swap, opposing drift
  - TYP-09 · Velocity marquee
  - TYP-10 · Threshold dissolve
  - REV-01 · Gradient mask wipe
  - REV-02 · Aperture open
  - REV-03 · Proportional fill control
  - REV-04 · Sticky stacking cards
  - REV-05 · Progressive blur
  - PLT-01 · Animating height to auto
  - PLT-02 · Entry animations
  - PLT-03 · Native tooltips and menus
  - PLT-04 · Animatable gradients
  - PLT-05 · Component-level responsive
  - PLT-06 · Carousels that know where they are
  - IMG-01 · Feathered plate
  - IMG-02 · Shaped frame
  - IMG-03 · Duotone release
  - IMG-04 · Chromatic split
  - IMG-05 · Type-masked image
  - IMG-06 · Pointer image trail
  - AMB-01 · Animated film grain
  - AMB-02 · Aurora drift
  - AMB-03 · Dust motes with depth
  - AMB-04 · Breathing on idle
  - AMB-05 · Caustics
  - AMB-06 · Colour temperature drift
  - MAT-01 · Plaster / stucco
  - MAT-02 · Brick
  - MAT-03 · Wood
  - MAT-04 · Sand
  - MAT-05 · Hammered metal
  - MAT-06 · Concrete
  - The trap that produced two dead materials
  …and 20 more sections below


### SYS-01 · Native CSS scroll timelines

*browser-native, zero JS*

**What it does**

Binds a keyframe animation directly to scroll position with `animation-timeline: view()`. No JS, no rAF, no `IntersectionObserver` — and it runs **off the main thread**, so it physically cannot jank when your JS is busy.

**When to use it**

Reach for this **before** writing any scroll JS. It would replace a large share of the code in this library. Baseline in Chrome, Edge and Safari; Firefox behind a flag; wrap in `@supports` and it degrades to no animation.

**Watch the overflow gotcha in the code below** — an `overflow:hidden` ancestor silently freezes it, which cost an hour of this library's build.

```
/* the entire technique — no JavaScript at all */
@supports (animation-timeline: view()) {
  .bar {
    animation: grow linear both;
    animation-timeline: view();              /* progress = element through viewport */
    animation-range: entry 10% cover 55%;    /* when it starts and finishes */
  }
}
@keyframes grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }

/* other timelines available:
   scroll()          — progress of the nearest scroll container
   view()            — progress of THIS element through the viewport
   animation-range   — entry / exit / cover / contain, each 0-100%          */

⚠ THE GOTCHA THAT COSTS AN HOUR — found by auditing this very page
/* ANY ancestor with overflow:hidden becomes a SCROLL CONTAINER, and view()
   resolves against the nearest scrollport. If that box never scrolls, your
   progress freezes at whatever value it happened to hold — no error, no
   warning, nothing in devtools. It just sits there.

   You must clear the WHOLE ancestor chain, not just the parent. On this page
   three separate ancestors were doing it, including the one nobody suspects: */

body   { overflow-x: clip; }   /* NOT hidden. Per spec, overflow-x:hidden
                                   forces overflow-y to auto — so the single
                                   most common line in any stylesheet quietly
                                   turns <body> into a scroll container.     */
.card  { overflow: clip; }     /* every clipping wrapper in between      */
.stage { overflow: clip; }

/* overflow:clip clips identically and creates no scrollport.
   Baseline everywhere that supports scroll timelines, so there is no reason
   to use hidden on an ancestor of a scroll-driven animation.               */
```

---

### SYS-02 · FLIP layout animation

*First, Last, Invert, Play*

**What it does**

Measure an element's position **before** a layout change, apply the change, measure again, then apply an inverse `transform` and release it. The browser animates a transform while the real layout is already final.

**When to use it**

Any time layout itself changes — reordering, filtering, expanding, adding. Animating `left`/`width` directly forces layout every frame and will never hit 60fps. **This is the most important technique in the library and the one fewest people know.**

```
// 1. FIRST — measure before the change
const first = new Map();
items.forEach(el => first.set(el, el.getBoundingClientRect()));

// 2. mutate the DOM however you like — reorder, filter, resize
shuffle(container);

// 3. LAST + INVERT — measure again, apply the inverse offset
items.forEach(el => {
  const a = first.get(el), b = el.getBoundingClientRect();
  const dx = a.left - b.left, dy = a.top - b.top;
  if (!dx && !dy) return;
  el.style.transition = 'none';
  el.style.transform  = `translate(${dx}px, ${dy}px)`;   // looks unmoved
});

// 4. PLAY — next frame, release to zero
requestAnimationFrame(() => {
  items.forEach(el => {
    el.style.transition = 'transform .55s cubic-bezier(.2,.8,.2,1)';
    el.style.transform  = '';
  });
});
// reads are batched before writes — interleaving them forces sync layout
```

---

### SYS-03 · Spring physics vs easing

*velocity-aware motion*

**What it does**

An easing curve has a fixed duration and ignores what the element was already doing. A spring integrates position and velocity every frame, so an interruption carries momentum through instead of restarting.

**When to use it**

Anything a user can interrupt — drags, toggles, anything re-triggered mid-flight. It's the reason native app motion feels different from web motion. Tune with **stiffness** and **damping**, not duration.

```
// spring: no duration — it settles when it settles
const K = 0.10;   // stiffness — how hard it pulls toward target
const D = 0.72;   // damping   — how fast it loses energy (1 = none)

let pos = 0, vel = 0, target = 0;

function frame(){
  const force = (target - pos) * K;
  vel = (vel + force) * D;      // accumulate, then damp
  pos += vel;
  el.style.transform = `translateX(${pos}px)`;
}
// D < 0.7  overdamped, no overshoot
// D ≈ 0.75 one soft overshoot — usually what you want
// D > 0.85 visibly bouncy, use sparingly
```

---

### SYS-04 · View Transitions

*browser-native morphing*

**What it does**

Give two elements the same `view-transition-name` across a DOM change and the browser **morphs one into the other** — position, size and crossfade — automatically. Wrap the change in `startViewTransition` and that is the entire implementation.

**When to use it**

Expanding a card into a detail view, filtering a list, or full page navigation. **This is how you get app-like transitions with no framework.** Names must be unique at any moment, so assign them to the participating elements only, then clear them.

```
// same-document: wrap the DOM change, that is all
document.startViewTransition(() => {
  grid.hidden = true;
  detail.hidden = false;
});

/* the browser matches elements sharing a name and tweens between them */
.card--3  { view-transition-name: hero; }
.detail   { view-transition-name: hero; }

/* names must be UNIQUE at any given moment — assign on the participants
   right before the transition, clear them straight after            */

::view-transition-old(hero),
::view-transition-new(hero) { animation-duration: .45s; }

/* cross-DOCUMENT, for real page navigation — three lines, no JS: */
@view-transition { navigation: auto; }
```

---

### SYS-05 · Speculation Rules

*prefetch and prerender on intent*

**What it does**

A JSON block telling the browser which links to **prefetch or fully prerender** before the user clicks. With `eagerness: "moderate"` it fires on hover or touchstart, so by the time the click lands the next page is already rendered.

**When to use it**

Any multi-page site. Paired with cross-document View Transitions it produces **navigation that feels like a single-page app with none of the machinery**. Prerender aggressively only on safe GET pages — it executes the page's scripts, so never prerender anything that mutates state.

```
<script type="speculationrules">
{
  "prerender": [{
    "where": { "href_matches": "/*" },
    "eagerness": "moderate"        // fires on hover / touchstart
  }],
  "prefetch": [{
    "where": { "href_matches": "/*" },
    "eagerness": "conservative"    // fires on pointerdown
  }]
}
</script>

/* eagerness scale:
     immediate     — as soon as the rule is parsed
     eager         — as soon as the link is even slightly likely
     moderate      — on hover ~200ms, or touchstart      <- the useful one
     conservative  — on pointerdown, just before the click             */

/* ⚠ prerender RUNS the page: its scripts execute, analytics fire.
   Never prerender anything that mutates state, and exclude
   /logout, /cart/*, and anything behind a POST.                     */
```

---

### GL-01 · Raymarched SDF field

*fragment shader, zero geometry*

**What it does**

Geometry defined as a **distance function** rather than vertices. Each pixel marches a ray forward until it hits a surface, so the shape is math — infinitely detailed, zero polygons, zero assets.

**When to use it**

Backgrounds that need to feel deep and endless. Cost is **per pixel, not per object**, so a hundred shapes cost the same as one. Watch resolution on mobile — this is the technique most likely to melt a phone if you render at full DPR.

```
// distance from point p to the nearest surface in the scene
float map(vec3 p){
  p.xz = mod(p.xz + 2.0, 4.0) - 2.0;      // domain repetition = infinite grid
  float sphere = length(p) - 0.9;
  float ground = p.y + 1.2;
  return min(sphere, ground);               // min() = union of shapes
}

// march the ray until we are close enough to call it a hit
float march(vec3 ro, vec3 rd){
  float t = 0.0;
  for (int i = 0; i < 72; i++){            // step count = quality vs cost
    float d = map(ro + rd * t);
    if (d < 0.001 || t > 40.0) break;
    t += d;                               // safe to step exactly d — nothing is closer
  }
  return t;
}

// normal from the gradient of the distance field
vec3 normal(vec3 p){
  vec2 e = vec2(0.001, 0.0);
  return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),
                        map(p+e.yxy)-map(p-e.yxy),
                        map(p+e.yyx)-map(p-e.yyx)));
}
```

---

### GL-02 · Dispersion glass

*index-of-refraction shader*

**What it does**

Light bent through a surface, with **red, green and blue refracted at slightly different angles** — which is what actually produces the rainbow fringing at the edges of real glass. Not `backdrop-filter`; a physical model.

**When to use it**

Hero objects, product stand-ins, anything that should read as a physical material. The chromatic split is the entire tell — **refract all three channels identically and it just looks like a blurry circle**.

```
// sample the background three times, one per channel, at different IOR
float ior = 1.45;
vec3 refR = refract(rd, n, 1.0/(ior - 0.014));   // red bends least
vec3 refG = refract(rd, n, 1.0/ior);
vec3 refB = refract(rd, n, 1.0/(ior + 0.014));   // blue bends most

vec3 col = vec3(
  sampleBackground(refR).r,
  sampleBackground(refG).g,
  sampleBackground(refB).b
);

// Fresnel — glass is mirror-like at glancing angles, clear head-on
float f = pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
col = mix(col, reflection, f * 0.9);
```

---

### GL-03 · Displacement transition

*two textures, one noise map*

**What it does**

Two images blended by a **noise texture that pushes UVs apart** as the mix progresses. Instead of a crossfade, the first image appears to melt or tear into the second.

**When to use it**

The standard portfolio hero transition. The **character comes entirely from the noise map** — smooth noise gives liquid, ridged noise gives shattering, directional noise gives a wipe. Same twelve lines of shader either way.

```
uniform float uProg;      // 0 → 1

float n = noise(uv * 3.0);                 // the displacement map
float amt = 0.42;                          // how far UVs get pushed

// each texture is distorted in the OPPOSITE direction
vec2 uvA = uv + vec2(n - 0.5) * amt *      uProg;
vec2 uvB = uv - vec2(n - 0.5) * amt * (1.0-uProg);

vec4 a = texture(texA, uvA);
vec4 b = texture(texB, uvB);

// sharpen the blend so it tears rather than dissolves
float m = smoothstep(n - 0.15, n + 0.15, uProg);
outColor = mix(a, b, m);
```

---

### GL-04 · Fluid cursor

*ping-pong advection*

**What it does**

A real velocity field on the GPU. The pointer injects force and dye; every frame the field is **advected — each pixel samples where it came from** — then dissipated. Two framebuffers swap roles each frame, which is how GPU simulations hold state.

**When to use it**

One hero moment, never twice on a page. This is the most expensive thing in the library and the most impressive. **Ping-pong buffers are the general pattern** for any GPU simulation — fluid, particles, cellular automata all use it.

```
// the whole idea: you cannot read and write the same texture,
// so you keep two and swap them every frame
let read = fboA, write = fboB;

function step(){
  // ADVECT — trace backwards to find where this pixel's value came from
  bind(write);
  useShader(advect, {
    uSrc: read.texture,
    uVel: read.texture,
    uDissipation: 0.982      // <1 or the field never settles
  });
  drawQuad();

  [read, write] = [write, read];   // PING-PONG — the swap is the trick
}

// advect.frag — sample backwards along the velocity field
vec2 back = uv - texture(uVel, uv).xy * uDt;
outColor = texture(uSrc, back) * uDissipation;
```

---

### GL-05 · GPGPU particles

*positions stored in a texture*

**What it does**

Particle positions live in a **floating-point texture**, not in JavaScript. A shader updates all of them in one draw call, then the vertex shader reads that texture to place points. The CPU never touches a particle.

**When to use it**

Any particle count past a few thousand. Our canvas field caps around 150 before it costs frames; **this runs tens of thousands at the same price**, because the work happens in parallel on the GPU and never crosses the CPU boundary.

```
// state lives in a texture: RGBA = x, y, vx, vy — one texel per particle
// UPDATE pass — runs once for ALL particles
vec4 s = texture(uState, uv);
vec2 pos = s.xy, vel = s.zw;

vec2 toM = uMouse - pos;
float d  = max(length(toM), 0.02);
vel += normalize(toM) * 0.0009 / (d*d);   // inverse-square attraction
vel *= 0.982;                             // drag
pos += vel;

o = vec4(pos, vel);                      // write the new state

// RENDER pass — vertex shader READS that texture to place each point
vec4 s = texelFetch(uState, ivec2(idx % W, idx / W), 0);
gl_Position  = vec4(s.xy, 0.0, 1.0);
gl_PointSize = 2.0 + length(s.zw) * 40.0;

// ping-pong again — you cannot read and write the same texture */
```

---

### GL-06 · Post-processing stack

*render to texture, then treat it*

**What it does**

The scene renders into a framebuffer instead of the screen, then that image passes through treatment shaders — **bright-pass, blur, chromatic aberration, vignette, grain** — before being drawn. Exactly how a film grade works.

**When to use it**

This is the single biggest difference between WebGL that looks like a demo and WebGL that looks cinematic. **Bloom is what sells emissive materials**; nothing in the raw render glows. Keep the bright-pass threshold high or the whole frame smears.

```
// 1. render the scene into a texture instead of the screen
gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO);
drawScene();

// 2. bright-pass — keep only what should glow
vec3 c = texture(uScene, uv).rgb;
float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
o = vec4(c * step(0.72, lum), 1.0);      // threshold — high, or everything smears

// 3. blur that, then composite back over the original
vec3 col = scene + bloom * 0.85;

// 4. chromatic aberration — offset channels radially from centre
vec2 dir = (uv - 0.5);
float k = 0.004 * dot(dir, dir) * 4.0;   // stronger toward the edges
col.r = texture(uScene, uv + dir*k).r;
col.b = texture(uScene, uv - dir*k).b;

// 5. vignette and grain last — always last, or the bloom eats them
col *= 1.0 - dot(dir,dir)*0.85;
col += (hash(uv*uTime) - 0.5) * 0.035;
```

---

### GL-07 · Mesh distortion on scroll

*vertex displacement*

**What it does**

A subdivided plane whose **vertices** are displaced in the vertex shader by scroll velocity. The surface bulges and curves as you scroll and settles when you stop, so the page has a physical skin rather than flat rectangles.

**When to use it**

Image grids and full-bleed media. Subtlety is everything — **a few percent of displacement reads as material, more reads as a funhouse mirror**. It needs real geometry, so this is the one technique here that cannot be done with a single full-screen quad.

```
// vertex shader — displace the grid, do not touch the fragment
uniform float uVel;      // smoothed scroll velocity, clamped

vec3 pos = position;

// curve the sheet: strongest at the centre, zero at the edges
float edge = 1.0 - abs(pos.x);
pos.z += sin(pos.x * 3.14159) * uVel * 0.35;
pos.y += edge * uVel * 0.12;

// a travelling ripple so the distortion is not a rigid bend
pos.z += sin(pos.y * 6.0 - uTime * 2.0) * uVel * 0.06;

gl_Position = uProj * vec4(pos, 1.0);

// grid resolution decides smoothness: 40x40 is plenty for a bend,
// 4x4 will show faceting the moment anything curves            */
```

---

### GL-08 · Domain-warped field

*noise sampled through noise*

**What it does**

Fractal noise whose **input coordinates are themselves displaced by more noise**. Two levels of warp turn an even, cloudy field into something with currents, folds and eddies — structure that looks observed rather than generated. The cursor adds a third, local warp.

**When to use it**

The honest answer to "we want an interesting background." It replaces the mesh-gradient blob that every AI-assisted page reaches for, and because **the palette is a hard-coded ramp of the client's measured colours**, it cannot drift into the violet-and-cyan default. Behind copy: run it at a third of this amplitude and drop the contrast.

```
// the whole idea in three lines — Iñigo Quílez's domain warping
float pattern(vec2 p){
  vec2 q = vec2(fbm(p), fbm(p + vec2(5.2, 1.3)));           // warp 1
  vec2 r = vec2(fbm(p + 4.0*q + vec2(1.7,9.2)),
                fbm(p + 4.0*q + vec2(8.3,2.8)));          // warp 2
  return fbm(p + 4.0*r);
}

// the two constants that matter
4.0   warp strength   // 1.0 = gentle marble, 6.0 = violent turbulence
0.06  time speed      // ship at 0.02 — this is a background, not an event

// palette is a ramp through MEASURED brand colours, never a hue rotation.
// This single decision is what stops it looking like every other
// generated gradient on the web.                                    */
```

---

### GL-09 · Ordered dithering

*post-pass, any source*

**What it does**

Quantises a smooth image to a **tiny palette**, using an 8×8 Bayer matrix to decide which way each pixel rounds. Gradients become structured dot patterns instead of banding. It is the visual language of early bitmap displays and dot-matrix printing, and it reads as deliberate craft rather than as an effect.

**When to use it**

Over photography in the Craft or Raw registers, over an ambient field, or as a hover state on one image. **It is also the cheapest way to make procedural artwork look authored** — quantising to four of the client's own inks makes the result unmistakably theirs. Never behind text: the dot structure destroys legibility.

```
// the 8x8 Bayer threshold matrix, stored flat
const float BAYER[64] = float[64](
   0.,32., 8.,40., 2.,34.,10.,42.,
  48.,16.,56.,24.,50.,18.,58.,26.,
  12.,44., 4.,36.,14.,46., 6.,38.,
  60.,28.,52.,20.,62.,30.,54.,22.,
   3.,35.,11.,43., 1.,33., 9.,41.,
  51.,19.,59.,27.,49.,17.,57.,25.,
  15.,47., 7.,39.,13.,45., 5.,37.,
  63.,31.,55.,23.,61.,29.,53.,21.);

float bayer8(vec2 p){
  int x=int(mod(p.x,8.0)), y=int(mod(p.y,8.0));
  return BAYER[y*8+x]/64.0;
}
// The bit-interleave one-liner you will find online is easy to get
// subtly wrong, and a wrong matrix gives hard edges with no dots —
// which looks like posterisation, not dithering. Store the table.  */

float lum   = dot(colour, vec3(0.299,0.587,0.114));
float th    = bayer8(gl_FragCoord.xy / 2.0);   // >1.0 = chunkier dots
float step_ = floor(lum*4.0 + th) / 4.0;      // 4 tone levels
vec3  out_  = palette(step_);                // their inks, not greys

// Ship values: 4-6 levels and a 1.0-2.0 dot scale. Two levels is a
// statement; eight is invisible and you wasted the pass.            */
```

---

### DEP-01 · Multi-plane parallax

*pointer + scroll parallax*

**What it does**

Six planes with real **silhouettes** — back wall, lit aperture, side columns, lintel, floor wash, blurred foreground mass. Each translates by **depth × pointer** and **depth × scroll**; the foreground swings ~20× further than the wall. Hit **Show planes** to see the separation.

**When to use it**

Any hero built from stills — the highest return-on-effort technique here. Two rules learned the hard way: planes need **edges that cross each other** (gradient washes read as one flat image no matter how you move them), and the nearest plane must be **blurred and travel hardest**, because that's how real lenses behave.

```
const planes = [...stage.querySelectorAll('[data-depth]')];
let px = 0, py = 0;

function frame(){
  px = lerp(px, pointer.inside ? pointer.nx : 0, 0.07);   // nx,ny = -0.5 … 0.5
  py = lerp(py, pointer.inside ? pointer.ny : 0, 0.07);

  const r = stage.getBoundingClientRect();
  const s = ((innerHeight - r.top) / (innerHeight + r.height) - .5) * 2;   // -1 … 1

  for (const p of planes){
    const d = +p.dataset.depth;                  // 0.05 … 1.00
    const x = px * -150 * d;                     // was -60 — far too timid
    const y = py * -95  * d + s * 150 * d;
    const rot = px * 2.2 * d;                    // rotation sells the swing
    p.style.transform =
      `translate3d(${x}px,${y}px,0) rotate(${rot}deg) scale(${1 + d * .07})`;
  }
}
// three things make parallax READ, and all three are required:
//  1. silhouettes that occlude each other (pillars crossing the arch)
//  2. enough travel — 150px on the near plane, not 40
//  3. blur on the nearest plane, so it behaves like a lens not a sticker
```

---

### DEP-02 · Pointer-tilted panel

*pointer-driven 3D transform*

**What it does**

A parent holds **perspective**; the child rotates on X and Y toward the pointer and translates slightly with it. The card reads as a physical plate catching light rather than a div.

**When to use it**

Pull-quotes, story panels, a single product card. Keep rotation under **6°** — past that it stops reading as a tilt and starts reading as a gimmick. Never tilt a block of running text a reader has to follow.

```
// parent needs perspective; card needs preserve-3d
.wrap { perspective: 1100px; }
.card { transform-style: preserve-3d; will-change: transform; }

let rx = 0, ry = 0, trx = 0, try_ = 0;
stage.addEventListener('pointermove', e => {
  const r = box(card);                    // resting box — the card is rotated in 3D
  const mx = (e.clientX - (r.left + r.width/2))  / (r.width/2);
  const my = (e.clientY - (r.top  + r.height/2)) / (r.height/2);
  try_ =  my * -5;   // invert Y: cursor above ⇒ top tips away
  trx =  mx * 6;
});

function frame(){
  rx += (trx - rx) * .09;
  ry += (try_ - ry) * .09;
  card.style.transform =
    `rotateY(${rx}deg) rotateX(${ry}deg) translate3d(${rx*1.6}px,${ry*1.2}px,0)`;
}
// the small translate is what sells it — pure rotation feels hinged, not floating
```

---

### DEP-03 · Focus falloff carousel

*depth via blur, not position*

**What it does**

Pointer position drives a virtual focal plane. Cards near it are sharp, full-opacity and forward; cards away from it **blur and recede** — a lens behaviour, not a layout behaviour.

**When to use it**

Product ranges where one item should dominate without a click. Depth-of-field is the cue the eye trusts most for distance, and it's **cheaper than parallax** because nothing needs to move far.

```
const cards = [...stage.querySelectorAll('.card')];
let focus = 1, target = 1;                        // which card is "in focus"

stage.addEventListener('pointermove', e => {
  const r = stage.getBoundingClientRect();
  target = ((e.clientX - r.left) / r.width) * (cards.length - 1);
});

function frame(){
  focus += (target - focus) * .08;
  cards.forEach((c, i) => {
    const d = Math.abs(i - focus);                // distance from focal plane
    c.style.transform =
      `translateX(${(i - focus) * 62}%) scale(${1 - d * .12}) translateZ(0)`;
    c.style.filter  = `blur(${d * 5}px) brightness(${1 - d * .3})`;
    c.style.opacity = String(1 - d * .34);
    c.style.zIndex  = String(100 - Math.round(d * 10));
  });
}
// blur + brightness + scale together; any one alone reads flat
```

---

### REA-01 · Particle field with pointer wake

*canvas particle system*

**What it does**

Canvas particles drift upward with per-particle wander and a slow opacity flicker. The pointer applies a **falloff repulsion**, so sweeping through leaves a wake that settles — the page registers that you were there.

**When to use it**

Ambient life behind a hero. Scale count to viewport area, cap it, and **never run it off screen**. Additive blending gives depth where particles overlap; keep saturation low or it reads as a screensaver.

```
const P = [], N = Math.min(140, Math.floor(w * h / 9000));   // area-scaled, capped
for (let i = 0; i < N; i++) P.push({
  x: Math.random()*w, y: Math.random()*h,
  vx: (Math.random()-.5)*.25, vy: -(.18 + Math.random()*.55), // embers rise
  r: Math.random()*1.7 + .5, life: Math.random(),
  hue: 38 + Math.random()*14                                  // brass → honey-gold
});

function frame(){
  ctx.clearRect(0,0,w,h);
  ctx.globalCompositeOperation = 'lighter';        // additive = glow
  for (const p of P){
    p.x += p.vx; p.y += p.vy;
    p.vx += (Math.random()-.5) * .02;              // thermal wander

    if (pointer.inside){                             // pointer wake
      const dx = p.x - pointer.x, dy = p.y - pointer.y;
      const d2 = dx*dx + dy*dy;
      if (d2 < 120*120){
        const f = (1 - Math.sqrt(d2)/120) * .9;    // linear falloff
        p.vx += (dx/(Math.sqrt(d2)||1)) * f;
        p.vy += (dy/(Math.sqrt(d2)||1)) * f;
      }
    }
    p.vx *= .97; p.vy = p.vy * .97 - .006;         // drag + buoyancy
    if (p.y < -10){ p.y = h + 10; p.x = Math.random()*w; }

    p.life += .015;
    const a = (.35 + Math.sin(p.life)*.3) * .8;    // flicker
    ctx.fillStyle = `hsla(${p.hue},85%,58%,${a})`;
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.283); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}
```

---

### REA-02 · Velocity trail + magnetic control

*velocity-spawned trail + magnetism*

**What it does**

Two behaviours that belong together. Pointer velocity spawns sparks that fade and fall; the button reads pointer distance and **leans toward it** inside a radius, so it feels attracted rather than static.

**When to use it**

The trail is for one signature region, never page-wide. Magnetism belongs on the **single most important control** — used twice it stops meaning "this one matters." Cap displacement so the hit area never escapes the cursor.

```
// ── particle trail: spawn on VELOCITY, not on every move event ──
let last = {x:0,y:0}, sparks = [];
stage.addEventListener('pointermove', e => {
  const r = stage.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  const speed = Math.hypot(x - last.x, y - last.y);
  if (speed > 4){                                // slow moves stay quiet
    for (let i = 0; i < Math.min(3, speed/6); i++)
      sparks.push({ x, y, vx:(Math.random()-.5)*1.4,
                    vy:-Math.random()*1.1, life:1, r:Math.random()*1.6+.6 });
  }
  last = {x,y};
});

// in the shared loop: integrate, decay, cull
sparks = sparks.filter(s => {
  s.x += s.vx; s.y += s.vy; s.vy += .035;        // gravity: sparks arc and fall
  s.life -= .022;
  ctx.fillStyle = `rgba(201,164,92,${Math.max(0,s.life)})`;
  ctx.beginPath(); ctx.arc(s.x,s.y,s.r*s.life,0,6.283); ctx.fill();
  return s.life > 0;                                // filter IS the cleanup
});

// ── magnetic button ──
// MEASURE THE RESTING BOX, never the translated one. Reading gBCR after you have moved the
// element feeds its own displacement back in — the magnet weakens as it approaches.
const r = box(btn);
const dx = px - (r.left + r.width/2), dy = py - (r.top + r.height/2);
const dist = Math.hypot(dx,dy), R = 150;
const pull = dist < R ? (1 - dist/R) : 0;
btn.style.transform = `translate(${dx*pull*.28}px, ${dy*pull*.28}px)`;
// .28 keeps the button under the cursor it's chasing — higher and it dodges you
```

---

### REA-03 · Spotlight mask

*reveal by proximity*

**What it does**

A radial gradient mask follows the pointer, so a second layer of content is only legible inside the beam. Two versions of the same text occupy the same space; the cursor decides which you read.

**When to use it**

Editorial moments where discovery is the point. **Never put required information behind it** — anything a visitor must read cannot depend on them sweeping a cursor, and it's invisible on touch. Provide the lit state as the default under reduced-motion and on mobile.

```
const m = `radial-gradient(circle 170px at ${x}px ${y}px,` +
          `#000 0%, #000 55%, transparent 100%)`;   // hard core, soft edge
lit.style.maskImage = m;
lit.style.webkitMaskImage = m;

// on pointerleave, collapse the radius rather than snapping the mask off
// mobile / reduced-motion: skip the mask entirely, show the lit layer
if (isTouch || reducedMotion) lit.style.maskImage = 'none';
```

---

### TYP-01 · Character blur-stagger

*split-text transition*

**What it does**

Splits a headline to characters and animates each from **blur + brightness 0 + y-offset** on a small stagger. Letters resolve out of heat haze rather than sliding in.

**When to use it**

Once per page, on the line that matters. Keep the stagger at **0.015s** — 0.05 reads as a novelty typewriter. Always set `aria-label` on the parent, because split text destroys the accessible string.

```
function splitChars(el){
  const text = el.textContent;
  el.setAttribute('aria-label', text);            // a11y: restore the string
  el.textContent = '';
  return [...text].map(c => {
    const s = document.createElement('span');
    s.className = 'ch'; s.textContent = c === ' ' ? ' ' : c;
    s.setAttribute('aria-hidden','true');
    s.style.cssText =
      'opacity:0;filter:blur(10px) brightness(0);transform:translateY(20px)';
    el.appendChild(s); return s;
  });
}

function reveal(chars, show){
  chars.forEach((c,i) => {
    c.style.transition = 'opacity .4s cubic-bezier(.16,1,.3,1),' +
                         'filter .4s cubic-bezier(.16,1,.3,1),' +
                         'transform .4s cubic-bezier(.16,1,.3,1)';
    c.style.transitionDelay = (i * 0.015) + 's';
    c.style.opacity   = show ? '1' : '0';
    c.style.filter    = show ? 'blur(0) brightness(1)' : 'blur(10px) brightness(0)';
    c.style.transform = show ? 'translateY(0)' : 'translateY(20px)';
  });
}
// drive with IntersectionObserver; CSS transitions, not rAF — the GPU handles it
```

---

### TYP-02 · Line mask reveal

*clip per line, not per character*

**What it does**

Each line sits in an overflow-hidden box and rises into it, staggered. The line arrives whole rather than assembling letter by letter.

**When to use it**

**The correct reveal for anything longer than a headline.** Character stagger on body copy delays legibility and reads as a gimmick — line masks stay quiet and let people read.

```
// wrap each line: <span class="linemask"><span>text</span></span>
.linemask      { overflow: hidden; display: block; }
.linemask > span { display: block; will-change: transform, opacity; }

lines.forEach((inner, i) => {
  inner.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1),' +
                           'opacity .8s cubic-bezier(.16,1,.3,1)';
  inner.style.transitionDelay = (i * 0.07) + 's';   // per LINE, not per char
  inner.style.transform = show ? 'translateY(0)'  : 'translateY(105%)';
  inner.style.opacity   = show ? '1' : '0';
});
// 105% not 100% — a descender on the last line otherwise peeks out
```

---

### TYP-03 · Tracking open

*letter-spacing as the animation*

**What it does**

Letter-spacing animates from tight to open as the line reveals. Nothing translates — the word simply **breathes outward** into its final setting.

**When to use it**

Eyebrows, small caps, section labels. Very editorial, almost free, and it reads as typographic craft rather than as motion. Keep the travel under **0.25em** or the word stops being a word.

```
.trk { display: block; will-change: letter-spacing, opacity; }

el.style.transition = 'letter-spacing 1.1s cubic-bezier(.16,1,.3,1),' +
                      'opacity .8s ease';
el.style.letterSpacing = show ? '0.22em' : '0.02em';
el.style.opacity       = show ? '1' : '0';

// pair with text-indent to keep the block optically left-aligned —
// letter-spacing adds trailing space after the final character
```

---

### TYP-04 · Weight response

*variable-font principle*

**What it does**

Each character responds to **pointer distance** — weight and scale rise as the cursor nears and fall as it leaves, so a wave travels through the word.

**When to use it**

With a real variable font this drives `font-variation-settings: 'wght'` and interpolates continuously across the whole axis. **Most sites ship a variable font and use two static weights out of a continuum** — this is the biggest unexploited thing in web typography.

```
// with a variable font loaded, this is the real version:
//   el.style.fontVariationSettings = `'wght' ${w}`   // continuous 100-900
// this demo uses font-weight, which steps on a static family

chars.forEach(c => {
  const r = box(c);                       // weight changes reflow width — cache it
  const cx = r.left + r.width/2, cy = r.top + r.height/2;
  const d  = Math.hypot(pointer.x - cx, pointer.y - cy);

  const near = Math.max(0, 1 - d / 190);        // falloff radius
  const w    = 300 + near * 600;                // 300 → 900 on the axis

  c.style.fontVariationSettings = `'wght' ${w}`;
  c.style.transform = `translateY(${near * -6}px) scale(${1 + near * .06})`;
});
```

---

### TYP-05 · Text scramble

*glyph resolve*

**What it does**

Characters cycle through random glyphs and lock into place left to right, so the string decodes rather than fades in.

**When to use it**

One headline, once. It carries a very specific flavour — technical, transmission, decode — so it has to suit the brand or it fights it. **Always set the real string as `aria-label`**; the scrambling glyphs are noise to a screen reader.

```
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$/\\|=+-';

function scramble(el, text, ms = 1400){
  el.setAttribute('aria-label', text);            // the real string, always
  const start = performance.now();

  (function step(now){
    const p = Math.min(1, (now - start) / ms);
    const locked = Math.floor(p * text.length);   // resolve left to right

    el.textContent = text.slice(0, locked) +
      [...text.slice(locked)].map(ch =>
        ch === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0]
      ).join('');

    if (p < 1) requestAnimationFrame(step);
    else el.textContent = text;
  })(start);
}
// preserve spaces or the word boundaries jump and it reads as noise
```

---

### TYP-06 · Counter roll

*tabular digits*

**What it does**

Each digit is a vertical strip of 0–9 translated to the right position. Digits roll independently, so only the ones that change move.

**When to use it**

**The correct way to animate a statistic.** Requires `font-variant-numeric: tabular-nums` — with proportional figures the number visibly jitters as digits change width.

```
// each digit = a column of 0-9, translated by -digit em
<span class="digit"><i><b>0</b><b>1</b>…<b>9</b></i></span>

.counter { font-variant-numeric: tabular-nums; }   /* non-negotiable */
.digit   { height: 1em; overflow: hidden; }
.digit i { will-change: transform; }

function setValue(n){
  const s = String(n).padStart(digits.length, '0');
  digits.forEach((d, i) => {
    const v = +s[i];
    d.style.transition = 'transform .9s cubic-bezier(.16,1,.3,1)';
    d.style.transitionDelay = (i * 0.06) + 's';   // left digit leads
    d.style.transform = `translateY(${-v}em)`;
  });
}
```

---

### TYP-07 · Velocity skew & settle

*scroll-velocity response*

**What it does**

Measures scroll **velocity**, not position. Each line chases that velocity at its **own rate**, so lines lag apart into a whip and snap back together — skew, vertical drag, stretch and blur all scale with speed. The readout shows the live numbers.

**When to use it**

This is what makes a page feel **physical** rather than animated, and it's nearly free. The trick isn't the skew — it's the **per-line rate difference**. Move every line identically and you get a tilted block; stagger the rates and the type has mass.

```
// ⚠ THE BUG WORTH KNOWING: don't lerp toward an already-decaying value.
// Double-damping cost ~80% of the amplitude and made this invisible.

let raw = 0, lastY = scrollY;
addEventListener('scroll', () => {
  raw += scrollY - lastY;                       // ACCUMULATE, don't overwrite
  lastY = scrollY;                              // sustained scroll builds up
}, { passive:true });

const lines = [...el.querySelectorAll('.vline')];
const RATES = [0.22, 0.15, 0.10];                 // ← the whole effect lives here
let smoothed = [0, 0, 0];

function frame(){
  raw *= 0.90;                                  // single decay, applied once
  raw = Math.max(-130, Math.min(130, raw));     // clamp the input, not the output

  lines.forEach((ln, i) => {
    smoothed[i] = lerp(smoothed[i], raw, RATES[i]);   // each line has inertia
    const v = smoothed[i];

    const skew  = Math.max(-14, Math.min(14, v * -0.11));
    const drag  = v * 0.34;                       // vertical lag — most visible part
    const sy    = 1 + Math.abs(v) * .0030;
    const blur  = Math.min(5, Math.abs(v) * .05);

    ln.style.transform = `translateY(${drag}px) skewY(${skew}deg) scaleY(${sy})`;
    ln.style.filter    = `blur(${blur}px)`;
  });
}
```

---

### TYP-08 · Sticky set swap, opposing drift

*multi-stop scroll interpolation*

**What it does**

Stacked sets share one scroll range. Each fades and unblurs across four stops while its top half drifts **up** and bottom half drifts **down** — so every set opens and closes like a shutter.

**When to use it**

Sequential narrative in fixed vertical space — a three-beat arc without three screens. Opposing drift is the whole trick; move both halves the same way and it's just a slide.

```
// piecewise interpolation across multi-stop ranges (Framer useTransform, vanilla)
function mapStops(v, inS, outS){
  if (v <= inS[0]) return outS[0];
  if (v >= inS[inS.length-1]) return outS[outS.length-1];
  for (let i = 0; i < inS.length-1; i++){
    if (v >= inS[i] && v <= inS[i+1]){
      const t = (v - inS[i]) / (inS[i+1] - inS[i]);
      return outS[i] + (outS[i+1] - outS[i]) * t;
    }
  }
}

const WINDOWS = [                       // four stops: in, hold, hold, out
  [0.00, 0.06, 0.26, 0.33],
  [0.34, 0.40, 0.60, 0.67],
  [0.68, 0.74, 0.94, 1.00],
];

sets.forEach((set, i) => {
  const w = WINDOWS[i];
  set.style.opacity = mapStops(p, w, [0,1,1,0]);
  set.style.filter  = `blur(${mapStops(p, w, [15,0,0,15])}px)`;
  const drift = mapStops(p, [w[0], w[3]], [0, 120]);
  set.querySelector('.t').style.transform = `translateY(${-drift}px)`;  // up
  set.querySelector('.b').style.transform = `translateY(${ drift}px)`;  // down
});
```

---

### TYP-09 · Velocity marquee

*scroll-coupled*

**What it does**

A marquee whose speed and **direction** follow scroll velocity. Idle it drifts; scrolling accelerates it; scrolling up reverses it.

**When to use it**

Section dividers, brand-word bands, ticker rows. The coupling is what makes it feel attached to the page rather than looping beside it. **Duplicate the row and wrap the offset by one row width** — never animate a growing number.

```
let offset = 0, vel = 0, lastY = scrollY;
addEventListener('scroll', () => { vel += scrollY - lastY; lastY = scrollY; }, {passive:true});

function frame(){
  vel *= 0.92;                                // decay to idle
  const drift = 0.4;                          // baseline speed when still
  offset -= drift + vel * 0.35;                // scroll adds; up-scroll reverses

  const w = row.scrollWidth / 2;                 // two copies
  offset = ((offset % w) + w) % w;               // wrap, never grow
  row.style.transform = `translateX(${-offset}px)`;
}
```

---

### TYP-10 · Threshold dissolve

*canvas 2D, noise mask*

**What it does**

Text rendered to a canvas, then erased through a **value-noise threshold** that sweeps across it. Letters don't fade — they break up into grain and disappear, the way an emulsion burns. The threshold is driven by pointer distance here; on a page it's driven by scroll.

**When to use it**

One transition, once, on a headline that changes — a set swap, a word cycling through the things a business makes. **It is the most expensive-looking thing in the TYP group and the easiest to overuse**; a second dissolve on the same page makes the first one look automatic. The three-dimensional version of this is a noise-driven alpha cutoff on MSDF text in a shader — same idea, more machinery.

```
// draw the type once, then eat it with noise
ctx.fillText(word, x, y);
const img = ctx.getImageData(0,0,w,h), d = img.data;

for (let i=0, px=0; i<d.length; i+=4, px++){
  const nx = (px % w), ny = (px / w) | 0;
  const n  = valueNoise(nx*0.22, ny*0.22);    // grain size
  const edge = threshold - n*0.16;              // noise bites in
  if (nx/w > edge) d[i+3] = 0;                // erase alpha only
}
ctx.putImageData(img, 0, 0);

0.22   noise frequency  // lower = coarse ash, higher = fine grain
0.16   bite depth       // 0 = a hard wipe, 1 = a very ragged edge

// Ship: drive `threshold` from a scroll timeline, not the pointer, and
// keep the whole dissolve inside 400ms. Set aria-label on the canvas —
// canvas text is invisible to a screen reader.                       */
```

---

### REV-01 · Gradient mask wipe

*animated mask-image*

**What it does**

Rewrites `mask-image` each frame as a moving gradient edge, so content is **uncovered** rather than faded. The soft band is the reveal's whole character.

**When to use it**

Multi-column content that should feel written in, not popped in. Switch the axis to `to bottom` under 768px — a horizontal wipe on a single mobile column reveals nothing. Always `will-change: mask-image`.

```
// progress 0→1 from a scroll trigger; rewrite the mask every frame
const axis = innerWidth < 768 ? 'to bottom' : 'to right';
const soft = innerWidth < 768 ? 20 : 15;         // edge softness, %
const lead = p * 130;                            // 130 > 100 so it fully clears

const mask = `linear-gradient(${axis},` +
             `black ${lead}%, transparent ${lead + soft}%)`;
grid.style.maskImage = mask;
grid.style.webkitMaskImage = mask;               // Safari still wants the prefix
// CSS: .grid { will-change: mask-image } — without it Safari repaints the world
```

---

### REV-02 · Aperture open

*animated clip-path*

**What it does**

Animates `clip-path: inset()` from 50% to 0 on an eased curve, so a full scene opens from a slit at centre. Reads as a shutter, or a roaster door.

**When to use it**

Section transitions where the next scene should feel **revealed rather than scrolled to**. Because it clips a container, everything inside — parallax planes and all — arrives together as one world.

```
// cubic-bezier(.65,0,.35,1) solved by Newton-Raphson — worth it for the ease
function bezier(t,p1x,p1y,p2x,p2y){
  const cx=t=>((1-3*p2x+3*p1x)*t+(3*p2x-6*p1x))*t*t+3*p1x*t;
  const cy=t=>((1-3*p2y+3*p1y)*t+(3*p2y-6*p1y))*t*t+3*p1y*t;
  const dx=t=>(3*(1-3*p2x+3*p1x)*t+2*(3*p2x-6*p1x))*t+3*p1x;
  let g=t; for(let i=0;i<8;i++){const x=cx(g)-t,d=dx(g);
    if(Math.abs(x)<1e-6||Math.abs(d)<1e-6)break; g-=x/d;}
  return cy(g);
}

const eased = bezier(Math.min(1, p / 0.35), .65, 0, .35, 1);
const inset = 50 * (1 - eased);
wrap.style.clipPath = `inset(${inset}% ${inset}% round 3px)`;
// round 3px keeps the opening edge from looking laser-cut
```

---

### REV-03 · Proportional fill control

*proportional state control*

**What it does**

A discrete control floods a fill upward through a **gradient mask** and travels the stage's colour temperature with it. State becomes a physical level rather than a highlighted label. No video, no images.

**When to use it**

Signature-interaction slot — the screenshot-and-send moment. Strongest when the client **already has a system worth exposing**: a mix, a grade, a strength, a tier. Built from real buttons, so it is keyboard-operable and announces state.

```
let ratio = .25, shown = .25;

function frame(){
  shown += (ratio - shown) * .08;                 // the fill pours, never snaps

  const top = 100 - shown * 100;                  // fill height from bottom
  const mask = `linear-gradient(to top,` +
               `black ${100-top}%, transparent ${100-top+14}%)`;
  fill.style.maskImage = mask;
  fill.style.webkitMaskImage = mask;

  // temperature travels with the level: warm at ⅛ → cool at ¾
  stage.style.background =
    `hsl(${28 + shown*178}, ${20 - shown*8}%, ${8 + shown*7}%)`;
}

buttons.forEach(b => b.addEventListener('click', () => {
  ratio = +b.dataset.r;
  buttons.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
}));
```

---

### REV-04 · Sticky stacking cards

*scroll-driven pile*

**What it does**

Cards share one sticky viewport. As you scroll, each new card slides up over the last while the ones beneath **scale down and dim**, so the stack recedes into depth instead of scrolling away.

**When to use it**

Sequential content that benefits from staying in one place — steps, tiers, a short argument. The scale-down on buried cards is what sells depth; without it they just stack flat and the effect reads as overlap.

```
const p = progress;                         // 0-1 across the sticky range
cards.forEach((c, i) => {
  const local = clamp(p * cards.length - i, 0, 1);   // this card's own 0-1
  const below = clamp(p * cards.length - i - 1, 0, 1); // how buried it is

  const y     = (1 - local) * 110;             // slides up from below
  const scale = 1 - below * 0.10;              // buried cards recede
  const dim   = 1 - below * 0.55;

  c.style.transform = `translateY(${y}%) scale(${scale})`;
  c.style.opacity   = String(dim);
  c.style.zIndex    = String(i);
});
```

---

### REV-05 · Progressive blur

*layered backdrop-filter*

**What it does**

Blur that **increases gradually** toward an edge instead of switching on at a hard line. Achieved by stacking several `backdrop-filter` layers, each with a stronger blur and a gradient mask that starts lower than the last.

**When to use it**

Sticky headers, bottom bars, any point where content passes under UI. **One masked blur layer produces a visible seam** — the softness comes from the overlap between three or four. The defining detail of the last two years, and usually implemented wrong.

```
/* four layers, each blurrier and masked from lower down */
<div class="pblayer" style="--b:2px;  --s:0%;   --e:35%"></div>
<div class="pblayer" style="--b:6px;  --s:20%;  --e:55%"></div>
<div class="pblayer" style="--b:14px; --s:40%;  --e:75%"></div>
<div class="pblayer" style="--b:28px; --s:60%;  --e:95%"></div>

.pblayer{
  position:absolute; inset:0; pointer-events:none;
  backdrop-filter: blur(var(--b));
  -webkit-backdrop-filter: blur(var(--b));
  mask-image: linear-gradient(to bottom, transparent var(--s), #000 var(--e));
  -webkit-mask-image: linear-gradient(to bottom, transparent var(--s), #000 var(--e));
}
/* overlapping ranges are the whole trick — gaps between them show as banding */
```

---

### PLT-01 · Animating height to auto

*interpolate-size*

**What it does**

One line makes `auto`, `min-content` and `fit-content` animatable. Accordions, disclosure panels and anything that grows to fit its content **simply transition**.

**When to use it**

Everywhere you currently measure `scrollHeight` and animate a pixel value, or fake it with `max-height` and a guessed ceiling. **A twenty-year-old impossibility, solved by two declarations** — and the max-height hack always either clipped or eased wrong.

```
/* the whole fix */
:root { interpolate-size: allow-keywords; }

details {
  height: auto;
  transition: height .5s cubic-bezier(.2,.8,.2,1);
}
details:not([open]) { height: 2.75rem; }   /* collapsed = header only */

/* or use calc-size() directly for one-off cases: */
.panel { height: calc-size(auto, size); }

/* guard it — without support this silently does nothing, which is a
   safe failure: the panel just snaps instead of easing */
@supports (interpolate-size: allow-keywords) { ... }
```

---

### PLT-02 · Entry animations

*@starting-style*

**What it does**

Defines the styles an element animates **from** at the moment it is inserted into the DOM. Before this, an element appearing had no previous state to transition out of, so entry animation required a JavaScript double-rAF dance.

**When to use it**

Anything that appears — toasts, popovers, dialogs, items added to a list, elements returning from `display: none`. Pairs with `transition-behavior: allow-discrete` so you can animate *out* to `display: none` as well.

```
/* the state the element animates FROM, on insertion */
@starting-style {
  .chip { opacity: 0; transform: translateY(14px) scale(.94); }
}
.chip { transition: opacity .5s ease, transform .5s cubic-bezier(.2,.8,.2,1); }

/* animating OUT to display:none — also newly possible */
.panel {
  transition: opacity .3s, display .3s allow-discrete;
}
.panel[hidden] { opacity: 0; display: none; }

/* what this replaces:
   el.style.opacity = 0;
   requestAnimationFrame(() => requestAnimationFrame(() => {
     el.style.opacity = 1;   // the infamous double-rAF
   }));                                                        */
```

---

### PLT-03 · Native tooltips and menus

*Popover API + anchor positioning*

**What it does**

`popover` gives top-layer rendering, light-dismiss and focus management with no JavaScript. CSS anchor positioning then pins it to its trigger with `anchor()`, and `position-try-fallbacks` flips it automatically when it would overflow.

**When to use it**

Every dropdown, tooltip and menu. **This replaces Floating UI, and it ends the z-index war permanently** — the top layer sits above everything regardless of stacking context. Anchor positioning is Chromium-only for now, so guard it.

```
<button popovertarget="card">Show</button>
<div id="card" popover>…</div>

/* no JS: top layer, light-dismiss, Esc, focus handling — all free */

button { anchor-name: --src; }
[popover] {
  position-anchor: --src;
  top:  anchor(bottom);
  left: anchor(left);
  margin-top: 8px;
  position-try-fallbacks: flip-block;   /* auto-flip when it would clip */
}

/* what this replaces: a positioning library, a portal, a z-index
   escalation, an outside-click handler, and an Esc listener      */
```

---

### PLT-04 · Animatable gradients

*@property*

**What it does**

Registering a custom property with a **type** makes it interpolable. An untyped `--angle` is just a string and jumps; a typed `<angle>` animates smoothly — which finally makes gradient angles and gradient colour stops animatable in pure CSS.

**When to use it**

Animated borders, conic loaders, hero backgrounds that drift. **Previously impossible without canvas or a stack of overlaid layers.** Also gives custom properties real defaults and inheritance control, which is worth it on its own.

```
@property --ang {
  syntax: "<angle>";          /* the type is what makes it animate */
  inherits: false;
  initial-value: 0deg;
}
@property --c1 {
  syntax: "<color>";
  inherits: false;
  initial-value: #B4633A;
}

.box {
  background: linear-gradient(var(--ang), var(--c1), #3A4E63 60%, #16171A);
  animation: spin 9s linear infinite, cycle 7s ease-in-out infinite alternate;
}
@keyframes spin  { to { --ang: 360deg; } }
@keyframes cycle { to { --c1: #C9A45C; } }

/* without @property, --ang is an unparsed string: the browser has no
   idea it is an angle, so it swaps at 50% instead of interpolating */
```

---

### PLT-05 · Component-level responsive

*container queries*

**What it does**

A component queries **its own width** rather than the viewport's. The same card can be one column in a sidebar and two columns in a main area, with no viewport breakpoint and no knowledge of where it was placed.

**When to use it**

Any component reused at more than one width — which is nearly all of them. **Viewport breakpoints have always been a proxy for the question you actually wanted to ask**, and the proxy breaks the moment a component moves.

```
.host  { container-type: inline-size; }

/* the card asks about its CONTAINER, not the window */
@container (min-width: 420px) {
  .card       { grid-template-columns: auto 1fr; column-gap: 20px; }
  .card .title{ font-size: 28px; }
}

/* name containers when nesting: */
.sidebar { container: side / inline-size; }
@container side (min-width: 300px) { … }

/* pairs with @scope to stop styles leaking between components:
   @scope (.card) to (.card .slot) { … }                        */
```

---

### PLT-06 · Carousels that know where they are

*scroll-snap events*

**What it does**

`scrollsnapchange` and `scrollsnapchanging` fire when the snap target changes, so a carousel can update dots, labels and state **without a scroll listener doing distance maths**.

**When to use it**

Any snapping carousel or gallery. Previously this meant a throttled scroll handler comparing offsets against every child every frame. **The browser already knows which item snapped** — this just tells you.

```
strip.addEventListener('scrollsnapchange', e => {
  // e.snapTargetInline / e.snapTargetBlock = the element that snapped
  setActive(e.snapTargetInline);
});

// fires DURING the gesture, before it settles — good for live labels
strip.addEventListener('scrollsnapchanging', e => {
  preview(e.snapTargetInline);
});

.strip { scroll-snap-type: x mandatory; overflow-x: auto; }
.strip > * { scroll-snap-align: center; }

// what this replaces: a passive scroll listener, a rAF throttle,
// getBoundingClientRect on every child, and an off-by-one bug
```

---

### IMG-01 · Feathered plate

*radial mask + blend mode*

**What it does**

An image is masked with a soft radial gradient so it has **no edge at all**, then set to a blend mode so the ground shows through it. Layer two or three at different depths and the page reads as atmosphere rather than as stacked pictures.

**When to use it**

**Every piece of additive texture** — fabric, florals, smoke, bokeh. This is the technique that turns a sourced stock image into a background nobody can identify as stock. The mask does the work; the blend mode decides whether it sits in light (`screen`) or in shadow (`multiply`).

```
.plate{
  position:absolute; background-size:cover; pointer-events:none;
  /* the whole trick — the image never has a hard edge */
  -webkit-mask-image: radial-gradient(ellipse 60% 62% at 50% 46%, #000 18%, transparent 82%);
          mask-image: radial-gradient(ellipse 60% 62% at 50% 46%, #000 18%, transparent 82%);
  mix-blend-mode: screen;   /* screen = sits in light · multiply = sits in shadow */
  opacity:.34;
}
/* the two stops are the dial: 18% solid centre, gone by 82%.
   Move the first toward 0 for a wisp, toward 50% for a plate.  */

// depth comes from moving them at DIFFERENT rates in the shared loop
plateA.style.transform = `translate3d(${mx*-0.02}px, ${scrollY*0.14}px, 0)`;
plateB.style.transform = `translate3d(${mx* 0.03}px, ${scrollY*0.22}px, 0)`;
```

---

### IMG-02 · Shaped frame

*border-radius as composition*

**What it does**

Three shapes, built entirely from `border-radius`, that make a grid of photographs read as a **composition** instead of a table: the arch, the lens and the pillar.

**When to use it**

Any mosaic or service grid. Mixing one arch, one circle and one soft rectangle across a grid does more for perceived design than any animation on the same grid. **Percentage radii are exempt from the 2px/3px rule** in KIT 01 — they are deliberate organic form, not a rounded box.

```
/* arch — flat bottom, domed top. The two-value / syntax is what
   makes the dome elliptical rather than a half-circle.          */
.arch  { aspect-ratio:4/5; border-radius: 50% 50% 3px 3px / 32% 32% 3px 3px; }

/* lens — a true circle, for one item only. Two circles is a pattern. */
.lens  { aspect-ratio:1;   border-radius: 50%; }

/* pillar — fully domed top, square foot */
.pillar{ aspect-ratio:3/4; border-radius: 999px 999px 3px 3px; }

/* the image goes INSIDE and overflows, so it can scale on hover
   without the frame moving                                       */
.fr { overflow:hidden }
.fr img { width:100%; height:100%; object-fit:cover;
          transition: transform .7s var(--e) }
.fr:hover img { transform: scale(1.06) }
```

---

### IMG-03 · Duotone release

*two blend layers, released by SCROLL*

> **THIS CARD SHIPPED A BROKEN PAGE. Read the guards before you use it.**
> The previous version released on **hover** and was recommended for "mixed-quality photo sets."
> A restaurant build followed both instructions: it applied `grayscale(1)` to its hero, and because
> the page was shown on an iPad and over Zoom, **hover never fired and the release never happened.**
> The signature image sat permanently grey. Two lessons, both now baked in:
> **(1) never gate a release on hover** — scroll is the only input guaranteed to exist;
> **(2) duotone is NOT the fix for a mixed set** — `scripts/grade.py` is. Grading converges a
> mismatched set to one look while keeping every photograph in full colour. Muting a set to hide
> that it doesn't match is the amateur move, and it is visible.

**HARD GUARDS — check all four before using this card**

1. **Never on food, drink, or anything a human would eat.** Not for a moment, not mid-animation.
   Check 48b fails it. (`imagesmith.py food` instead.)
2. **Never as the fix for a mixed photo set.** That is `grade.py`. Different problem, different tool.
3. **It must actually release, to FULL colour, driven by scroll** — `animation-timeline: view()`.
   An image that ends anywhere below `filter: none` is a dead photograph.
4. **Never on the hero.** The first image someone sees must be the real thing, in full colour.

**What it does**

The image is mapped to two brand colours — shadow via `multiply`, highlight via `screen` — and the
whole grade **lifts to true colour as the image crosses the viewport.** The payoff is the arrival of
colour, so the arrival must be guaranteed.

**When to use it**

A heritage or archival band ("since 1974") sitting beside full-colour present-day work. A craft or
process sequence where the reveal of colour is the point. A vertical where a muted grade is a real
brand decision — speakeasy, barber, tattoo, forge — declared in the manifest and applied
page-wide. **Both colours come from the measured ramp** (KIT 01), never eyeballed. Cross at least
40° of hue or it reads as a mistake.

```
@property --duo { syntax:"<number>"; initial-value:1; inherits:true }

.duo            { position:relative; isolation:isolate; --duo:1;
                  animation: duo-release linear both;
                  animation-timeline: view();
                  animation-range: entry 25% cover 55%; }
.duo img        { filter: grayscale(calc(var(--duo) * 1)) contrast(calc(1 + var(--duo)*.1)); }
.duo::before,
.duo::after     { content:""; position:absolute; inset:0; pointer-events:none; }

/* shadow stop and highlight stop — BOTH from the measured ramp (KIT 01) */
.duo::before    { background: var(--brand-900); mix-blend-mode: multiply; opacity: var(--duo); }
.duo::after     { background: var(--paper);     mix-blend-mode: screen;   opacity: calc(var(--duo) * .82); }

@keyframes duo-release { to { --duo: 0 } }

/* it MUST end at zero — a photograph that never reaches full colour is a dead photograph */

@supports not (animation-timeline: view()) {          /* older engines: release, never strand */
  .duo { --duo: 0 }
}
@media (prefers-reduced-motion: reduce) {
  .duo { --duo: 0; animation: none }                  /* reduced motion means COLOUR, not grey */
}

/* NEVER stack this with GL-09 dithering — they fight for the same role */
```

**Hover may be added on top as a bonus** (release early when the cursor arrives) — but the scroll
release must work with no pointer in the room.

---

### IMG-04 · Chromatic split

*channel offset by pointer velocity*

**What it does**

Red and blue copies of the image are offset a few pixels in opposite directions, scaled by how fast the pointer is moving. Stationary, it is invisible; moving, the image separates like a mis-registered print.

**When to use it**

Raw and editorial registers, and anywhere the brand has a print or risograph story. **Keep the maximum offset under 6px** — past that it stops reading as registration and starts reading as a broken image. Never on text, never on a face at rest.

```
/* three stacked copies of the same image */
.split i { position:absolute; inset:0; background-size:cover; }
.split i:nth-child(1){ mix-blend-mode:screen; filter:url(#redOnly)  }
.split i:nth-child(2){ mix-blend-mode:screen; filter:url(#blueOnly) }

// offset scales with pointer SPEED, not position — so it rewards
// movement and disappears the moment you stop
let px=0, py=0, v=0;
onpointermove = e => {
  v = Math.min(Math.hypot(e.clientX-px, e.clientY-py), 6);
  px = e.clientX; py = e.clientY;
};
// in the shared tick(): decay toward zero so it settles
v *= .9;
r.style.transform = `translate(${ v}px,0)`;
b.style.transform = `translate(${-v}px,0)`;
```

---

### IMG-05 · Type-masked image

*background-clip: text*

**What it does**

A photograph is painted **inside the letterforms** of a heading. The image can drift behind the type, so the words appear to be a window onto something moving.

**When to use it**

One word, once, at display size. It needs **heavy weight and tight tracking** to have enough interior area to show an image — at body weight it reads as noise. Always ship a solid `color` fallback first so the text is never invisible if the image fails to load.

```
.typemask{
  color: var(--ink);              /* fallback FIRST — never invisible text */
  font-weight: 800;               /* thin type has no interior to fill */
  letter-spacing: -.03em;
  background-image: url(texture.jpg);
  background-size: cover;
  background-position: center;
  -webkit-background-clip: text;
          background-clip: text;
  -webkit-text-fill-color: transparent;
}
/* drift the image, not the text — the window stays put */
@keyframes pan { to { background-position: 60% 40% } }
.typemask{ animation: pan 18s ease-in-out infinite alternate }

/* accessibility: the element must still contain real, selectable text */
```

---

### IMG-06 · Pointer image trail

*distance-gated image queue*

**What it does**

Moving the pointer drops images along its path, each scaling in and fading out behind it. New images appear only after the pointer has travelled a set distance, so the trail is even instead of clumping.

**When to use it**

Portfolio and gallery heroes where the work itself is the argument. **The distance gate is the whole craft** — without it a fast sweep spawns forty images and a slow one spawns none. Cap the pool and reuse nodes; never append unbounded.

```
const GAP = 110;              // px of travel before the next image
let last = {x:0,y:0}, i = 0;
const pool = [...host.children];  // fixed pool, reused — never append

host.addEventListener('pointermove', e => {
  const r = host.getBoundingClientRect();
  const x = e.clientX-r.left, y = e.clientY-r.top;
  if (Math.hypot(x-last.x, y-last.y) < GAP) return;   // the gate
  last = {x,y};
  const el = pool[i++ % pool.length];
  el.style.left = x+'px'; el.style.top = y+'px';
  el.classList.remove('on'); void el.offsetWidth;      // restart the animation
  el.classList.add('on');
});
/* .on { animation: pop .8s var(--e) forwards }
   @keyframes pop { from{opacity:1;transform:translate(-50%,-50%) scale(.85)}
                    to  {opacity:0;transform:translate(-50%,-50%) scale(1.05)} } */
```

---

### AMB-01 · Animated film grain

*canvas noise, throttled*

**What it does**

Regenerates a noise field a few times a second over the whole page at low opacity with `mix-blend-mode: overlay`. Flat colour fields stop looking like flat colour fields.

**When to use it**

Anywhere large gradients band, and any design that wants a photographic rather than digital surface. **Throttle to ~12fps** — grain regenerated every frame is both invisibly different and a needless GPU cost. Render at half resolution and let it scale up.

```
const c = canvas.getContext('2d');
let last = 0;

function frame(now){
  if (now - last < 80) return;              // ~12fps is plenty
  last = now;

  c.canvas.width  = innerWidth  >> 1;         // half res, scaled by CSS
  c.canvas.height = innerHeight >> 1;
  const d = c.createImageData(c.canvas.width, c.canvas.height);
  for (let i = 0; i < d.data.length; i += 4){
    const v = Math.random() * 255;
    d.data[i] = d.data[i+1] = d.data[i+2] = v;
    d.data[i+3] = 255;
  }
  c.putImageData(d, 0, 0);
}

/* CSS: position:fixed; inset:0; opacity:.045;
        mix-blend-mode:overlay; pointer-events:none */
```

---

### AMB-02 · Aurora drift

*blurred blobs, pure CSS*

**What it does**

Three or four large radial gradients, heavily blurred, drifting on long independent cycles. Because the periods are **coprime**, the composition never visibly repeats.

**When to use it**

Dark heroes and empty sections that need life without content. This is the mesh-gradient look, and the two things that make it work are **enough blur that no blob edge is ever visible** and slow enough motion that nobody catches it moving. Under 40px blur it reads as three circles.

```
/* the whole effect — no canvas, no JS */
.aurora   { position:absolute; inset:-20%; filter: blur(58px); opacity:.72; }
.aurora i { position:absolute; border-radius:50%; }

/* coprime durations so the loop never lines up */
.aurora i:nth-child(1){ animation: drift1 23s ease-in-out infinite alternate; }
.aurora i:nth-child(2){ animation: drift2 31s ease-in-out infinite alternate; }
.aurora i:nth-child(3){ animation: drift3 19s ease-in-out infinite alternate; }

@keyframes drift1 { to { transform: translate(22%, -14%) scale(1.25); } }

/* inset:-20% keeps blurred edges off screen — blur on a flush-fitting
   element produces a visible soft border all the way round           */
```

---

### AMB-03 · Dust motes with depth

*three parallax layers*

**What it does**

Slow drifting particles split across **three depth layers** — far ones small, dim and slow; near ones larger, brighter, blurred and moving several times faster, including on scroll.

**When to use it**

Interiors, archives, anything that should feel like air rather than vacuum. The depth split is what separates this from a screensaver: **one layer of uniform particles reads as decoration, three layers read as a room**.

```
const LAYERS = [
  { n: 34, speed: 0.06, size: 0.9, alpha: 0.16, blur: 0,   par: 0.15 },  // far
  { n: 20, speed: 0.14, size: 1.7, alpha: 0.26, blur: 0.6, par: 0.45 },  // mid
  { n: 9,  speed: 0.30, size: 3.4, alpha: 0.34, blur: 1.8, par: 1.00 },  // near
];

for (const L of LAYERS){
  for (const p of L.particles){
    p.x += Math.sin(t * 0.0002 + p.seed) * L.speed;   // lateral wander
    p.y -= L.speed * 0.4;                              // slow rise
    const y = p.y + scrollOffset * L.par;              // near layer moves most
    ctx.globalAlpha = L.alpha;
    ctx.filter = L.blur ? `blur(${L.blur}px)` : 'none';
    ctx.beginPath(); ctx.arc(p.x, y, L.size, 0, 6.283); ctx.fill();
  }
}
// blur on the NEAR layer, not the far one — that is how lenses behave,
// and inverting it is the tell that someone guessed                   */
```

---

### AMB-04 · Breathing on idle

*idle detection + micro-motion*

**What it does**

Content holds perfectly still while you interact, then — after a few seconds of no input — begins an almost imperceptible scale and shadow cycle. Any pointer or scroll movement stops it instantly.

**When to use it**

Landing pages that sit open on a second monitor, kiosks, anything left idle. It signals the page is **live rather than frozen**. Amplitude has to be tiny — **1.5% scale is the ceiling**; past that it reads as a page that won't sit still, which is worse than static.

```
let idleSince = performance.now();
const wake = () => { idleSince = performance.now(); };
['pointermove','scroll','keydown','pointerdown'].forEach(ev =>
  addEventListener(ev, wake, { passive: true }));

function frame(now){
  const idle = (now - idleSince) / 1000;
  const gate = Math.min(1, Math.max(0, (idle - 2.5) / 1.5));  // ease in after 2.5s

  const breath = Math.sin(now * 0.0009) * gate;               // ~7s period
  card.style.transform = `scale(${1 + breath * 0.015})`;      // 1.5% ceiling
  card.style.boxShadow = `0 ${16 + breath*10}px ${40 + breath*18}px
                          -22px rgba(0,0,0,${.55 + breath*.12})`;
}
// the shadow moving with the scale is what sells it as breathing
// rather than as a scale animation                                */
```

---

### AMB-05 · Caustics

*low-res canvas, upscaled*

**What it does**

Layered sine waves at different frequencies and drifts produce the rippling light pattern you get off water. Rendered at **one-sixth resolution** and scaled up with blur, so it costs almost nothing.

**When to use it**

Anything that should feel lit rather than filled — spas, pools, glass, coastal brands. **Rendering small and blurring up is the general trick** for any soft procedural texture: the blur hides the low resolution completely, and you pay for a fraction of the pixels.

```
// render tiny — 1/8 scale — then let CSS blur and stretch it
cv.width = (w / 6) | 0;  cv.height = (h / 6) | 0;

for (let y = 0; y < cv.height; y++){
  for (let x = 0; x < cv.width; x++){
    const u = x / cv.width * 6.0, v = y / cv.height * 6.0;
    // three drifting wave systems, multiplied not added
    let a = Math.sin(u * 1.7 + t * 0.7) * Math.sin(v * 2.1 - t * 0.5);
    let b = Math.sin(u * 2.9 - t * 0.4 + a) * Math.sin(v * 1.3 + t * 0.6);
    let c = Math.pow(Math.abs(a * b), 0.55);       // pow() sharpens the ridges
    …
  }
}

/* CSS does the rest */
canvas { filter: blur(9px) contrast(1.5); mix-blend-mode: screen; opacity:.55; }
```

---

### AMB-06 · Colour temperature drift

*scroll-mapped white balance*

**What it does**

A single overlay whose tint travels with scroll depth — warm at the top of the page, cool at the bottom. The eye reads it as light changing rather than as a colour effect, because nothing else about the page changes.

**When to use it**

Long scrolling pages with a narrative arc. It gives a reader an **unconscious sense of position** — how far in they are — without a progress bar. Keep total travel under ~14% opacity or it stops reading as light and starts reading as a filter.

```
// map scroll depth onto a warm→cool overlay
const p = scrollY / (document.body.scrollHeight - innerHeight);

const warm = [180,  99, 58];    // ember
const cool = [ 58,  78, 99];    // blueprint
const mix  = warm.map((c, i) => Math.round(c + (cool[i] - c) * p));

overlay.style.background =
  `linear-gradient(180deg, transparent, rgba(${mix.join()}, 0.14))`;

// 0.14 is the ceiling. Above that the page looks tinted;
// below it the reader feels the change without seeing it.  */
```# MATERIALS + REACTIVITY + DEPTH — built and measured 2026-08-21

Pure SVG filter primitives on a single `<rect>`. No image bytes, no requests, no JS — they survive a
JS-off load completely and cost nothing per frame. **Every number below was measured in real
Chromium**, cropped 8% inset at deviceScaleFactor 2.

> **Grade texture by macro σ, never overall σ.** Downsample to 22×22 (box filter) — which destroys
> grain and leaves only form — then take the standard deviation. **Floor: macro σ ≥ 4.**
> A dead summed-field sand scored overall σ **45.6** / macro σ **3.8**; the live version scored
> **10.7 / 7.8**. Overall contrast rewards noise and punishes form.

---

### MAT-01 · Plaster / stucco

*Calm, Craft, Luxury. Warm wall grounds behind type.*

mean luma **206** · overall σ **8.9** · macro σ **4.4**

```xml
<filter id="mat-plaster" x="0" y="0" width="100%" height="100%">
 <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" seed="7" result="n"/>
 <feDiffuseLighting in="n" surfaceScale="3" diffuseConstant="1.1" lighting-color="#e8d8c0">
  <feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting>
</filter>
```

---

### MAT-02 · Brick

*Raw, Community. Pattern carries it; the filter only roughens and grits.*

mean luma **61** · overall σ **20.2** · macro σ **7.5**

```xml
<pattern id="mat-brick-p" width="120" height="60" patternUnits="userSpaceOnUse">
 <rect width="120" height="60" fill="#4a2b21"/>
 <rect x="1" y="1" width="56" height="26" fill="#8f4a34"/>
 <rect x="61" y="1" width="56" height="26" fill="#7d4130"/>
 <rect x="-29" y="31" width="56" height="26" fill="#83452f"/>
 <rect x="31" y="31" width="56" height="26" fill="#96513a"/>
 <rect x="91" y="31" width="56" height="26" fill="#7a3f2e"/>
</pattern>
<filter id="mat-brick" x="-10%" y="-10%" width="120%" height="120%">
 <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="3" result="warp"/>
 <feDisplacementMap in="SourceGraphic" in2="warp" scale="5" xChannelSelector="R" yChannelSelector="G" result="rough"/>
 <feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="3" seed="11" result="grit"/>
 <feDiffuseLighting in="grit" surfaceScale="1.6" diffuseConstant="1" lighting-color="#fff" result="lit">
  <feDistantLight azimuth="225" elevation="45"/></feDiffuseLighting>
 <feBlend in="rough" in2="lit" mode="multiply"/>
</filter>
```

---

### MAT-03 · Wood

*Craft, Community. Anisotropic baseFrequency IS the grain.*

mean luma **143** · overall σ **28.1** · macro σ **8.4**

```xml
<filter id="mat-wood" x="0" y="0" width="100%" height="100%">
 <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.075" numOctaves="5" seed="5" result="g"/>
 <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .33 .33 .33 0 0" result="ga"/>
 <feComponentTransfer in="ga" result="band">
  <feFuncA type="table" tableValues="0 .42 .06 .7 .18 .92 .4 1"/></feComponentTransfer>
 <feDiffuseLighting in="band" surfaceScale="2.6" diffuseConstant="1" lighting-color="#b57a3f" result="lit">
  <feDistantLight azimuth="215" elevation="50"/></feDiffuseLighting>
 <feSpecularLighting in="band" surfaceScale="2.6" specularConstant=".3" specularExponent="16" lighting-color="#fff" result="sp">
  <feDistantLight azimuth="215" elevation="64"/></feSpecularLighting>
 <feComposite in="sp" in2="lit" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>
</filter>
```

---

### MAT-04 · Sand

*Calm, Luxury. Coastal, desert, spa. Raking light or no dunes.*

mean luma **124** · overall σ **10.7** · macro σ **7.8**

```xml
<filter id="mat-sand" x="0" y="0" width="100%" height="100%">
 <feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="3" seed="9" result="dune"/>
 <feDiffuseLighting in="dune" surfaceScale="7" diffuseConstant="1.15" lighting-color="#e8cb94" result="macro">
  <feDistantLight azimuth="248" elevation="22"/></feDiffuseLighting>
 <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="2" result="grain"/>
 <feDiffuseLighting in="grain" surfaceScale="1" diffuseConstant="1" lighting-color="#fff" result="mi">
  <feDistantLight azimuth="248" elevation="30"/></feDiffuseLighting>
 <feComponentTransfer in="mi" result="micro">
  <feFuncR type="linear" slope=".45" intercept=".55"/><feFuncG type="linear" slope=".45" intercept=".55"/><feFuncB type="linear" slope=".45" intercept=".55"/></feComponentTransfer>
 <feBlend in="macro" in2="micro" mode="multiply"/>
</filter>
```

---

### MAT-05 · Hammered metal

*Clinical, Luxury. Dark diffuse base + tight specular.*

mean luma **103** · overall σ **51.2** · macro σ **25.9**

```xml
<filter id="mat-metal" x="0" y="0" width="100%" height="100%">
 <feTurbulence type="turbulence" baseFrequency="0.028" numOctaves="2" seed="4" result="dent"/>
 <feDiffuseLighting in="dent" surfaceScale="3.2" diffuseConstant=".42" lighting-color="#79828c" result="d">
  <feDistantLight azimuth="212" elevation="42"/></feDiffuseLighting>
 <feSpecularLighting in="dent" surfaceScale="3.2" specularConstant=".85" specularExponent="42" lighting-color="#e6edf5" result="s">
  <feDistantLight azimuth="212" elevation="56"/></feSpecularLighting>
 <feComposite in="s" in2="d" operator="arithmetic" k1="0" k2="1" k3=".72" k4="0"/>
</filter>
```

---

### MAT-06 · Concrete

*Raw, Clinical. Needs an albedo stain layer — relief alone reads as grey nothing.*

mean luma **145** · overall σ **8.4** · macro σ **5.4**

```xml
<filter id="mat-concrete" x="0" y="0" width="100%" height="100%">
 <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="4" seed="21" result="stainN"/>
 <feColorMatrix in="stainN" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .33 .33 .33 0 0" result="sa"/>
 <feComponentTransfer in="sa" result="stain">
  <feFuncA type="linear" slope=".30" intercept=".70"/></feComponentTransfer>
 <feFlood flood-color="#b9b6b0" result="base"/>
 <feComposite in="base" in2="stain" operator="in" result="albedo"/>
 <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="6" result="mac"/>
 <feDiffuseLighting in="mac" surfaceScale="3" diffuseConstant="1.15" lighting-color="#fff" result="lmac">
  <feDistantLight azimuth="230" elevation="32"/></feDiffuseLighting>
 <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="13" result="pit"/>
 <feDiffuseLighting in="pit" surfaceScale=".9" diffuseConstant="1" lighting-color="#fff" result="lp">
  <feDistantLight azimuth="230" elevation="38"/></feDiffuseLighting>
 <feComponentTransfer in="lp" result="lmic">
  <feFuncR type="linear" slope=".38" intercept=".62"/><feFuncG type="linear" slope=".38" intercept=".62"/><feFuncB type="linear" slope=".38" intercept=".62"/></feComponentTransfer>
 <feBlend in="albedo" in2="lmac" mode="multiply" result="s1"/>
 <feBlend in="s1" in2="lmic" mode="multiply"/>
</filter>
```

---

### The trap that produced two dead materials

**Lighting primitives respond to the *slope* of the height field, not its amplitude.** A
high-frequency field has a far steeper local gradient than a low-frequency one at the same
amplitude. Sum them into one field and the fine grain **completely erases** the large form — the
macro layer is still mathematically present and contributes nothing you can see. Same class of bug
as a smoke shader whose highlight sat behind a `smoothstep` the noise never reached.

**Fix:** light each scale in its own pass, damp the fine pass with `feComponentTransfer`
(`slope .38–.45, intercept .55–.62`), then `feBlend mode="multiply"`. **Never sum height fields of
different frequencies.**

**If a material stays dead after two lighting passes, it wants albedo, not more light.** Concrete
needed a low-frequency stain via `feFlood` + `feComposite operator="in"` multiplied under the relief.

**`feDisplacementMap` pulls transparent pixels in from outside the filter region** — oversize the
source (`inset:-12%; width:124%; height:124%`) inside `overflow:hidden`, and widen the region to
`x="-10%" width="120%"`.

---

### REL-A / REL-B · diffuse vs specular, same height field

`feDiffuseLighting` is matte and describes **form** — walls, paper, stone, cloth.
`feSpecularLighting` is glints on black and describes **wetness or polish**. Composite it *onto* a
diffuse pass; never use it alone as a ground. **Specular output is premultiplied against black**,
which is why it looks like a different material rather than a brighter one.

---


## MEASURE ONCE — the helper every pointer effect needs

`getBoundingClientRect()` returns the **transformed** box. Read it on an element you are
also moving and you feed its own displacement back in: a magnetic button's pull weakens as it
approaches, a lifted card's centre drifts, a re-weighted glyph's width shifts. Verified — gBCR
reported 1230 on an element whose true `offsetTop` was 1200 under `translateY(30px)`.

Reading it per element per frame is also layout thrash. Cache the layout box and refresh only
when layout can actually change:

```js
const _boxes = new WeakMap();
function box(el){
  let b = _boxes.get(el);
  if (!b) {
    let x = 0, y = 0, n = el;
    while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    b = { left: x - scrollX, top: y - scrollY, width: el.offsetWidth, height: el.offsetHeight,
          _x: x, _y: y };
    _boxes.set(el, b);
  }
  b.left = b._x - scrollX; b.top = b._y - scrollY;   // cheap: no layout read
  return b;
}
addEventListener('resize', () => _boxes.clear(), { passive: true });
new ResizeObserver(() => _boxes.clear()).observe(document.body);
const btnBox = () => box(btn);
```

`offsetLeft`/`offsetTop`/`offsetWidth`/`offsetHeight` are **layout** values — transform-immune,
which is exactly why they are the right thing to measure against.

---

## Reactivity · REA-04 – REA-06

### REA-04 · Pointer-reactive warped ground

Two brand tones in opposition through `feDisplacementMap`, so the gradient never reads as a gradient. Battle-tested on a live build.

```css
· pointer-reactive warped ground ============ */
#rea04{overflow:clip}
#rea04 .ground{position:absolute;inset:-14%;z-index:0;
 background:
  radial-gradient(46% 52% at calc(var(--px)*100%) calc(var(--py)*100%),
    #c9642e 0%, rgba(201,100,46,0) 62%),
  radial-gradient(56% 60% at calc(100% - var(--px)*100%) calc(100% - var(--py)*100%),
    #2f6b4f 0%, rgba(47,107,79,0) 64%),
  #17140f;
 filter:url(#warp);
 transition:none}
#rea04 .wrap{position:relative;z-index:1}
```

```xml
<filter id="warp" x="-12%" y="-12%" width="124%" height="124%">
  <feTurbulence type="fractalNoise" baseFrequency="0.0016 0.0038" numOctaves="3" seed="17" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="118" xChannelSelector="R" yChannelSelector="G"/>
 </filter>
```

### REA-05 · Proximity weight

Emphasis by distance, not binary hover — the grid reads lit rather than switched. **Falloff is measured in CELL UNITS, not pixels**: `dx/r.width`, `dy/r.height`, falloff 2.2 cells. A fixed 300px radius is a tight spotlight on a wide grid and a whole-grid glow on a dense one. Measured after the fix: h-neighbour 0.321 vs v-neighbour 0.303, spread 0.018 — isotropic on any layout.

```css
· proximity weight ============ */
.pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.pcell{padding:26px 20px;background:#1a1713;position:relative;
 /* BASE STATE = fully legible. JS only adds emphasis. */
 color:#cbc3b8;
 transition:color 260ms var(--e), background-color 260ms var(--e)}
.pcell b{display:block;font-size:19px;font-weight:600;letter-spacing:-.01em;
 color:#efe9df;margin-bottom:3px}
.pcell span{font-size:13px;color:var(--dim)}
html.js .pcell{
 --prox:0;
 color:color-mix(in oklab, #cbc3b8, #efe9df calc(var(--prox)*100%));
 background-color:color-mix(in oklab, #1a1713, #2a241d calc(var(--prox)*100%));
 transition:none}
html.js .pcell b{
 letter-spacing:calc(-.01em + var(--prox)*.012em);
 transform:translateY(calc(var(--prox)*-2px));
 display:block}
```

### REA-06 · Press ripple

Pointer events, so it works identically for touch — the one reactivity effect that survives on a phone. Self-removes on `animationend`; no DOM leak.

```css
· press ripple ============ */
.rsurface{position:relative;overflow:hidden;background:#1a1713;
 min-height:220px;display:grid;place-items:center;cursor:pointer;
 border:1px solid #262019}
.rsurface .hint{color:var(--dim);font-size:14px;pointer-events:none}
.ripple{position:absolute;border-radius:50%;pointer-events:none;
 background:radial-gradient(circle, rgba(201,143,78,.42) 0%, rgba(201,143,78,0) 70%);
 transform:translate(-50%,-50%) scale(0);opacity:1;
 animation:rip 720ms var(--e) forwards}
@keyframes rip{to{transform:translate(-50%,-50%) scale(1);opacity:0}}
```

---

## Depth · DEP-04 – DEP-06

### DEP-04 · Aerial perspective

Depth from haze, contrast and blur — the cue the eye actually uses outdoors. **Silhouettes, not washes**: clip-path ridgelines, never solid bands. **Overscan the layers** (`bottom:-60px; height:calc(X% + 60px)`) — parallax travel of ±45px on a flush-anchored layer slides it off and exposes the FAR plane beneath the NEAR one, inverting the depth cue entirely.

```css
· aerial perspective ============ */
#dep04 .scene{position:relative;height:400px;overflow:hidden;
 background:linear-gradient(to top,#6d7f86 0%,#48606e 42%,#2d4356 100%)}
#dep04 .layer{position:absolute;left:-6%;right:-6%;bottom:-60px;will-change:transform}
/* overscan: parallax travel is +/-45px, so a layer anchored flush at bottom:0
   slides off and exposes the FAR plane beneath the NEAR one — inverting depth. */
/* far -> near : SILHOUETTES, not washes. Haze lifts, contrast rises, blur clears. */
#dep04 .l1{height:calc(70% + 60px);background:#5b7280;opacity:.55;filter:blur(2.2px);
 clip-path:polygon(0% 42%,7% 30%,14% 38%,23% 20%,31% 33%,40% 22%,49% 35%,58% 25%,
  67% 37%,76% 27%,85% 39%,93% 31%,100% 40%,100% 100%,0% 100%)}
#dep04 .l2{height:calc(52% + 60px);background:#2f4653;opacity:.82;filter:blur(.7px);
 clip-path:polygon(0% 46%,9% 26%,18% 40%,27% 18%,37% 34%,46% 21%,56% 38%,65% 24%,
  75% 41%,84% 28%,92% 43%,100% 33%,100% 100%,0% 100%)}
#dep04 .l3{height:calc(34% + 60px);background:#0f181d;opacity:1;
 clip-path:polygon(0% 52%,8% 34%,17% 48%,26% 26%,35% 44%,45% 30%,54% 47%,63% 32%,
  72% 50%,81% 36%,90% 52%,100% 40%,100% 100%,0% 100%)}
```

### DEP-05 · Contact shadow on entry

The card lands rather than fades. Shadow travels from tight-and-absent to soft-and-cast — that is what conveys weight. IntersectionObserver, unobserved after firing, so it never re-triggers on scroll-back.

```css
· contact shadow on entry ============ */
.slab{background:#e8e2d8;color:#17140f;padding:34px 30px;margin:0 auto;max-width:520px;
 box-shadow:0 1px 2px rgba(0,0,0,.5)}
html.js .slab[data-rv]{opacity:0;transform:translateY(26px);
 box-shadow:0 0px 0px rgba(0,0,0,.7)}
html.js .slab[data-rv="in"]{opacity:1;transform:translateY(0);
 box-shadow:0 22px 48px -12px rgba(0,0,0,.62), 0 2px 5px rgba(0,0,0,.4);
 transition:opacity var(--d2) var(--e), transform var(--d2) var(--e),
   box-shadow var(--d3) var(--e) 90ms}
```

### DEP-06 · Foreground occlusion

Content passes *behind* a foreground plane — the one depth cue easing cannot fake. **The foreground must differ from the plane behind it by ≥25 luma** or the occlusion reads as a crop.

```css
· foreground occlusion ============ */
#dep06 .stage{position:relative;height:520px;overflow:hidden;background:#41545e}
#dep06 .runner{position:absolute;left:50%;top:0;transform:translateX(-50%);
 width:min(420px,72%);background:#c98f4e;color:#17140f;padding:22px 24px;
 font-weight:600;z-index:1;will-change:transform;
 box-shadow:0 18px 40px -14px rgba(0,0,0,.6)}
/* the foreground must be a legibly DIFFERENT plane, or occlusion reads as a crop */
#dep06 .fg{position:absolute;left:0;right:0;bottom:0;height:44%;z-index:2;
 background:#0b1013;
 box-shadow:0 -18px 34px -8px rgba(0,0,0,.55)}
#dep06 .fgLabel{position:absolute;left:0;right:0;bottom:26px;z-index:3;text-align:center;
 color:#7d8c95;font-size:13px;letter-spacing:.04em}
```

---

### Verification standard these were built to

**18/18 interaction assertions**, driven with real pointer movement, real presses and real
scrolling — including no-JS base state visible, reduced-motion honoured, zero console errors, and
the reveal not re-triggering on scroll-back.

> **Interaction traces prove response, not legibility. Necessary, not sufficient.**

A fully green trace once certified two visually dead effects: one rendered as flat horizontal
washes, the other had a foreground plane indistinguishable from its background. Both passed every
movement assertion because they genuinely *did* respond — they just could not be read. Add pixel
checks: planes must separate by ≥40 luma across ≥3 readable plateaus, and the nearest plane must be
darkest at the bottom.
---

## The working source — REA-04…06 · DEP-04…06

All six ship from **one shared rAF loop** with a single pointer state, IntersectionObserver-gated so
only on-screen sections do work. Base state is fully visible; JS only enhances. **18/18 interaction
assertions pass**, including no-JS visible, reduced-motion honoured, and the reveal not re-triggering
on scroll-back.

### Shared scaffold

```css
:root{ --e:cubic-bezier(.16,1,.3,1); --px:.5; --py:.5; }
/* base state = visible. Only html.js hides, so a JS failure cannot blank the page. */
[data-rv]{opacity:1;transform:none;transition:opacity .7s var(--e),transform .9s var(--e)}
html.js [data-rv]{opacity:0;transform:translateY(16px)}
html.js [data-rv].on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){*{animation-duration:.001ms!important;transition-duration:.001ms!important}
  html.js [data-rv]{opacity:1;transform:none}}
```

```js
document.documentElement.className += ' js';
(() => {
 const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
 const root = document.documentElement;
 const lerp = (a,b,t) => a + (b-a)*t;

 /* ---- one shared pointer state + one shared rAF loop ---- */
 let tx=.5, ty=.5, cx=.5, cy=.5, lastX=.5, vel=0;
 addEventListener('pointermove', e => {
   tx = e.clientX / innerWidth; ty = e.clientY / innerHeight;
 }, {passive:true});

 const cells = [...document.querySelectorAll('.pcell')];
 const live = new Set();          // only sections in view do work
 const io = new IntersectionObserver(es => es.forEach(e => {
   e.isIntersecting ? live.add(e.target) : live.delete(e.target);
 }), {rootMargin:'80px'});
 document.querySelectorAll('section').forEach(s => io.observe(s));

 const sec = id => document.getElementById(id);
 const l1=document.querySelector('#dep04 .l1'), l2=document.querySelector('#dep04 .l2'),
       l3=document.querySelector('#dep04 .l3'), sc04=sec('sc04'),
       rn06=document.getElementById('rn06'), st06=document.getElementById('st06');

 function frame(){
   cx = lerp(cx, tx, .085); cy = lerp(cy, ty, .085);
   vel = Math.min(1, Math.abs(cx-lastX)*26); lastX = cx;
   root.style.setProperty('--px', cx.toFixed(4));
   root.style.setProperty('--py', cy.toFixed(4));

   /* REA-05 proximity — only while its section is on screen */
   if (live.has(sec('rea05'))) {
     const mx = cx*innerWidth, my = cy*innerHeight;
     for (const c of cells){
       const r = box(c);                  // cached layout box, not the transformed one
       // Distance in CELL UNITS, not pixels: an adjacent cell is always ~1.0
       // whatever the grid's aspect. A fixed px radius reads as a tight spotlight
       // on a wide grid and a whole-grid glow on a dense one.
       const dx = (mx-(r.left+r.width/2))  / r.width;
       const dy = (my-(r.top +r.height/2)) / r.height;
       const d = Math.hypot(dx,dy);
       const p = Math.max(0, 1 - d/2.2);               // 2.2 cells of falloff
       c.style.setProperty('--prox', (p*p).toFixed(3)); // eased
     }
   }
   /* DEP-04 aerial parallax */
   if (live.has(sec('dep04'))) {
     const r = sc04.getBoundingClientRect();
     const t = (innerHeight - r.top) / (innerHeight + r.height); // 0..1
     for (const [el,sp] of [[l1,.16],[l2,.34],[l3,.60]])
       el.style.transform = `translate3d(0,${((t-.5)*sp*150).toFixed(2)}px,0)`;
   }
   /* DEP-06 occlusion runner */
   if (live.has(sec('dep06'))) {
     const r = st06.getBoundingClientRect();
     const t = Math.max(0, Math.min(1, (innerHeight - r.top)/(innerHeight + r.height)));
     rn06.style.transform = `translateX(-50%) translate3d(0,${(t*470).toFixed(1)}px,0)`;
   }
   requestAnimationFrame(frame);
 }
 if (!RM) requestAnimationFrame(frame);

 /* REA-06 press ripple */
 const rs = document.getElementById('rs');
 rs.addEventListener('pointerdown', e => {
   const r = rs.getBoundingClientRect();
   const el = document.createElement('span');
   el.className = 'ripple';
   const s = Math.max(r.width, r.height) * 1.6;
   el.style.cssText = `left:${e.clientX-r.left}px;top:${e.clientY-r.top}px;width:${s}px;height:${s}px`;
   rs.appendChild(el);
   el.addEventListener('animationend', () => el.remove());
 });

 /* DEP-05 entry — once, never re-triggers on scroll back */
 const rio = new IntersectionObserver(es => es.forEach(e => {
   if (e.isIntersecting){ e.target.dataset.rv = 'in'; rio.unobserve(e.target); }
 }), {threshold:.35});
 document.querySelectorAll('[data-rv]').forEach(el => rio.observe(el));
})();
```

# GAP EFFECTS · SVG-01 · VID-01 · FRM-01 · ACC-01 · TXP-01 · VFA-01

Techniques that appear on nearly every page we build and had no card. All six verified in real
Chromium — path length measured, `:user-invalid` fired, exclusive accordion closed its sibling,
`textPath` measured >80px, variable axis animated, zero console errors.

### SVG-01 · Path draw

Logo draw-in, line illustration, a rule that writes itself under a heading. An award-site staple and one of the cheapest premium signals available.

```html
<svg class="draw"><path d="M6 70 C 60 10, 120 10, 175 45 S 300 90, 394 22"/></svg>
```

```css
/* SVG-01 path draw */
.draw path{stroke:var(--acc);stroke-width:2;fill:none;
  stroke-dasharray:var(--len);stroke-dashoffset:var(--len);
  transition:stroke-dashoffset 1.4s var(--e)}
.draw.on path{stroke-dashoffset:0}
```

**The trap:** a hard-coded `stroke-dasharray` is wrong for every path but the one you measured it on. Read the real length at runtime:

```js
for (const s of document.querySelectorAll('.draw')) {
  const p = s.querySelector('path');
  s.style.setProperty('--len', p.getTotalLength());
}
new IntersectionObserver((es, o) => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); }
}), { threshold: .4 }).observe(document.querySelector('.draw'));
```

---

### VID-01 · Muted looping video ground

**Video is doing the work people assume WebGL does.** One award winner ships 34 `<video>` and zero canvas. Cheaper than a shader, indexable, and it degrades to a poster frame.

```html
<div class="vidwrap">
  <video autoplay muted loop playsinline poster="poster.jpg"></video>
  <div class="scrim"></div>
</div>
```

```css
/* VID-01 masked video */
.vidwrap{position:relative;height:280px;overflow:hidden;background:#1a1713}
.vidwrap video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.vidwrap .scrim{position:absolute;inset:0;background:linear-gradient(to top,var(--bg) 2%,transparent 60%)}
```

**Always ship a `poster`** — without one the box is empty until the first frame decodes, and that is the LCP. `playsinline` or iOS takes it fullscreen. Budget the file: a hero video that costs more than the page is a speed promise you broke.

---

### FRM-01 · Field states that carry their own validation

Every booking, quote and contact page has a form, and the form is almost always the ugliest thing on it. `:user-invalid` fires **only after the user has actually interacted** — unlike `:invalid`, which paints an empty required field red on load.

```html
<div class="field">
  <input id="em" type="email" placeholder=" " required>
  <label for="em">Email address</label>
  <span class="err">Enter a valid email</span>
</div>
```

```css
/* FRM-01 input states */
.field{position:relative;margin:0 0 22px;max-width:420px}
.field input{width:100%;padding:22px 14px 8px;background:#1a1713;color:var(--ink);
  border:1px solid #2a241d;border-radius:2px;font:inherit;outline:none;
  transition:border-color .22s var(--e),background .22s var(--e)}
.field label{position:absolute;left:14px;top:16px;color:var(--dim);font-size:15px;pointer-events:none;
  transition:transform .22s var(--e),font-size .22s var(--e),color .22s var(--e);transform-origin:left top}
.field input:focus{border-color:var(--acc);background:#201b16}
.field input:focus + label,
.field input:not(:placeholder-shown) + label{transform:translateY(-11px) scale(.78);color:var(--acc)}
.field input:user-invalid{border-color:#b3543c}
.field input:user-invalid ~ .err{opacity:1;transform:none}
.err{display:block;margin-top:5px;font-size:12.5px;color:#b3543c;opacity:0;transform:translateY(-3px);
  transition:opacity .2s,transform .2s}
```

`placeholder=" "` (a single space) is what makes `:not(:placeholder-shown)` work as a "has content" test. The floating label is CSS only — no JS, no library.

---

### ACC-01 · Exclusive accordion, no JS

FAQ sections appear in nearly every vertical. `name=` on `<details>` makes them mutually exclusive natively — opening one closes the others, with zero script.

```html
<details name="faq"><summary>Do you take walk-ins?</summary>
  <div class="ans">Yes, until 6pm.</div></details>
<details name="faq"><summary>Where do I park?</summary>
  <div class="ans">Free lot behind the building.</div></details>
```

```css
/* ACC-01 exclusive accordion */
.faq details{border-bottom:1px solid #2a241d}
.faq summary{list-style:none;cursor:pointer;padding:16px 0;font-weight:600;display:flex;justify-content:space-between}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";color:var(--acc);transition:transform .25s var(--e)}
.faq details[open] summary::after{transform:rotate(45deg)}
.faq .ans{padding:0 0 16px;color:var(--dim)}
@supports (interpolate-size:allow-keywords){
  :root{interpolate-size:allow-keywords}
  .faq details::details-content{block-size:0;overflow:hidden;
    transition:block-size .32s var(--e),content-visibility .32s allow-discrete}
  .faq details[open]::details-content{block-size:auto}}
```

**Animating it open** needs `interpolate-size: allow-keywords` and `::details-content`, which is Chromium-only — so put it behind `@supports`. Everywhere else it snaps, which is fine. The content stays in the DOM and searchable either way.

---

### TXP-01 · Text on a path

Circular badges, curved headlines, a rotating seal around a mark. Reads as bespoke and costs nothing.

```html
<svg class="onpath" viewBox="0 0 200 200">
  <defs><path id="circ" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"/></defs>
  <text><textPath href="#circ">BAKED FRESH DAILY · SINCE 2012 · </textPath></text>
</svg>
```

```css
/* TXP-01 text on a path */
.onpath text{fill:var(--acc);font:600 13px/1 system-ui;letter-spacing:.22em;text-transform:uppercase}
.onpath{animation:spin 26s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
```

Repeat the string with a separator so the loop has no visible seam. Rotate the **whole `<svg>`**, never the `<textPath>`.

---

### VFA-01 · Variable font axis response

Animating `font-variation-settings` rather than swapping weights — the transition is continuous instead of a jump, and it ships one file instead of four.

```html
<div class="vf">Hover this headline</div>
```

```css
/* VFA-01 variable axis on scroll/hover */
.vf{font-family:"Inter var",system-ui;font-size:clamp(34px,7vw,84px);line-height:.95;letter-spacing:-.04em;
  font-variation-settings:"wght" var(--w,400);transition:font-variation-settings .4s var(--e)}
.vf:hover{--w:750}
```

**Only works on a genuine variable font** — check the family actually exposes the axis before using it, or nothing moves. Keep display weight at 400 at rest; this is for the response, not the resting state.

---

## Two CSS traps that cost real time

**`ch` resolves against the *parent's* font-size, not the child's.** A `max-width: 60ch` on a
wrapper measures the wrapper's font, so the line length you get is not the line length you asked
for. Put the measure on the element that carries the type.

**A canvas sized once while hidden stays 0×0 forever.** It measures on load, and only re-measures
on window `resize` — which switching a tab or opening an accordion never fires. Dispatch a
synthetic `resize` when the panel becomes visible, or size it from a `ResizeObserver`.