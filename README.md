# ALFAIZABLE Learning Hub — public website

A static educational platform built with HTML5, CSS3, vanilla JavaScript and JSON only.
No frameworks, no backend, no build step. Deploy through GitHub and Vercel.

The local Admin Panel is a **separate** folder (`ALFAIZABLE-Admin-Panel`). Do not put it
inside this project, so it is never published.

## Project structure

```
ALFAIZABLE-LEARNING-HUB/
├── index.html              Homepage
├── pages/                  12 public pages
├── css/                    variables.css (design tokens), base.css, components.css, pages.css
├── js/                     layout.js (navbar/footer), data.js, render.js, main.js
│   └── pages/              home.js, listing.js, digital-books.js, gallery.js, topics.js, articles.js, contact.js
├── data/                   JSON content (see below)
└── assets/                 images/, pdfs/, books/, videos/, gallery/, team/, thumbnails/
```

## Run locally

Browsers block `fetch()` for JSON on `file://`, so serve the folder:

```bash
cd ALFAIZABLE-LEARNING-HUB
python3 -m http.server 8000
```

Open http://localhost:8000. Use the Admin Panel from its own folder (see its README).

## Content files

Every file in `data/` has the shape `{ "items": [ ... ] }`. Only items with `"published": true`
appear on the public site. Paths are relative to the project root, for example `assets/pdfs/guide.pdf`.

| File | Used by | Key fields |
|---|---|---|
| `pdfs.json` | PDF Library, Homepage | `title`, `description`, `category`, `level`, `date`, `file`, `cover`, `featured` |
| `books.json` | Digital Books | `title`, `author`, `cover`, `file` (optional PDF), `pages` (`{type:"image",src}` or `{type:"text",text}`) |
| `videos.json` | Educational Videos | `title`, `type` (`local` or `external`), `src`, `thumbnail` |
| `topics.json` | Topics and Lessons | `title`, `structure` (subject > topics > modules > lessons) |
| `gallery.json` | Gallery | `type` (`image` or `video`), `src`, `thumbnail`, `alt`, `ratio` (`square`, `tall`, `wide`) |
| `team.json` | Our Team | `name`, `designation`, `bio`, `photo`, `social` |
| `social.json` | Social Posts | `title`, `platform`, `caption`, `image`, `url`, `date` |
| `articles.json` | Articles | `title`, `author`, `date`, `summary`, `cover`, `body` (paragraphs separated by a blank line), `related` |
| `announcements.json` | Announcements | `title`, `body`, `date`, `pinned` |
| `site.json` | Contact, footer, social links | `contact.*`, `social.*` (leave `null` until supplied) |

All collections are empty on purpose. Nothing is invented. Add real content through the
Admin Panel, or edit the JSON files directly.

## Publishing workflow

1. Add content in the Admin Panel, preview it, and publish.
2. Review changes and save to the project folder.
3. Check the site locally.
4. Push to GitHub yourself: `git add -A && git commit -m "Update content" && git push`.
5. Vercel deploys the update automatically.

## Deploy with Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New > Project** and import the repository.
3. Framework preset: **Other**. Build command: none. Output directory: `.` (the root).
4. Deploy. Every push to the main branch redeploys.

## Accessibility and performance

- Semantic landmarks, skip link, visible focus styles, keyboard support for every control.
- Images and videos use `loading="lazy"`. Videos use `preload="none"` or lazy iframes.
- `prefers-reduced-motion` disables the page turns, reveals and hover lifts.
- Responsive layouts are designed separately for mobile and desktop, and tested at 360, 390, 430, 768, 1024, 1366 and 1440 px.

## Known limits

- The contact form opens the visitor's email app. It does not store messages, because the site is static.
- The digital book page turn is a CSS 3D transition, not a physics-based simulation.
- Lesson structure is edited as JSON in the Admin Panel.
