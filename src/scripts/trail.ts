import source from "./trail.ts?raw";

// The cover: a photo on a painted wall, wearing a ninja drawn with marks (public/hero/ninja.svg says where
// and how dense). Behind it all is this very file: it shows wherever the pointer passes, and everywhere once
// the visitor scrolls: the photo turns into code, the code comes off the wall, and the footage is left.
// One full-screen shader, so every frame costs the same however many letters are on screen.
const hero = document.querySelector<HTMLElement>("[data-hero]");
const cover = hero?.querySelector<HTMLElement>("[data-cover]");
const canvas = cover?.querySelector<HTMLCanvasElement>("[data-trail]");
const still = cover?.querySelector<HTMLImageElement>("[data-figure]");
const ui = cover?.querySelector<HTMLElement>("[data-cover-ui]");

const COLS = 128;
const ROWS = 64;
const WAKE = 6; // points the pointer drags behind it
const MARKS = ".:-=+*%#@"; // from thin to dense
const WORDS = 2; // [data-calm] boxes the marks stay out of

const VERTEX = `attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`;
const FRAGMENT = `
precision highp float;
uniform vec2 uSize, uCell, uWallSize, uSheet;
uniform vec4 uFigure, uText[${WORDS}];
uniform vec3 uWake[${WAKE}], uInk, uAccent;
uniform float uDpr, uTime, uIn, uOut, uMark;
uniform sampler2D uWallMap, uFigureMap, uCodeMap, uNinjaMap;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec4 figure(vec2 p) {
  vec2 u = (p - uFigure.xy) / uFigure.zw;
  if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return vec4(0.);
  return texture2D(uFigureMap, u);
}
// The drawing, in the units of its file. The wind takes it by the loose ends, more the further from the neck.
vec4 ninja(vec2 p) {
  vec2 u = (p - uFigure.xy) / uFigure.zw * vec2(1080., 1440.);
  float loose = clamp((240. - u.x) / 900., 0., 1.);
  u.y += loose * (sin(u.x * .008 + uTime * 1.6) * 58. + sin(u.x * .019 + uTime * 2.7) * 20.);
  u = (u + vec2(900., 60.)) / vec2(2100., 1500.);
  return texture2D(uNinjaMap, u) * step(0., u.x) * step(u.x, 1.) * step(0., u.y);
}
float light(vec4 c) { return pow(clamp(dot(c.rgb, vec3(.3, .59, .11)), 0., 1.), .55); }

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 id = floor(p / uCell), mid = (id + .5) * uCell;
  float dice = hash(id + 7.), cloud = noise(id * vec2(.09, .16));

  // The pointer and its wake.
  float lens = 0.;
  for (int i = 0; i < ${WAKE}; i++) {
    float reach = 128. - float(i) * 14.;
    lens = max(lens, uWake[i].z * smoothstep(reach, reach * .25, distance(mid, uWake[i].xy) + (cloud - .5) * 60.));
  }

  // The wall, warmed a little by the pointer. Covers the screen like object-fit: cover.
  float cover = max(uSize.x / uWallSize.x, uSize.y / uWallSize.y);
  vec3 wall = texture2D(uWallMap, (p - uSize * .5) / (uWallSize * cover) + .5).rgb * (1. + lens * .35);

  // Letters: rows of the file, each one typing past at its own pace.
  float pace = .5 + 1.6 * hash(vec2(id.y, 3.));
  vec2 slot = mod(vec2(id.x + floor(uTime * pace), id.y), vec2(${COLS}., ${ROWS}.));
  float letter = texture2D(uCodeMap, (slot + fract(p / uCell)) * uCell / uSheet).a;

  // The figure. Cells of it drop off at its cut edge, and turn to code under the pointer, on arrival and on leaving.
  float across = (mid.x - uFigure.x) / uFigure.z;
  float kept = step(dice * .96 + .02, smoothstep(.0, .2, across + (cloud - .5) * .16));
  vec4 here = figure(p) * kept, cell = figure(mid) * kept;
  float arrive = 1. - smoothstep(0., .25, uIn * 1.25 - (across * .5 + cloud * .5));
  float leave = smoothstep(0., .2, uOut * 2.2 - (across * .55 + cloud * .45));
  float asCode = step(dice * .96 + .02, max(lens, max(arrive, leave)));

  float calm = 1.; // never behind the words
  for (int i = 0; i < ${WORDS}; i++) {
    vec2 away = max(uText[i].xy - mid, mid - uText[i].zw);
    calm = min(calm, smoothstep(8., 110., max(away.x, away.y)));
  }
  float glow = lens * calm * .8;

  vec3 tint = mix(uInk, uAccent, clamp(lens * 1.3, 0., 1.));
  vec3 photo = pow(here.rgb, vec3(.86)) + wall * (1. - here.a);
  float shade = cell.a * smoothstep(-.05, .3, across + (cloud - .5) * .3); // no hard line where the photo ends
  vec3 code = mix(wall, wall * .22, shade) + tint * letter * shade * (.16 + 1.1 * light(cell));
  float body = step(.35, cell.a) * asCode;
  vec3 color = mix(photo, code, body);
  color += tint * letter * glow * (1. - mix(max(cell.a, here.a), shade, body)) * 1.05;

  // The ninja: scarf cloth on the wall, then the marks over everything. The pointer pushes them aside.
  vec2 spot = floor(p / uMark), middle = (spot + .5) * uMark, off = middle - uWake[0].xy;
  float push = uWake[0].z * smoothstep(170., 10., length(off));
  float seed = hash(spot + 3.), come = smoothstep(0., .3, uIn * 1.6 - .3 - middle.x / uSize.x * .7 - seed * .3);
  float weave = noise(vec2(p.x * .012 + p.y * .02, p.y * .16 - p.x * .05)), torn = noise(p * vec2(.018, .06) + 9.);
  float cloth = ninja(p).g * smoothstep(.1, .3, torn) * (1. - here.a) * come * calm;
  color = mix(color, uAccent * (.22 + .95 * weave * weave), cloth);
  float dense = ninja(middle - off / max(length(off), 1.) * push * 54.).r * come;
  for (int i = 0; i < ${WORDS}; i++) {
    vec2 away = max(uText[i].xy - middle, middle - uText[i].zw);
    dense *= smoothstep(2., 26., max(away.x, away.y));
  }
  dense *= .74 + .26 * hash(spot + floor(uTime * 2.5 + seed * 9.));
  float level = floor(dense * ${MARKS.length}.99);
  vec2 slice = vec2(level - 1. + fract(p.x / uMark), fract(p.y / uMark)) * uMark;
  float mark = level < 1. ? 0. : texture2D(uCodeMap, (vec2(0., uCell.y * ${ROWS}.) + slice) / uSheet).a;
  color = mix(color, mix(uInk, uAccent, push), mark * (.62 + .38 * dense) * (1. - leave));

  // Leaving: cells drop out one by one; the last thing each one shows is its letter.
  float order = cloud * .6 + dice * .25 + (1. - mid.y / uSize.y) * .15;
  float gone = uOut * 1.7 - .55 - order;
  float solid = 1. - smoothstep(0., .02, gone);
  float last = letter * smoothstep(.16, 0., gone) * step(.001, gone) * (1. - smoothstep(.92, 1., uOut));
  gl_FragColor = vec4(color * solid + uAccent * last, max(solid, last));
}`;

