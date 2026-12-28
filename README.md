# Technophiles India — website

React 19 + Tailwind CSS 4 + Vite. Every page is prerendered to static HTML with its own title, description, canonical URL, Open Graph tags and JSON-LD, so search engines and AI answer engines can read it without running JavaScript. React then hydrates the page for menus, filters, forms and video.

The design rules (colours, type, spacing, components, imagery) are in `DESIGN.md`: direction “Run of Show” — cobalt and acid lime on warm paper, a deep-ink dark theme, the homepage laid out as an event programme, a delegate-pass registration card and ticket-style event cards. Use the token names, not raw values.

The site has light and dark themes. Every colour is a CSS variable in `src/styles.css` with a light and a dark value. The header toggle saves the visitor’s choice in `localStorage` (`tp-theme`); without a choice, the device setting decides.

## Run it

```bash
npm install
npm run dev            # local development at http://localhost:5173
npm run dev:admin      # the admin panel at http://localhost:3333/admin/
npm run build          # production build → dist/ (prerendered HTML + sitemap.xml, robots.txt, llms.txt)
npm run serve          # preview the production build
```

Node 20.19+ or 22.12+ is required (Vite 8).

### Environment variables (`.env`, see `.env.example`)

| Variable | What it does |
| --- | --- |
| `VITE_SITE_URL` | Canonical domain used in canonical tags, sitemap, JSON-LD and the calendar subscribe links. Default `https://technophilesindia.com`. |
| `VITE_GTM_ID` | Google Tag Manager container ID (`GTM-XXXXXXX`). When set, GTM is injected into every page. Configure GA4 inside GTM. |
| `VITE_FORM_ENDPOINT` | URL that receives form submissions as JSON (HubSpot/Zoho webhook, Formspree, a serverless function…). Until it is set, forms validate but show “not connected — nothing was sent”. |
| `BUILD_DATE` | Optional `YYYY-MM-DD`. Decides which events are upcoming vs past. Defaults to the day of the build. |

**Rebuild at least weekly** (or after each event) so finished events move from Upcoming to Past. A scheduled build on your host (Vercel/Netlify/Cloudflare cron or a GitHub Action) handles this.

### Admin, blog and Silicon Voices

The site can be driven by a CMS instead of the files in `src/data/`. Roundtables
and blog posts are written in Sanity Studio at `/admin`, and Silicon Voices
episodes come straight from a YouTube playlist. None of it is switched on until
the environment variables are set, and with them unset the build behaves exactly
as it always has.

**Setup is in [ADMIN-SETUP.md](ADMIN-SETUP.md).** In short: `npm run cms -- login`
once in your browser, then `npm run setup:cms` does the project, dataset, CORS
origins and `.env.local`, and `npm run seed:cms` imports the roundtables already
on the site.

**Going live is in [DEPLOY.md](DEPLOY.md)** — the Netlify runbook: repository,
build settings, every environment variable, the one command that makes `/admin`
sign in on the live domain, the rebuild webhook and the custom domain.

`/admin` needs no server. `npm run build` compiles Sanity Studio into
`dist/admin` as static files, so on a host it is simply there. `npm run
dev:admin` is only for opening the Studio on your own machine.

| Variable | |
|---|---|
| `VITE_SANITY_PROJECT_ID` | Turns on `/admin`, roundtables and the blog |
| `VITE_SANITY_DATASET` | `production` |
| `YOUTUBE_API_KEY` | Build-machine only. Never reaches the browser |
| `YOUTUBE_PLAYLIST_ID` | The Silicon Voices playlist |

`npm run build` fetches the live content first, then builds, prerenders, and
builds the Studio into `dist/admin` if a Sanity project is configured. A fetch
that fails is logged and the build continues with the content already in
`src/data/`, so a bad key degrades to the previous content rather than a broken
deploy.

### Hosting

`dist/` is a static site. Pages are written as clean files (`about.html`, `events/the-cio-collective-iii-2027.html`) so URLs have no trailing slash and match the canonical tags. This works as-is on Vercel (set `"cleanUrls": true`), Cloudflare Pages and Netlify. On nginx use `try_files $uri $uri.html =404;`. Serve `404.html` for unknown paths.

