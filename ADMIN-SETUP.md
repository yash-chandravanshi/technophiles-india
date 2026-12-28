# Admin, blog and Silicon Voices — setup

Three features, one backend. Sanity holds the content, the site fetches it at
build time, and `/admin` is where it is written.

Nothing here is switched on until the environment variables are set. Until then
the site builds exactly as it did before, from the files in `src/data/`. You can
deploy today and connect this next week.

---

## What you are setting up

| | Where the admin edits it | Where it appears |
|---|---|---|
| Roundtables and events | /admin → Roundtables & events | `/events/<slug>`, the events pages, topic pages, homepage, sitemap, calendar feed |
| Blog posts | /admin → Blog posts | `/blog` and `/blog/<slug>` |
| Silicon Voices | YouTube playlist, plus /admin for guest names | `/silicon-voices`, homepage, insights |

---

## 1. Sanity — mostly automatic

There is exactly one thing a script cannot do for you: sign in. Creating the
account accepts Sanity's terms, and that has to be you, in your browser, under
your own login. Everything after it is handled by `npm run setup:cms`.

### The part only you can do (about 3 minutes)

1. Sign up at [sanity.io](https://www.sanity.io) with the account the business
   will keep. Free plan, no card.
2. In the project folder, run:

```
npx sanity login
```

Pick the same account. It opens a browser, you approve, and the CLI is signed in.

**On Windows PowerShell** `npx` may be refused with *"npx.ps1 cannot be loaded
because running scripts is disabled on this system"*. That is PowerShell's
default execution policy, not a problem with the project. Use `npx.cmd` instead:

```
npx.cmd sanity login
```

The project's own scripts are unaffected: they call the tools in `node_modules`
through Node directly, never through `npx`.

### The part the script does

```
npm run setup:cms
```

It will:

- create the **Technophiles India** project, or let you pick one you already have
- create the `production` dataset
- **allow your domains to reach the API** — your live site, the `www` variant and
  `localhost:5173`. Without this the admin panel loads and then cannot connect,
  which is the single most confusing way this can fail
- create the deploy webhook, if you paste in a deploy hook URL
- take your YouTube key and playlist, if you have them ready
- write `.env.local`
- run a real fetch to prove it works
- print the exact variables to set on your host

Run it as many times as you like. It reuses what already exists.

### Then put the existing roundtables in

```
npm run seed:cms
```

That imports the 18 roundtables already on the site — the two upcoming ones and
the sixteen on the CXO Roundtables record list — with their dates, cities,
venues and partners, so the Studio opens with real content instead of an empty
list. They have no images, because the site never had any for them; add a banner
to each from the Images tab when you have one.

Running it twice does nothing the second time. Pass `--replace` if you
deliberately want to overwrite what is in the Studio with what is in the files.

### On your host

The script prints these. Set them in Netlify (or Vercel, Cloudflare) under
Settings → Environment variables, then redeploy:

```
VITE_SANITY_PROJECT_ID = 7xk2p9ab
VITE_SANITY_DATASET    = production
```

**That alone is not enough.** Sanity also has to accept browser requests coming
from the live domain, or `/admin` loads and then shows "Connect this Studio to
your project" instead of a login. One command does it:

```bash
npm run cms -- login
npm run go-live -- https://your-domain.com
```

`/admin` now loads the Studio and asks for a login.

For the full launch sequence on Netlify — repository, build settings, every
variable, the rebuild webhook and the domain — see **DEPLOY.md**.

### Invite the team

**[sanity.io/manage](https://www.sanity.io/manage) → Members → Invite.** They sign
in with Google or an email link. No shared password, and removing someone is one
click. The free plan covers 20 people.

### If you would rather do it by hand

Every step the script takes has a manual equivalent:

| Step | By hand |
|---|---|
| Create project and dataset | sanity.io/manage → Create new project, dataset `production` |
| Allow your domains | Manage → API → CORS origins → Add. Add your domain and `http://localhost:5173`, both with **Allow credentials** ticked |
| Deploy webhook | Manage → API → Webhooks → Create. URL = your host's deploy hook, dataset `production`, trigger on create/update/delete, filter `_type in ["roundtable", "post", "episode"]` |
| Environment variables | As above |

## 1b. Opening the admin while developing

`/admin` is a separate application. `npm run dev` serves only the website, so
`localhost:5173/admin` shows the site's own "page not found". That is expected.

Start the admin on its own server, in a second terminal:

```
npm run dev:admin
```

Then open **http://localhost:3333/admin/**.

The first time, the Studio says *"Connect this Studio to your project"* with an
**Add CORS origin** button. Click it, approve, reload. That is the CORS step, done
from inside the Studio instead of the management console.

On the deployed site none of this applies. `npm run build` puts the Studio at
`/admin` on your own domain, which is the address the client will use.

### If the Studio shows "not connected yet"

The project id is not reaching it. Check that a file named exactly `.env.local`
exists in the project folder, containing:

```
VITE_SANITY_PROJECT_ID=your_project_id
VITE_SANITY_DATASET=production
```

Editing `.env.example` does nothing. It is a template, and Vite does not read it.
Copy it to `.env.local` and edit that.

## 1c. Seeing what you published

Content is pulled into the site **when the site builds**, not live from the
browser. That is what keeps every page static and fast. So after you hit Publish
in the Studio, the site needs to fetch again.

While developing, `npm run dev` now fetches first, so stopping and restarting it
is enough.

Better, if the dev server is already running: leave it running, and in a second
terminal run

```
npm run fetch
```

That rewrites the content file and the page in your browser refreshes by itself.
No restart.

On the live site the deploy webhook does this for you: Publish → your host
rebuilds → the page is live in a minute or two. Without the webhook, published
content waits for your next deploy. That is the one step still to do.

### Drafts never reach the site

Sanity keeps an unpublished edit as a separate draft document. Only published
documents are fetched, so a half-written roundtable stays private until you
press Publish, even though the dataset itself is public on the free plan.

## 2. Silicon Voices from YouTube (10 minutes, once)

Upload a video to the playlist and it appears on the site at the next build. No
one has to touch the code.

### Get an API key

1. [console.cloud.google.com](https://console.cloud.google.com) → create a
   project, or use an existing one.
2. **APIs & Services → Library → YouTube Data API v3 → Enable.**
3. **Credentials → Create credentials → API key.** Copy it.
4. Click the key → **API restrictions → Restrict key → YouTube Data API v3.**
   Do this. An unrestricted key that leaks can be used against your whole Google
   Cloud project.

The key is used on the build machine only. It never reaches the browser.

### Point it at the videos

`YOUTUBE_PLAYLIST_ID` takes whichever of these is easiest to lay hands on:

| What you paste | What happens |
|---|---|
| `https://www.youtube.com/@TechnophilesIndia/videos` | resolves to the channel's uploads |
| `@TechnophilesIndia` | same |
| `https://www.youtube.com/playlist?list=PL…` | uses that playlist |
| `PL…` or `UU…` | used as-is |

The build logs what it resolved to, so you can see which it picked:

```
  YouTube   resolved @TechnophilesIndia to playlist UUFV8MHcIJB_4KnuFAaB5D5w
  YouTube   45 videos in the playlist
```

A channel address pulls **every public video on the channel**. That is right
while the channel is Silicon Voices and nothing else. The day you post
something that is not an episode, make a real playlist for the episodes and
paste its link here instead.

A specific playlist must be **Public** or **Unlisted**. A private one returns
nothing to the API.

### Set the variables

```
YOUTUBE_API_KEY     = AIza...
YOUTUBE_PLAYLIST_ID = https://www.youtube.com/@TechnophilesIndia/videos
```

Restrict the key to **YouTube Data API v3** in Google Cloud Console →
Credentials → your key → API restrictions. An unrestricted key can be used
against any Google API you have enabled, by anyone who finds it.

### Guest names

YouTube has no field for the guest's name, their job title or the topic, so a
new video shows with its YouTube title and no guest line until you add one.

In **/admin → Silicon Voices details**, create an entry:

- **YouTube video ID** — the 11 characters after `v=` in the video link
- **Guest name**, **Company and job title**, **Topic**

The build log tells you when any are outstanding:

```
note  3 of 24 episodes have no guest name yet.
```

You can also hide a video from the site there without unlisting it on YouTube.

### Quota

The YouTube Data API gives 10,000 units a day free. Reading the playlist costs
1 unit per 50 videos, so a build uses 1 or 2. You will not get near the limit.

---

## 3. Writing a roundtable

**/admin → Roundtables & events → Create.**

The form is in five tabs, in the order the page reads:

- **The basics** — title, web address, type, description, who it is for, topics
- **When & where** — date, city, venue
- **Speakers & partners** — name, job title and photo for each; partner logos
- **Images** — banner, card image, photo gallery
- **Extras** — highlights, event website, YouTube video, feature on homepage

Then **Publish**. After the rebuild the page is at `/roundtables/<web address>`
and a card for it appears on **What We Do → CXO Roundtables**, newest first.

**Roundtables are not events.** They are closed-door and invitation-only, so
they stay off `/events`, off the topic pages and out of the calendar feed. A
conference belongs in `src/data/events.js`; a roundtable belongs here.

Two things worth knowing:

- **Type** decides the form on the page. *Roundtable* shows "request an
  invitation", *Conference* shows "register".
- **Do not change the web address** once the link has been shared. It is also
  the event's calendar ID, so changing it breaks subscriptions.

A partner logo uploaded here is reused anywhere else that partner appears.

---

## 4. Writing a blog post

**/admin → Blog posts → Create.** Title, standfirst, cover image, author, date,
topics, then the body. The editor supports headings, sub-headings, quotes,
bullet and numbered lists, bold, italic, links and inline images.

Publish and it is at `/blog/<web address>`, at the top of `/blog`, in the
sitemap, and carries `BlogPosting` structured data so Google can show it as an
article. The cover image is what appears when the post is shared on LinkedIn or
WhatsApp.

A **publish date in the future** keeps the post off the site until that date, as
long as the site rebuilds on or after it. A nightly scheduled build on your host
makes that reliable.

---

## About /admin and who can reach it

Be clear on what is protecting what.

**What is true:** `/admin` is not linked from anywhere on the site, it carries
`noindex, nofollow, noarchive`, and `robots.txt` disallows it, so it will not
turn up in Google. Sanity handles the login, and no password lives in this
repository or in the site's code.

**What is not true:** that typing `/admin` fails for anyone but you. It is a
public URL on a public site. Anyone who types it reaches the login screen. The
login is the protection, not the obscurity. That is how every CMS on the web
works, and it is fine, as long as nobody treats the address itself as a secret.

**One thing to watch.** On Sanity's free plan datasets are public, which means
the content API can be read by anyone who knows the project ID, including
**unpublished drafts**. For a marketing site that is mostly moot: it is all
headed for a public page. It matters for an unannounced roundtable with a named
partner under embargo. Either keep that out of Sanity until it is announced, or
move to the Growth plan at $15 per seat for a private dataset.

---

## What happens when something is wrong

The build never fails because of this. `scripts/fetch-content.mjs` catches every
error, prints it, and lets the build continue using the content already in
`src/data/`. A wrong key or an expired token gets you the previous content, not
a broken site. Read the deploy log:

```
Fetching live content
  Sanity    3 roundtables, 7 posts, 12 episode details
  YouTube   24 videos in the playlist
  wrote     src/data/_remote.json from sanity + youtube
```

| In the log | What it means |
|---|---|
| `not configured` | The environment variable is missing or misspelt on the host |
| `Dataset "production" not found` | Wrong project ID, or the dataset has another name |
| `HTTP 403` from YouTube | The API key is restricted to the wrong API, or the key is wrong |
| `HTTP 404` from YouTube | Wrong playlist ID, or the playlist is private |
| Content published but the site is unchanged | The deploy webhook is missing. See step 1 |
| `/admin` loads but spins, or the console says CORS | Your domain is not on the CORS list. Re-run `npm run setup:cms`, or add it by hand under Manage → API → CORS origins with **Allow credentials** ticked |

---

## The files

| | |
|---|---|
| `sanity/schemas/*.js` | What the admin form asks for. Edit these to add a field |
| `sanity/sanity.config.js` | Studio configuration, mounted at `/admin` |
| `vite.admin.config.js` | Builds the Studio on its own, into `dist/admin` |
| `scripts/fetch-content.mjs` | Pulls Sanity and YouTube into the build |
| `scripts/build-admin.mjs` | Builds the Studio, and only when a project is configured |
| `scripts/setup-cms.mjs` | `npm run setup:cms` — project, dataset, CORS, webhook, .env.local |
| `scripts/seed-cms.mjs`, `seed-data.ndjson` | `npm run seed:cms` — the 18 existing roundtables |
| `src/data/remote.js` | Turns what was fetched into the shapes the pages use |
| `src/data/_remote.json` | Generated every build. Do not edit, do not commit |
| `src/components/portable.jsx` | Renders the blog body |
| `src/pages/Blog.jsx`, `BlogPost.jsx` | The blog |

To add a field to the roundtable form, add it to
`sanity/schemas/roundtable.js`, read it in the GROQ query in
`scripts/fetch-content.mjs`, and map it in `src/data/remote.js`. Three files, in
that order.
