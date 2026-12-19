# National Gallery Explorer

A clean, responsive web app for exploring paintings currently on display at the **National Gallery, London**, powered live by the public collection API and IIIF Image API v3 at [`data.ng.ac.uk`](https://data.ng.ac.uk/).

## Features

- **On-display collection search**: Query artworks by artist name, title, or inventory number. Artist searches match strictly against current curatorial attributions (`creation[0].attribution`) so only works by that artist appear.
- **IIIF Image API v3 gallery**: Responsive museum placard grid (`!600,600` thumbnails) with graceful placeholders when an artwork has no public IIIF image.
- **Artwork detail modal**: High-resolution IIIF view (`!800,800`), full metadata (inventory number, room & floor, medium & support, dimensions, school, place created, curatorial note), and direct persistent URI link to `data.ng.ac.uk`.
- **My Trail & interactive Gallery Floorplan**: Pin up to 5 artworks into a saved side drawer, plot them as framed thumbnails directly onto the National Gallery's **Main Floor (Level 2)** and **Ground Floor (Level 0)** floorplan with a dashed walking route, and optimize your route West → East.
- **Cloudflare Workers ready**: Includes [worker/index.js](worker/index.js) and [cloudflare.config.ts](cloudflare.config.ts) to serve static assets and stream `/api/ng` → `https://data.ng.ac.uk/es/public/_search` without CORS issues.

See [SCHEMA.md](SCHEMA.md) for the verified `data.ng.ac.uk` JSON field paths.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Deploy to Cloudflare Workers

### From the CLI
```bash
npm run deploy
```

### From GitHub (Cloudflare Workers Builds)
1. Push this repository to GitHub.
2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository** and select your repo.
3. Use:
   - **Build command:** `npm run build`
   - **Deploy command:** `npm run deploy`
4. No environment variables or secrets are required.