function start(gl: WebGLRenderingContext, wall: HTMLImageElement, figure: HTMLImageElement, ninja: HTMLImageElement) {
  const { canvas } = gl as { canvas: HTMLCanvasElement };
  const program = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "shader");
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const [uTime, uIn, uOut, uWake] = ["uTime", "uIn", "uOut", "uWake"].map(at);
  const textures = [0, 1, 2, 3].map(() => gl.createTexture());
  function paint(unit: number, image: TexImageSource) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const size of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, size, gl.LINEAR);
  }
  ["uWallMap", "uFigureMap", "uCodeMap", "uNinjaMap"].forEach((name, unit) => gl.uniform1i(at(name), unit));
  paint(0, wall);
  paint(1, figure);
  paint(3, ninja);
  gl.uniform2f(at("uWallSize"), wall.naturalWidth, wall.naturalHeight);

  const style = getComputedStyle(document.documentElement);
  for (const [name, token] of [["uInk", "--color-ink"], ["uAccent", "--color-accent"]]) {
    const hex = style.getPropertyValue(token).trim();
    gl.uniform3fv(at(name), [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
  }

  const text = source.replace(/\s+/g, " ");
  const tile = document.createElement("canvas");
  let width = 0;
  let height = 0;
  let box = { x: 0, y: 0, w: 1, h: 1 };

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);

    const [cw, ch] = width < 768 ? [6.6, 11] : [8.4, 14];
    // Whole pixels per letter, so the sheet of code samples sharp.
    const [w, h] = [Math.round(cw * dpr), Math.round(ch * dpr)];
    tile.width = w * COLS;
    const m = Math.round((width < 768 ? 8 : 12) * dpr);
    tile.height = h * ROWS + m; // the last row holds the marks, in square cells
    const ink = tile.getContext("2d")!;
    ink.font = `400 ${h * 0.86}px "Chivo Mono", monospace`;
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    ink.fillStyle = "#fff";
    for (let i = 0; i < COLS * ROWS; i++) ink.fillText(text[i % text.length], ((i % COLS) + 0.5) * w, (Math.floor(i / COLS) + 0.54) * h);
    ink.font = `400 ${m * 1.05}px "Chivo Mono", monospace`;
    [...MARKS].forEach((mark, i) => ink.fillText(mark, (i + 0.5) * m, h * ROWS + 0.54 * m));
    paint(2, tile);

    // The still is laid out by CSS; the shader draws the figure on the same spot.
    const base = canvas.getBoundingClientRect();
    const f = still!.getBoundingClientRect();
    box = { x: f.left - base.left, y: f.top - base.top, w: f.width, h: f.height };
    gl.uniform2f(at("uSize"), width, height);
    gl.uniform2f(at("uCell"), w / dpr, h / dpr);
    gl.uniform2f(at("uSheet"), tile.width / dpr, tile.height / dpr);
    gl.uniform1f(at("uMark"), m / dpr);
    gl.uniform1f(at("uDpr"), dpr);
    gl.uniform4f(at("uFigure"), box.x, box.y, box.w, box.h);
    const words = [...cover!.querySelectorAll("[data-calm]")].flatMap((el) => {
      const r = el.getBoundingClientRect();
      return [r.left - base.left, r.top - base.top, r.right - base.left, r.bottom - base.top];
    });
    gl.uniform4fv(at("uText"), words);
  }

  // Each point follows the one before it. With no pointer (or a finger) the first one wanders over the trail.
  const wake = Array.from({ length: WAKE }, () => ({ x: 0, y: 0 }));
  const pointer = { x: 0, y: 0, on: false };
  let strength = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const top = canvas.getBoundingClientRect().top;
    if (!pointer.on && strength < 0.05) wake.forEach((w) => Object.assign(w, { x: e.clientX, y: e.clientY - top }));
    Object.assign(pointer, { x: e.clientX, y: e.clientY - top, on: true });
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => (pointer.on = false));
  const touch = matchMedia("(hover: none)").matches;

  let out = 0;
  let last = 0;
  let clock = 0;
  let raf = 0;
  const values = new Float32Array(WAKE * 3);

  function frame(now: number) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (!document.documentElement.classList.contains("loading")) clock += dt; // arrives once the loader opens
    const goal = touch
      ? { x: box.x + box.w * (0.3 + 0.36 * Math.sin(clock * 0.5)), y: box.y + box.h * (0.62 + 0.24 * Math.sin(clock * 0.37 + 1)) }
      : pointer;
    strength += ((touch || pointer.on ? 1 : 0) - strength) * (1 - Math.exp(-dt * 6));
    wake.forEach((w, i) => {
      const to = i ? wake[i - 1] : goal;
      const pull = 1 - Math.exp(-dt * (i ? 11 : 20));
      w.x += (to.x - w.x) * pull;
      w.y += (to.y - w.y) * pull;
      values.set([w.x, w.y, strength], i * 3);
    });
    gl.uniform3fv(uWake, values);
    gl.uniform1f(uTime, clock);
    gl.uniform1f(uIn, Math.min(1, clock / 1.6));
    gl.uniform1f(uOut, out);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = out < 1 ? requestAnimationFrame(frame) : 0;
    if (!raf) last = 0;
  }

  resize();
  addEventListener("resize", resize);
  document.fonts.load('400 14px "Chivo Mono"').then(resize);
  canvas.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(raf);
    cover!.removeAttribute("data-live");
    cover!.setAttribute("data-still", "");
  });
  raf = requestAnimationFrame(frame);

  return (value: number) => {
    out = value;
    if (!raf && out < 1) raf = requestAnimationFrame(frame);
  };
}

