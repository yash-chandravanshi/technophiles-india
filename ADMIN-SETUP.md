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

## 1. Sanity (25 minutes, once)

### Create the project

1. Sign up at [sanity.io](https://www.sanity.io) with the account the business
   will keep. Free plan, no card.
2. Create a project. Call it **Technophiles India**. Dataset name: `production`.
3. Copy the **Project ID** from the project's dashboard. It looks like `7xk2p9ab`.

### Add the invite list

**Manage → Members → Invite.** Everyone who should be able to publish needs an
invite. They sign in with Google or an email link. There is no shared password
to pass around, and removing someone is one click.

The free plan covers 20 people, which is far more than you need.

### Point the site at it

Set these on your host (Vercel, Netlify or Cloudflare → Settings → Environment
variables):

```
VITE_SANITY_PROJECT_ID = 7xk2p9ab
VITE_SANITY_DATASET    = production
```

Redeploy. `/admin` now loads the Studio and asks for a login.

### Make publishing rebuild the site

Without this, publishing changes the content but the live pages stay as they
were until the next deploy.

1. In your host, create a **Deploy Hook** and copy the URL.
   Vercel: Settings → Git → Deploy Hooks. Netlify: Site configuration → Build &
   deploy → Build hooks.
2. In Sanity: **Manage → API → Webhooks → Create webhook**.
   - URL: the deploy hook you just copied
   - Dataset: `production`
   - Trigger on: Create, Update, Delete
   - HTTP method: POST
   - Filter: `_type in ["roundtable", "post", "episode"]`

Publish something and the site rebuilds. One to two minutes from clicking
Publish to the page being live.

---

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

### Get the playlist ID

Open the playlist on YouTube. The address ends `?list=PLxxxxxxxxxxxx`. The
playlist ID is the `PL...` part.

Make the playlist **Public** or **Unlisted**. A private playlist returns nothing
to the API.

### Set the variables

```
YOUTUBE_API_KEY     = AIza...
YOUTUBE_PLAYLIST_ID = PL...
```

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

Then **Publish**. The page appears at `/events/<web address>` after the rebuild,
and takes its place on the events listing, the matching topic pages, the
sitemap and the calendar feed automatically.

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

---

## The files

| | |
|---|---|
| `sanity/schemas/*.js` | What the admin form asks for. Edit these to add a field |
| `sanity/sanity.config.js` | Studio configuration, mounted at `/admin` |
| `vite.admin.config.js` | Builds the Studio on its own, into `dist/admin` |
| `scripts/fetch-content.mjs` | Pulls Sanity and YouTube into the build |
| `scripts/build-admin.mjs` | Builds the Studio, and only when a project is configured |
| `src/data/remote.js` | Turns what was fetched into the shapes the pages use |
| `src/data/_remote.json` | Generated every build. Do not edit, do not commit |
| `src/components/portable.jsx` | Renders the blog body |
| `src/pages/Blog.jsx`, `BlogPost.jsx` | The blog |

To add a field to the roundtable form, add it to
`sanity/schemas/roundtable.js`, read it in the GROQ query in
`scripts/fetch-content.mjs`, and map it in `src/data/remote.js`. Three files, in
that order.
