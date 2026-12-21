# ContentForge AI — AI Content Studio

A polished, fully client-side content generation studio for creators, marketers and small businesses. Pick a generator, describe the topic, choose a tone — ContentForge drafts publish-ready copy in seconds, then you edit it, check its readability, export it, and reuse past briefs from your history.

**No API key. No sign-up. No server.** The generation engine runs entirely in the browser, and every draft is stored locally on the user's device.

![Dashboard](screenshots/01-dashboard.png)

## Features

### Five generators, each with its own brief form
- **Blog Post** — topic, focus keyword, audience, article angle (how-to / listicle / beginner guide / trend analysis), optional FAQ section. Output includes a headline, meta description, structured `##` sections, a quick-start checklist, conclusion and CTA. Lengths: Short ≈ 400 words, Medium ≈ 850, Long ≈ 1,250.
- **Instagram Caption** — topic, audience, post goal (engagement / sales / announcement / education), niche, hashtag count slider (0–30) and an emoji toggle. Output: scroll-stopping hook, story lines, CTA and topic-derived hashtags.
- **Product Description** — product name, category, comma-separated key features, audience and price. Features are automatically rewritten as benefit-led bullets under a sales headline with a CTA block.
- **Email** — purpose, audience, recipient and sender names, CTA button text. Output: 3 subject-line options, a preheader, and a complete ready-to-send body with benefit bullets and sign-off.
- **Ad Copy** — offer, audience, key benefit, platform (Meta / Google Ads / LinkedIn) and CTA. Output: multiple A/B-testable variants with hooks, headlines and CTAs; Google headlines are fitted to the 30-character limit, and Long mode adds campaign testing notes.

Every generator offers **5 tones of voice** (Professional, Friendly, Witty, Bold, Empathetic) and **3 lengths**, and the output genuinely changes with each combination.

### Output editor
- Editable draft with editable title; edits auto-save to history
- Live **word count**, **character count**, **reading time**, and a real **Flesch reading-ease readability score** with a plain-English label and meter
- **Copy to clipboard** (with fallback), **download as `.txt` or `.md`**, and **Regenerate** for a fresh composition from the same brief
- Toast feedback for every action; friendly validation if the topic is missing

### History
- Every generation is saved to `localStorage` automatically
- Full-text **search**, **filter by generator**, and sorting (newest / oldest / longest)
- **Open in editor**, **Reuse brief** (reloads the original inputs for a fresh version), **delete single drafts**, and **clear all** — destructive actions ask for confirmation first
- Helpful empty states for both "no drafts yet" and "no search matches"

### Dashboard
- Usage stats: total generations, words generated, generations this week, most-used generator
- **14-day activity bar chart** and a **generator-mix donut chart** (hand-built SVG, no chart library)
- Quick-create cards and a recent-generations list that reopen drafts in one click
- Seeded with 18 realistic demo drafts across the past two weeks so the studio feels alive on first open (clearing history removes them permanently — they never re-seed)

### Design
- Sleek dark creator-tool UI with a sidebar, one violet accent, and inline SVG icons throughout
- Fully responsive: the sidebar collapses to a slide-in menu on mobile and the workspace stacks
- No external fonts, images or CDN dependencies — it works completely offline

## Screenshots

| Dashboard | Blog generator with output |
| --- | --- |
| ![Dashboard](screenshots/01-dashboard.png) | ![Blog generator](screenshots/02-blog-generator.png) |

| Instagram caption generator | History |
| --- | --- |
| ![Instagram generator](screenshots/03-instagram-generator.png) | ![History](screenshots/04-history.png) |

<p align="center"><img src="screenshots/05-mobile-dashboard.png" alt="Mobile dashboard" width="300"></p>

## How the generation engine works

ContentForge does not call an AI API. Instead, `engine.js` contains a **composition engine** built from three layers:

1. **Document blueprints** — each generator defines its own structure: a blog post is assembled from intro → themed sections (why it matters, getting started, best practices, common mistakes, measuring progress, what's next) → checklist → conclusion → FAQ; an email is subject lines → preheader → greeting → body → benefit bullets → CTA → sign-off; ad copy is generated as angled variants (pain point, social proof, curiosity, value) formatted per platform.
2. **Tone voice banks** — each of the 5 tones has its own openers, connectors, adjectives, closers, CTA verbs and punctuation habits, so a Witty caption and a Professional email read nothing alike.
3. **Template pools with slots** — hundreds of sentence templates with `{topic}`, `{audience}`, `{keyword}` and `{adj}` slots are drawn **without repetition** within a document (a "deck" system plus a per-document used-template set), then grammar-polished (a/an agreement, capitalisation after connectors, brand-name casing preserved).

Because structure, section order, sentence selection and voice are all re-rolled, hitting **Regenerate** produces a genuinely different draft — not the same paragraph with the topic swapped in.

## Tech stack

- **HTML5** — semantic structure, no framework
- **CSS3** — custom design system with CSS variables, grid/flex layouts, responsive breakpoints
- **Vanilla JavaScript (ES6)** — composition engine (`engine.js`) + app logic (`app.js`): routing, form rendering, dashboard charts (SVG), editor analytics, `localStorage` persistence
- **Zero dependencies, zero build step**

## Project structure

```
contentforge-ai/
├── index.html        # App shell: sidebar, dashboard, workspace, history
├── styles.css        # Design system + responsive layout
├── engine.js         # Client-side content composition engine
├── app.js            # UI logic, history, dashboard, editor
├── README.md
└── screenshots/
    ├── 01-dashboard.png
    ├── 02-blog-generator.png
    ├── 03-instagram-generator.png
    ├── 04-history.png
    └── 05-mobile-dashboard.png
```

## How to run

**Option 1 — just open it:** double-click `index.html`. Everything works from the file system, including generation, history and downloads.

**Option 2 — serve it locally** (recommended for clipboard access in some browsers):

```bash
cd contentforge-ai
python3 -m http.server 8000
# then visit http://localhost:8000
```

Any static host works too (Netlify, Vercel, GitHub Pages) — upload the folder as-is.

## Notes

- Drafts live in the browser's `localStorage` under `contentforge.history.v1`; nothing is sent anywhere.
- Generated copy is a strong first draft — always give it a human read before publishing, especially prices, claims and dates.

---

Built by **Mayank Chandel** · [GitHub: mayankchandel-cse](https://github.com/mayankchandel-cse)
