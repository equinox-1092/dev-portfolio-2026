// Delayed scroll for the wheel (Lenis). Touch keeps the system's own inertia; reduced motion keeps none.
import Lenis from "lenis";

export const lenis = matchMedia("(prefers-reduced-motion: reduce)").matches ? null : new Lenis({ lerp: 0.12, autoRaf: true });

/** While the wheel glides, Lenis already adds the delay: footage follows closer so the two do not add up. */
export const follow = (rate: number) => (lenis?.isScrolling === "smooth" ? 0.5 : rate);

if (lenis) {
  // A click, a key or a focus change moves the page by itself: drop what is left of the glide so it does not pull it back.
  for (const type of ["pointerdown", "keydown", "focusin"]) {
    addEventListener(
      type,
      () => {
        if (lenis.isScrolling !== "smooth") return;
        lenis.stop();
        lenis.start();
      },
      true,
    );
  }

  // Section links by mouse or finger. Near: glide there. Far: leave, fade, and arrive gliding, instead of
  // rushing through the whole page. Keyboard (detail 0) keeps the browser's own jump.
  const main = document.querySelector("main")!;
  const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
  const out = (x: number) => 1 - (1 - x) ** 4;
  let trip = 0;

  document.addEventListener("click", (e) => {
    const link = (e.target as Element).closest("a");
    if (!link?.hash || link.pathname !== location.pathname || !e.detail || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    const current = ++trip;
    const { hash } = link;
    const top = () => Math.max(0, target.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(target).scrollMarginTop));
    // Setting the hash on arrival records the visit and moves the focus start point there.
    const arrive = (duration: number, easing: (x: number) => number) =>
      lenis.scrollTo(top(), { duration, easing, onComplete: () => void (location.hash !== hash && (location.hash = hash)) });

    const distance = top() - scrollY;
    if (Math.abs(distance) < 3 * innerHeight) {
      arrive(0.7 + (0.35 * Math.abs(distance)) / innerHeight, inOut);
      return;
    }
    const side = Math.sign(distance);
    lenis.scrollTo(scrollY + side * 0.3 * innerHeight, { duration: 0.5, easing: inOut });
    const leave = main.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease-out", fill: "forwards" });
    leave.onfinish = () => {
      if (current === trip) {
        lenis.scrollTo(top() - side * 0.55 * innerHeight, { immediate: true });
        arrive(1.1, out);
        main.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: "ease-out" });
      }
      leave.cancel();
    };
  });
}
