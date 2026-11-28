# Orbit — landing page

The public page for [Orbit](https://orbit-jade-eight.vercel.app), a private
record of the people you know, the favours that pass between you, and what is
still open.

The hero is not an illustration: the people orbit on three rings, you can drag
to spin them, hovering slows the field down, clicking a person opens their card,
and favour buttons record against them with a token that flies back to you. The
rest of the page is scroll-driven — a pinned horizontal rail for the five
sections, staggered reveals, and a static fallback under
`prefers-reduced-motion`.

## Run

```bash
bun install
bun run dev      # http://127.0.0.1:5173
bun run build    # static site in dist/
```

Deployed on Vercel with Vite's defaults: build `bun run build`, output `dist`.

## Where it comes from

This repository is generated — it is the landing page of the Orbit app, built on
its own with `vite build --config vite.landing.config.ts` so no application code
is published. Edit `src/landing/` here for a quick fix, or change it in the app
repository and re-run the publish script to keep the two identical.

The app itself lives separately; "Open Orbit" points at
`https://orbit-jade-eight.vercel.app/app`.