Analytics events are pushed to `dataLayer`: `page_view` (every navigation), `form_submit` (with `form_type` and the event name) and `video_play` (YouTube episodes). Map them to GA4 in GTM; `form_submit` is the natural lead/conversion event.

## Event Calendar 2027 (`/event-calendar-2027`)

- Built from `src/data/events.js` (every 2027 event with `kind: 'conference'`), grouped by track via each event's `topics`. Invitation-only roundtables are left out.
- `npm run build` writes iCalendar feeds to `dist/calendar/`: `technophiles-india-2027.ics` (all events) plus one per track (`-cio`, `-devops`, `-ciso`, `-ai`, `-gcc`). Each event carries two reminders: 9 am a week before and 9 am the day before.
- **Hosting:** serve `.ics` files as `text/calendar` over https (Netlify, Vercel, Cloudflare Pages and most servers do this by default). Subscribe links only work from the live domain in `VITE_SITE_URL`.
- **Google Calendar** adds the feed with "Add to Google Calendar" (on a computer), refreshes it on its own schedule (usually within a day) and ignores reminders inside subscribed feeds, so the page tells visitors to switch on "All-day event notifications" once. Apple Calendar and Outlook keep the built-in reminders.
- To change a date, edit `events.js` and redeploy; subscribers get the change on their calendar's next refresh. Keep each event's `slug` stable: it is the event's calendar ID.

## Brand: logo and hero ant trails

- The logo is the December 2026 brand identity (Edition 2). It is inlined as SVG from `src/components/brand.jsx` and uses `currentColor`: White over the cobalt hero and in the footer, Ink on the scrolled header (Ink turns light in the dark theme). Never give it a colour class of its own.
- Files for other uses are in `public/brand/` (ink and white SVG lockups, the symbol, and a PNG used in structured data). The favicon is a cobalt tile with the white ant; `apple-touch-icon.png` is the home-screen icon.
- The homepage hero background (`src/components/trails.jsx`) draws dashed trails that run flat and turn at 45°, with small ants walking them as the page scrolls. Ants ease to the scroll position, only work while the hero is on screen, and stand still for visitors who ask for reduced motion. Tune `WALK` (speed), `ANT_SCALE` (size) and the trail density at the top of the file.

## Where content lives (CMS-ready)

All content is plain data, shaped so it can move into a headless CMS (Sanity, Contentful, Strapi, WordPress REST) with one collection per file:

| File | Holds |
| --- | --- |
| `src/data/site.js` | Name, contact details, address, socials, logo, hero video, headline stats, navigation |
| `src/data/events.js` | Event series, every event (upcoming and past), roundtables |
| `src/data/content.js` | Services, process, formats, industries, team, milestones, partners, sponsorship formats, press coverage, Silicon Voices episodes, topic pages, FAQs |

Adding an event = one object in `EVENTS`. It appears automatically on the homepage (when next), the events page, the matching topic pages, the footer, the sitemap and llms.txt. It also gets its own page at `/events/<slug>` with `BusinessEvent` structured data and a registration form.

## Replacing placeholders

Anything not verified is shown as a labelled placeholder (dashed “Placeholder …” tag). Replace these before launch:

| Placeholder | How to replace |
| --- | --- |
| Hero video | Copy the current site’s `vid/banner-vid.mp4` and `vid/banner-vid-mob.mp4` to `public/media/hero.mp4` and `public/media/hero-mobile.mp4`, and add a `hero-poster.jpg`. Keep each under about 4 MB. |
| Event photos | Add `image: '/media/events/<file>.jpg'` to an event for its card and banner, and `gallery: ['/media/…', …]` (6 images) for the event page gallery. |
| Service and format photos | Add `image: '/media/…'` to the item in `SERVICES` or `FORMATS`. |
| Partner logos | Add `logo: '/partners/<name>.svg'` to each entry in `PARTNERS`. Logos keep their aspect ratio. Use only logos you have permission to show. |
| Team portraits | Add `photo: '/media/team/<file>.jpg'` to `TEAM` entries (monograms show until then). |
| Speakers, agendas, timings, venues | Add them to each event when confirmed. Pages say “to be announced” until then. |
| Testimonials | Add verified quotes only: name, title and company, with permission. |
| Open Graph image | Add `public/og-image.jpg` (1200×630). |

