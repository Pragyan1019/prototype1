# CloudPro AI, concept 2

Particles that turn into a robot, code, data, a chip and a network, then the full page below.

Built with Next.js (App Router), React and TypeScript.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. For the real thing: `npm run build`, then `npm run start`.

## Before you deploy

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` to the live address.
The sitemap, robots file, canonical link and share image all use it.

## Still to fill in

- These links have no page yet: About us, Blogs, Privacy policy, Terms, and the individual case studies.
- The Data2Insights demo film shows a person's name and a dev@ email address in its sidebar. Check you are happy to publish that.
- Please confirm two promises in the copy: engineers "ship from the first week", and reports or dashboards are ready before anyone logs in.

## Where things are

| Folder | What is in it |
| --- | --- |
| `content/` | All the words, names, figures and links |
| `components/` | One file per section |
| `lib/` | Animation code and site details |
| `app/` | Page, styles, SEO files, icons |
| `public/` | Films, stills and the share image |

## Animation

- **three.js** draws the hero particles (`lib/particles.ts`). It loads after the page is readable, and the text never waits for it. It also draws the fine dust behind the testimonials (`lib/halo.ts`).
- **D3** runs the four service scenes from one clock (`lib/timeline.ts`) and the testimonials, which move on by themselves.
- **Lenis** smooths the page scroll (`lib/scroll.ts`), and `components/Stagger.tsx` brings the case studies in one after another.
- Animations only run while they are on screen, and stay still for people who ask their device for less motion.
