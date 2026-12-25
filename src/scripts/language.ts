// Language switch without a reload: the two published pages are compared and only what differs changes in
// the open one, so scroll, footage, form text and selections stay. If anything fails, the link just opens.
// Scripts that hold translated text refresh it on the "languageswap" event.
const pages = new Map<string, Promise<Document>>();

function load(path: string) {
  let page = pages.get(path);
  if (!page) {
    page = fetch(path).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      return new DOMParser().parseFromString(await r.text(), "text/html");
    });
    page.catch(() => pages.delete(path));
    pages.set(path, page);
  }
  return page;
}

const nodes = (el: Element) =>
  [...el.childNodes].filter((n) => (n instanceof Element ? n.nodeName !== "SCRIPT" : n.nodeType === Node.TEXT_NODE && n.nodeValue!.trim()));

/** Collects into `changes` what turns `live` from page `a` into page `b`. */
function compare(a: Element, b: Element, live: Element, changes: (() => void)[]) {
  for (const name of new Set([...a.getAttributeNames(), ...b.getAttributeNames()])) {
    const value = b.getAttribute(name);
    if (a.getAttribute(name) !== value) changes.push(() => (value === null ? live.removeAttribute(name) : live.setAttribute(name, value)));
  }
  // Text, or a sentence split into words (their number changes with the language): replace it whole.
  if ((!a.children.length && !b.children.length) || a.hasAttribute("data-swap-whole")) {
    if (a.innerHTML !== b.innerHTML) changes.push(() => live.replaceChildren(...[...b.childNodes].map((n) => document.importNode(n, true))));
    return;
  }
  const [from, to, now] = [nodes(a), nodes(b), nodes(live)];
  if (from.length !== to.length || from.length !== now.length) throw new Error("Different structure");
  from.forEach((x, i) => {
    const y = to[i];
    const z = now[i];
    if (x.isEqualNode(y)) return;
    if (x.nodeName !== y.nodeName || x.nodeName !== z.nodeName) throw new Error("Different structure");
    if (x instanceof Element) compare(x, y as Element, z as Element, changes);
    else changes.push(() => (z.nodeValue = y.nodeValue));
  });
}

const link = document.querySelector<HTMLAnchorElement>("[data-language]");
const PARTS = ["body > header", "body > main", "body > footer"];
let busy = false;

if (link) {
  // Fetched on approach, so the click answers at once.
  const prepare = () => [location.pathname, link.pathname].forEach((path) => load(path).catch(() => {}));
  ["pointerenter", "focus", "touchstart"].forEach((type) => link.addEventListener(type, prepare, { passive: true }));

  link.addEventListener("click", async (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (busy) return;
    busy = true;
    const path = link.pathname;
    try {
      const [before, after] = await Promise.all([load(location.pathname), load(path)]);
      const changes: (() => void)[] = [];
      for (const part of PARTS) compare(before.querySelector(part)!, after.querySelector(part)!, document.querySelector(part)!, changes);

      // Texts differ in length: keep in place the point that crosses 40% of the screen.
      const y = innerHeight * 0.4;
      const blocks = [...document.querySelectorAll("main > section, main article, body > footer")];
      const block = blocks.filter((el) => el.getBoundingClientRect().top <= y && el.getBoundingClientRect().bottom > y).pop() ?? blocks[0];
      const { top, height } = block.getBoundingClientRect();
      const point = (y - top) / height;

      changes.forEach((change) => change());
      document.documentElement.lang = after.documentElement.lang;
      document.title = after.title;
      const description = 'meta[name="description"]';
      document.querySelector(description)!.setAttribute("content", after.querySelector(description)!.getAttribute("content")!);
      history.replaceState(history.state, "", path + location.search + location.hash);
      document.dispatchEvent(new Event("languageswap"));
      dispatchEvent(new Event("resize")); // canvases and the intro title measure themselves again

      const now = block.getBoundingClientRect();
      const shift = now.top + point * now.height - y;
      if (Math.abs(shift) >= 1) scrollTo({ top: scrollY + shift, behavior: "instant" });
    } catch {
      location.href = path;
    } finally {
      busy = false;
    }
  });
}

export {};
