# Impression Labz — AI Delivery Studio

**Live:** [https://impression-labz-eta.vercel.app](https://impression-labz-eta.vercel.app)

Ultra-tech marketing site for Impression Labz — a California-based AI product delivery and consulting firm. Built with Next.js 16, Tailwind CSS v4, and Framer Motion.

---

## Design Highlights

- **3D rotating neural sphere** — canvas-based particle sphere with depth-sorted rendering and connecting lines
- **Live particle network** — full-screen canvas animation wired to viewport resize
- **3D card tilt** — mouse-tracked `perspective()` transforms on every service and case study card
- **Animated gradient text** — shifting cyan → violet gradient across section headings
- **Glassmorphism** — `backdrop-filter: blur` panels with neon glow borders
- **Animated grid background** — subtle CSS dot-grid matching the AI/tech aesthetic
- **Scroll-reveal animations** — Framer Motion `useInView` stagger on all sections
- **Count-up stats** — eased number animations triggered on scroll entry

## Sections

| Section | Description |
|---------|-------------|
| **Hero** | Full-screen with 3D neural sphere, headline, CTAs, and live stats |
| **Ticker** | Infinite-loop marquee of AI capabilities |
| **Services** | 6 tilt-card service offerings with per-service color coding |
| **Process** | 3-step delivery process (Discover → Build → Deploy) |
| **Results** | Animated count-up stats (10x ROI, $2M+, 40+ agents, 99% retention) |
| **Case Studies** | 3 real-world outcomes across e-commerce, legal, and logistics |
| **Intake Form** | Simple project brief form (name, company, email, message, budget, timeline) |
| **Footer** | Brand, services, company links, copyright |

## Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 + custom CSS variables
- **Animation:** Framer Motion 12
- **3D/Canvas:** Pure canvas API (no Three.js)
- **Deployment:** Vercel

## Getting Started

> Requires Node.js ≥ 20.9.0

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy

```bash
vercel --prod --scope <your-scope> --yes
```

The project auto-deploys on push via Vercel's GitHub integration.

## Project Structure

```
app/
  page.tsx      # All page components (Nav, Hero, Services, Process, Results, CaseStudies, IntakeForm, Footer)
  globals.css   # Design system: CSS variables, glass utilities, animations, grid background
  layout.tsx    # Root layout with metadata, fonts, JSON-LD structured data
public/
  sitemap.xml
  robots.txt
  llms.txt
```
