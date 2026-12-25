// Click feedback: a wave of the control's own text colour spreads from where it was pressed.
// Animated on the ::after of .btn and .press (styles/global.css), so the markup stays untouched.
const still = matchMedia("(prefers-reduced-motion: reduce)");

document.addEventListener("click", (e) => {
  const control = (e.target as Element).closest?.<HTMLElement>(".btn, .press");
  if (!control) return;
  const { left, top, width, height } = control.getBoundingClientRect();
  // A click from the keyboard has no pointer position (detail 0): it starts from the centre.
  const x = e.detail ? e.clientX - left : width / 2;
  const y = e.detail ? e.clientY - top : height / 2;
  const reach = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const wave = still.matches ? {} : { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] };
  control.animate({ opacity: [0.35, 0], ...wave }, { duration: 600, easing: "cubic-bezier(0.33, 1, 0.68, 1)", pseudoElement: "::after" });
});

export {};
