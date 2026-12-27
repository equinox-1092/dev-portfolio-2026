<p align="center">
  <img src="./assets/readme/hero.webp" width="100%" alt="Opening screen of the portfolio: Matías Díaz looking at a phone in front of a wall painted moss green, wearing a straw hat, a cape and a scarf in the wind, all drawn with typed characters">
</p>

# Matías Díaz, front-end portfolio

A portfolio you scroll through like a film. The page opens on a painted wall, on a photo that wears a ninja drawn with typed characters. Scroll, and the photo turns into code, the code comes off the wall, and the footage underneath follows you. It is a static Astro site with plain TypeScript, no UI framework, in English and Spanish.

**[Open the site](https://dev-portfolio-2026-six.vercel.app/)** · [Versión en español](https://dev-portfolio-2026-six.vercel.app/es/)

## How the scroll works

<p align="center">
  <img src="./assets/readme/scroll.webp" width="100%" alt="Three moments of the same scroll, left to right: the photo turning into code, the wall coming off in pieces over the footage, and the footage with the line I build it in React">
</p>

1. **The ninja is a map.** `public/hero/ninja.svg` says where the characters go and how dense they are. The wind moves the scarf, and the pointer pushes the characters aside.
2. **The code is the page's own source.** Under the pointer you read `src/scripts/trail.ts`, the file that draws the cover.
3. **Scrolling takes the cover off.** One WebGL shader draws the wall, the photo and the letters, so a frame costs the same however many letters are on screen.
4. **The hero stays pinned.** From there, the scroll position picks which of 120 WebP frames is on screen, so the footage plays forwards and backwards with the wheel. Tall screens get their own upright take.

## What is inside

<p align="center">
  <img src="./assets/readme/sections.webp" width="100%" alt="Four sections of the site: the stack with an exploded phone, the DailyWise project, the SQL certificate poster, and the EduGraph course map with a chain of prerequisites highlighted">
</p>

- **Stack:** a phone comes apart as you scroll, and each layer lights up with the technologies it stands for.
- **DailyWise:** a personal finance app and its landing page, shown in a carousel of real screens.
- **EduGraph:** pick a course on the map and it highlights every course you have to pass first.
- **Certificates:** one full-screen poster per skill. Each slides over the last, and opens full size.
- **Contact form:** sends through [Web3Forms](https://web3forms.com), with no server of its own.

Details that hold it together:

- **The loader waits for the real thing.** The name settles letter by letter as the first screen loads, then a cut opens the page. A tap, the wheel or a key skips it.
- **Buttons report the real result.** A circle spins while the CV downloads, a site answers or a message is sent, then closes into a check or a cross.
- **Language switches in place.** `/` and `/es` are separate pages, but changing language keeps your scroll position.
- **Motion is optional.** Animations have a calmer version for `prefers-reduced-motion`, and hover effects only run on devices with a real pointer.

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or newer and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/equinox-1092/dev-portfolio-2026.git
cd dev-portfolio-2026
pnpm install
pnpm dev
```

Then open [http://localhost:4321](http://localhost:4321). For a production build, run `pnpm build` and `pnpm preview`.

The site runs without any configuration. Only the contact form needs a key: create a `.env` file with your own Web3Forms access key.

```bash
PUBLIC_WEB3FORMS_KEY=your-access-key
```

## Where things live

```text
public/
├── hero/           Hero frames, painted wall, cut-out figure, ninja map and About portrait
├── phone/          Phone frames for the stack and contact sections
├── certificate/    Certificate images
├── projects/       Project screenshots, one folder per project
└── cv/             CV in PDF
src/
├── components/     One file per section, plus shared pieces
├── data/           Site info, projects and certificates
├── i18n/           All the copy, in English and Spanish
├── layouts/        Base HTML
├── pages/          Routes: / and /es
├── scripts/        Browser behaviour, one file per feature
└── styles/         Design tokens and global CSS
```

Colours, type and easing are tokens at the top of `src/styles/global.css`. To add a project, describe it in `src/data/projects.ts` and write its copy in both files under `src/i18n/`.

**Built with** [Astro 7](https://astro.build), [Tailwind CSS 4](https://tailwindcss.com), [TypeScript](https://www.typescriptlang.org), [Lenis](https://lenis.dev) for the smooth wheel scroll, and three typefaces: [Literata](https://fonts.google.com/specimen/Literata) for headings, [Chivo](https://fonts.google.com/specimen/Chivo) for text and [Chivo Mono](https://fonts.google.com/specimen/Chivo+Mono) for the code.

## Contact

[LinkedIn](https://linkedin.com/in/matias-diaz-7aa06831b) · [GitHub](https://github.com/equinox-1092)

## License

[MIT](LICENSE.md)
