<p align="center">
  <img src="./assets/readme/hero.webp" width="100%" alt="Opening screen of the portfolio: Matías Díaz looking at a phone in front of a wall painted moss green, wearing a straw hat, a cape and a scarf in the wind, all drawn with typed characters">
</p>

# Matías Díaz, front-end portfolio

A portfolio you scroll through like a film. It opens on a photo wearing a ninja drawn with typed characters. Scroll, and the photo turns into code, the wall comes off in pieces, and the footage underneath follows you.

Static Astro site, plain TypeScript, no UI framework. In English and Spanish.

**[Open the site](https://dev-portfolio-2026-six.vercel.app/)** · [Versión en español](https://dev-portfolio-2026-six.vercel.app/es/)

## How it opens

<p align="center">
  <img src="./assets/readme/scroll.webp" width="100%" alt="Six moments, left to right. Loading: characters settle into the name Matías Díaz, a diagonal line cuts it, and the two halves slide apart over the page. Scrolling: the photo turns into code, the wall comes off in pieces, and the footage shows the line I build it in React">
</p>

1. **The name loads, then gets cut.** Each character settles into a letter as the first screen loads. A diagonal cut opens the page. A tap, the wheel or a key skips it.
2. **The ninja is a map.** [`ninja.svg`](public/hero/ninja.svg) says where the characters go and how dense they are. The wind moves the scarf, and the pointer pushes the characters aside.
3. **The code is real.** Under the pointer you read [`trail.ts`](src/scripts/trail.ts), the file that draws the cover with one WebGL shader.
4. **The scroll plays the footage.** With the cover gone, the scroll position picks one of 120 WebP frames, forwards and backwards. Tall screens get their own upright take.

## What is inside

<p align="center">
  <img src="./assets/readme/sections.webp" width="100%" alt="Four sections of the site: the stack with an exploded phone, the DailyWise project, the SQL certificate poster, and the EduGraph course map with a chain of prerequisites highlighted">
</p>

- **Stack:** a phone comes apart as you scroll, and each layer lights up with the technologies it stands for.
- **DailyWise:** a personal finance app and its landing page, shown in a carousel of real screens.
- **EduGraph:** pick a course on the map and it highlights every course you have to pass first.
- **Certificates:** one full-screen poster per skill. Each slides over the last, and opens full size.
- **Contact form:** sends through [Web3Forms](https://web3forms.com), with no server of its own.

## The same site on a phone

<p align="center">
  <img src="./assets/readme/phones.webp" width="80%" alt="The Spanish version on a phone: the cover with the ninja below the title, the exploded phone of the stack, and the SQL certificate poster">
</p>

## How it behaves

- **Buttons report the real result.** A circle spins while the CV downloads, a site answers or a message is sent, then closes into a check or a cross.
- **Language switches in place.** `/` and `/es` are separate pages, but changing language keeps your scroll position.
- **Motion is optional.** With `prefers-reduced-motion` there is no loader, no footage and no moving cover, only the photo on the wall. The same still cover shows without JavaScript or WebGL.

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
