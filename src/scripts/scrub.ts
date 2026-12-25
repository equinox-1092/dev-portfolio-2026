import { follow } from "./smooth";

// Scroll-scrubbed phone: each [data-scrub] section draws a frame sequence on its canvas, picked by
// how far the section has scrolled. Wide screens use the landscape take, the rest the upright one.
const WIDE = matchMedia("(min-width: 64rem) and (min-aspect-ratio: 1/1)");
const clamp = (v: number) => Math.min(1, Math.max(0, v));

function setup(section: HTMLElement) {
  const canvas = section.querySelector("canvas");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  const total = Number(section.dataset.frames);
  const lead = Number(section.dataset.lead ?? 0); // screens of scroll before the section reaches the top
  const steps = Array.from(section.querySelectorAll<HTMLElement>("[data-layer]"));
  const play = steps.length ? 0.3 : 1; // with layers to visit, the phone opens in the first 30%

  let frames: (HTMLImageElement | undefined)[] = [];
  let target = 0;
  let current = 0;
  let drawn = -1;
  let raf = 0;
  let started = false;
  let active = -1;
  const light = { at: 0, on: 0 }; // which layer is lit, and how much the rest is dimmed
  let layers: HTMLImageElement[] = []; // each layer cut out of the last frame, in the same frame size
  const ground = getComputedStyle(document.documentElement).getPropertyValue("--color-bg");
  let box = { x: 0, y: 0, w: 0, h: 0 }; // the drawn frame, in CSS pixels

  function nearest(i: number) {
    for (let d = 0; d < total; d++) {
      if (frames[i - d]) return i - d;
      if (frames[i + d]) return i + d;
    }
    return -1;
  }

  function draw(force = false) {
    const i = nearest(Math.round(current));
    if (i < 0 || (i === drawn && !force)) return;
    const img = frames[i]!;
    const { clientWidth: cw, clientHeight: ch } = canvas!;
    const ratio = img.naturalWidth / img.naturalHeight;
    // Landscape covers the screen, keeping the phone's side; upright sits between heading and list.
    const h = WIDE.matches ? Math.max(ch, cw / ratio) : ch * 0.88;
    const w = h * ratio;
    box = { x: (cw - w) * (WIDE.matches ? 0.8 : 0.5), y: WIDE.matches ? (ch - h) / 2 : ch * 0.125, w, h };
    const k = canvas!.width / cw;
    ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
    ctx!.drawImage(img, box.x * k, box.y * k, w * k, h * k);
    spotlight();
    drawn = i;
  }

  function load() {
    const prefix = WIDE.matches ? section.dataset.wide! : section.dataset.tall!;
    const batch: typeof frames = (frames = new Array(total));
    drawn = -1;
    layers = steps.map((_, i) => {
      const img = new Image();
      img.onload = () => draw(true);
      img.src = `${prefix.replace("open", "layer")}${i + 1}.webp`;
      return img;
    });
    // Every 6th frame first so scrubbing works early; the gaps fill in after.
    Array.from({ length: total }, (_, i) => i)
      .sort((a, b) => Number(a % 6 !== 0) - Number(b % 6 !== 0) || a - b)
      .forEach((i) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          batch[i] = img;
          if (batch === frames && Math.abs(i - current) <= Math.abs(drawn - current)) draw(true);
          if (batch === frames && drawn < 0) draw(true);
        };
        img.src = `${prefix}${String(i + 1).padStart(3, "0")}.webp`;
      });
  }

  // The whole phone goes dim and the layer in turn is drawn again on top, cut to its own shape; between
  // two layers one fades into the other. The cut-outs match the last frame only, so the light leaves with it.
  function spotlight() {
    const on = light.on * clamp(1 - (total - 1 - current) / 3);
    if (on < 0.01) return;
    const k = canvas!.width / canvas!.clientWidth;
    ctx!.globalAlpha = on * 0.72;
    ctx!.fillStyle = ground;
    ctx!.fillRect(0, 0, canvas!.width, canvas!.height);
    layers.forEach((img, i) => {
      const share = 1 - Math.abs(light.at - i);
      if (share <= 0 || !img.complete || !img.naturalWidth) return;
      ctx!.globalAlpha = on * share;
      ctx!.drawImage(img, box.x * k, box.y * k, box.w * k, box.h * k);
    });
    ctx!.globalAlpha = 1;
  }

  function visit(step: number) {
    if (step === active) return;
    if (active < 0) light.at = Math.max(0, step); // first light lands on its layer, no slide
    active = step;
    section.toggleAttribute("data-visiting", step >= 0);
    steps.forEach((el, i) => el.toggleAttribute("data-active", i === step));
  }

  function tick() {
    current += (target - current) * follow(0.2);
    if (Math.abs(target - current) < 0.05) current = target;
    const on = active >= 0 ? 1 : 0;
    const moving = Math.abs(light.on - on) > 0.01 || (on === 1 && Math.abs(light.at - active) > 0.005);
    light.on = moving ? light.on + (on - light.on) * 0.12 : on;
    if (on) light.at = moving ? light.at + (active - light.at) * 0.12 : active;
    draw(moving || (steps.length > 0 && current !== target));
    raf = current === target && !moving ? 0 : requestAnimationFrame(tick);
  }

  function update() {
    const rect = section.getBoundingClientRect();
    const vh = canvas!.parentElement!.clientHeight; // the pinned screen: steady while a phone's bars hide
    if (!started && rect.top < vh * 3 && rect.bottom > -vh) {
      started = true;
      load();
    }
    if (rect.bottom < 0 || rect.top > vh) return;
    const fixed = Number(section.dataset.tallScreens ?? 0);
    const range = !WIDE.matches && fixed ? fixed * vh : rect.height - vh;
    const progress = clamp((lead * vh - rect.top) / (range + lead * vh));

    target = clamp(progress / play) * (total - 1);
    if (steps.length) {
      const after = (progress - play) / (1 - play);
      visit(after <= 0 ? -1 : Math.min(steps.length - 1, Math.floor(after * steps.length)));
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(canvas!.clientWidth * dpr);
    canvas!.height = Math.round(canvas!.clientHeight * dpr);
    ctx!.imageSmoothingQuality = "high";
    draw(true);
    update();
  }

  WIDE.addEventListener("change", () => {
    if (started) load();
    resize();
  });
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", update, { passive: true });
  resize();
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll<HTMLElement>("[data-scrub]").forEach(setup);
}

