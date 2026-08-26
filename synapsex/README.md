# SynapseX

Single-page landing site for SynapseX — a futuristic neural-AI interface product.
Black canvas, white Space Mono type, full-viewport video backgrounds.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · Framer Motion

## Running it

```bash
npm install
npm run dev      # dev server
npm run build    # typecheck + production build to dist/
npm run preview  # serve the production build
```

## Structure

```
src/
  App.tsx                     page shell, 800ms entrance timer
  index.css                   fonts, Tailwind, reset, Lenis utility classes
  components/
    Navbar.tsx                fixed nav: logo pill + expanding menu pill + download
    Hero.tsx                  mouse-scrubbed video, dot grid, watermark, headings
    CinematicText.tsx         scroll-driven 3D text (useScroll -> useSpring -> useTransform)
    Metrics.tsx               2.4ms / 99.7% / 140B
    Technology.tsx            Adaptive Intelligence + capability grid
    Architecture.tsx          three layer cards, pure black
    Footer.tsx                video half + brand half
    BackgroundVideo.tsx       autoplay/muted/loop section backdrop
    ScrambleIn.tsx            entrance reveal, 0.5 chars/frame @ 25ms
    ScrambleText.tsx          hover scramble, 4 frames/char @ 25ms
    SynapseXLogo.tsx          4-fold rotationally symmetric SVG mark
    SquashHamburger.tsx       three bars -> X, spring 300/20
```

## Notes

- **Hero video is not autoplay.** It loads paused at t=0 and is scrubbed by
  horizontal mouse movement (delta-based, sensitivity `0.8`). Seeks are chained
  through the `seeked` event so a burst of movement never stacks overlapping
  seeks on the decoder.
- **Videos are hosted on CloudFront** and referenced by absolute URL; nothing is
  bundled. They need outbound access to `d8j0ntlcm91z4.cloudfront.net`.
- **Fonts** come from Google Fonts (Space Mono for everything, Anton SC for the
  hero watermark only). The Apple glyph in the download button comes from the
  Bootstrap Icons CDN.
- Full-height sections use `h-screen` with a `supports-[height:100dvh]` override
  so mobile browsers use the dynamic viewport height where available.