if (hero && cover && canvas && still && ui) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let leave: ((value: number) => void) | undefined;

  if (!reduce) {
    const [wall, ninja] = [cover.dataset.wall!, cover.dataset.ninja!].map((src) => Object.assign(new Image(), { src }));
    Promise.all([wall, ninja, still].map((image) => image.decode()))
      .then(() => {
        const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
        if (!gl) throw new Error("No WebGL");
        leave = start(gl, wall, still, ninja);
        cover.setAttribute("data-live", "");
        update();
      })
      .catch(() => cover.setAttribute("data-still", ""))
      .finally(() => dispatchEvent(new Event("coverready")));
  }

  function update() {
    if (reduce) return;
    const t = Math.min(1, Math.max(0, -hero!.getBoundingClientRect().top / (Number(hero!.dataset.introScreens) * cover!.clientHeight)));
    leave?.(t);
    const fade = Math.max(0, 1 - t * 3.2);
    ui!.style.opacity = String(fade);
    ui!.style.transform = `translateY(${(1 - fade) * -40}px)`;
    ui!.style.visibility = fade > 0 ? "visible" : "hidden";
    if (cover!.hasAttribute("data-still")) cover!.style.opacity = String(1 - t);
    cover!.style.visibility = t < 1 ? "visible" : "hidden";
    hero!.toggleAttribute("data-revealed", t > 0.7);
  }
  update();
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
}
