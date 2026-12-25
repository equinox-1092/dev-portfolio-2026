// Certificates: open one full size, and keep keyboard focus on a poster that is actually visible.
const list = document.querySelector<HTMLElement>("[data-certs]");

if (list) {
  const posters = Array.from(list.querySelectorAll<HTMLElement>("[data-cert]"));
  const dialog = document.querySelector<HTMLDialogElement>("[data-cert-dialog]")!;
  const dialogImg = dialog.querySelector<HTMLImageElement>("[data-cert-dialog-img]")!;

  // The paper lands as soon as a good part of the poster is on screen.
  const arrive = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.classList.add("is-in");
        arrive.unobserve(target);
      }
    },
    { threshold: 0.35 },
  );
  posters.forEach((poster) => arrive.observe(poster));

  list.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (!target.closest("[data-cert-open]")) return;
    const { title, image, width, height } = target.closest<HTMLElement>("[data-cert]")!.dataset;
    dialogImg.src = image!;
    dialogImg.width = Number(width);
    dialogImg.height = Number(height);
    dialogImg.alt = title!;
    dialog.setAttribute("aria-label", title!);
    dialog.showModal();
  });

  // A poster under the others still counts as "in view", so the browser would not scroll to it.
  list.addEventListener("focusin", (e) => {
    const target = e.target as HTMLElement;
    if (!target.matches(":focus-visible")) return;
    const index = posters.indexOf(target.closest<HTMLElement>("[data-cert]")!);
    if (getComputedStyle(posters[index]).position !== "sticky") return; // nothing covers it
    const above = posters.slice(0, index).reduce((sum, poster) => sum + poster.offsetHeight + parseFloat(getComputedStyle(poster).marginBottom), 0);
    scrollTo({ top: list.getBoundingClientRect().top + scrollY + above, behavior: "instant" });
  });

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close(); // click on the backdrop
  });
}

export {};
