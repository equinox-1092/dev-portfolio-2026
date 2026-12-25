// Loading feedback on buttons: the circle spins while the work runs and closes into a check or a cross
// with its real result (components/LoadIcon.astro draws it; data-load on the button sets the state).
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const resets = new WeakMap<HTMLElement, number>();

/** Shows `work` on the button and tells whether it succeeded. */
export async function track(button: HTMLElement, work: Promise<unknown>) {
  clearTimeout(resets.get(button));
  button.dataset.load = "loading";
  // Half a second at least, or a fast answer would only make the circle flash.
  const [result] = await Promise.allSettled([work, wait(500)]);
  const ok = result.status === "fulfilled";
  button.dataset.load = ok ? "done" : "failed";
  resets.set(button, window.setTimeout(() => delete button.dataset.load, 2400));
  return ok;
}

/** Fetches the file first, so the check means it arrived whole. */
async function save(link: HTMLAnchorElement) {
  const response = await fetch(link.href);
  if (!response.ok) throw new Error(String(response.status));
  const file = document.createElement("a");
  file.href = URL.createObjectURL(await response.blob());
  file.download = decodeURIComponent(link.pathname.split("/").pop()!);
  file.click();
  setTimeout(() => URL.revokeObjectURL(file.href), 60_000);
}

// Another site's answer cannot be read, only whether it came: no connection or no server fails here,
// a page missing on a working server does not.
const reach = (link: HTMLAnchorElement) => fetch(link.href, { mode: "no-cors", signal: AbortSignal.timeout(8000) });

const status = document.querySelector<HTMLElement>("[data-load-status]")!;

/** For screen readers: says what the circle shows. */
export const announce = (text: string) => (status.textContent = text);

document.addEventListener("click", async (e) => {
  const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[data-loads]");
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (link.dataset.load === "loading") return;

  const download = link.hasAttribute("download");
  announce(status.dataset.loading!);
  const ok = await track(link, download ? save(link) : reach(link));
  announce(ok ? status.dataset.done! : status.dataset.failed!);
  if (!ok || download) return;

  await wait(700); // the check draws before the new tab covers it
  const tab = window.open(link.href, "_blank");
  if (tab) tab.opener = null;
  else location.href = link.href; // the browser blocked the tab: open it here
});
