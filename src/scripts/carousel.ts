// Project images: a native scroll-snap track, so swiping works by itself.
// Buttons, arrow keys and a click on a neighbour move it; the caption follows the centred slide.
document.querySelectorAll<HTMLElement>("[data-carousel]").forEach((root) => {
  const track = root.querySelector<HTMLElement>("[data-track]")!;
  const slides = Array.from(track.children) as HTMLElement[];
  const prev = root.querySelector<HTMLButtonElement>("[data-prev]")!;
  const next = root.querySelector<HTMLButtonElement>("[data-next]")!;
  const text = (name: string) => root.querySelector<HTMLElement>(`p[data-${name}], span[data-${name}]`)!;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const last = slides.length - 1;
  let index = -1;
  let settle = 0;

  const centre = (el: HTMLElement) => el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2;

  function show(i: number) {
    if (i === index) return;
    index = i;
    slides.forEach((s, n) => s.toggleAttribute("data-current", n === i));
    const { label, note, position } = slides[i].dataset;
    text("label").textContent = label!;
    text("position").textContent = position!;
    text("note").textContent = note ? ` · ${note}` : "";
    prev.disabled = i === 0;
    next.disabled = i === last;
  }

  function goTo(i: number) {
    const target = Math.min(last, Math.max(0, i));
    show(target);
    track.scrollTo({ left: centre(slides[target]), behavior: reduceMotion.matches ? "instant" : "smooth" });
  }

  // Once the track rests, whatever slide is nearest the centre is the current one.
  track.addEventListener("scroll", () => {
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      const off = slides.map((s) => Math.abs(centre(s) - track.scrollLeft));
      show(off.indexOf(Math.min(...off)));
    }, 120);
  }, { passive: true });

  prev.addEventListener("click", () => goTo(index - 1));
  next.addEventListener("click", () => goTo(index + 1));
  slides.forEach((s, i) => s.addEventListener("click", () => i !== index && goTo(i)));
  track.addEventListener("keydown", (e) => {
    const keys: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last };
    if (!(e.key in keys)) return;
    e.preventDefault();
    goTo(keys[e.key]);
  });

  document.addEventListener("languageswap", () => {
    const current = index;
    index = -1;
    show(current);
  });

  track.classList.add("is-on");
  show(0);
});

export {};