### Draft copy to review

The following text was written for the redesign and is not verified: series summaries (`SERIES`), service descriptions, the mission statement, “What we believe” principles, the founder note on the About page, topic-page intros, sponsorship-format descriptions and FAQ answers. One team title was tidied from “Head of Awards of Delegates” to “Head of Awards & Delegates”. Confirm the wording. The Economic Times headline for Sundowner with DevOps II comes from the article URL; check it against the published headline.

## SEO, AEO and GEO: what is built in

- Prerendered HTML for all pages, with a unique title, description and canonical on each, plus Open Graph and Twitter tags.
- JSON-LD: Organization, WebSite, BreadcrumbList, BusinessEvent per event, ItemList for listings, FAQPage, Service and CreativeWorkSeries (Silicon Voices). The Organization record carries the Mumbai address, phone, email and LinkedIn.
- Topic landing pages for the searches you care about: `/devops-events`, `/cio-events`, `/ciso-events`, `/ai-events`, `/gcc-events`. Each has a direct answer listing the upcoming dates. That answer is generated from the event data, so it never goes stale after a rebuild.
- `sitemap.xml`, `robots.txt` (all crawlers allowed, with GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and Google-Extended named explicitly) and `llms.txt` (a plain-text summary of who you are and every upcoming event, for AI assistants).
- Semantic headings, real links, descriptive alt text when photos are added, and fast self-hosted fonts.

**No website can guarantee the #1 result for broad terms like “technology events” or “business conferences”.** Rankings and AI citations also depend on things outside the code:

1. Verify the domain in Google Search Console and Bing Webmaster Tools and submit `sitemap.xml`.
2. Create or claim the Google Business Profile for the Andheri West office. Keep the name, address and phone identical everywhere (NAP).
3. Earn coverage and links: post-event press (as with The Economic Times), partner announcements linking to the event page, and speaker and sponsor pages linking back.
4. Publish event recaps and roundtable takeaways on the Insights page after every event. Fresh, specific, first-hand content is what both Google and AI answer engines cite.
5. Put the event page URL on every event listing (LinkedIn events, AllEvents, Townscript and similar) so all signals point to one canonical page per event.
6. Keep event dates accurate and rebuild often. Stale or conflicting dates hurt trust signals.

## Project structure

```
src/
  data/          site, events and content (the CMS layer)
  components/    ui, layout (header/footer), events, forms, media
  pages/         one file per page template
  lib/           router, analytics, forms, date formatting
  seo.js         meta tags and JSON-LD per route
  routes.js      URL → page mapping
  entry-server.jsx  SSR entry used by the prerender step
scripts/prerender.mjs  writes the static pages, sitemap, robots and llms.txt
```

`npm run build:preview-artifact` builds the shareable design preview (hash URLs, labelled media placeholders, no external requests). It is not for production.

## Media (photos, videos, logos)

All real media lives in `public/media/` and is wired through `src/data/media.js`:

- `events/` – each event's own banner (from its event site). Events marked `seriesArt` use their series' art until their own banner is published.
- `gallery/<event>/` – highlight photos as shown on each event's site. `speakers/<event>/` – speaker photos from the event sites.
- `partners/` – partner logos from technophilesindia.com/partners.php and the event sites.
- `videos/<youtube-id>.webp` – Silicon Voices and highlight thumbnails from youtube.com/@TechnophilesIndia.
- `hero.mp4`, `hero-mobile.mp4` – the stage reel from the current site.

Event cards and titles link to each event's own domain (`site` in `src/data/events.js` / `media.js`).
Press thumbnails are drawn by `src/components/press.jsx` from the covered event's photos, not copied from publishers.
Social handles are in `SITE.social` (`src/data/site.js`).
