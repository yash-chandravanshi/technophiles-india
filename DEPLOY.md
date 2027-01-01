# Going live on Netlify

> **On Vercel instead?** The repo carries `vercel.json`, so the build command,
> the `/admin` rewrites and the headers are already right. Everything below
> still applies except the Netlify-specific clicking: set the same five
> environment variables under Settings → Environment Variables, and use the
> project's **stable** domain (`<project>.vercel.app`) for the Sanity CORS
> origin — not the per-deployment URL, which changes on every push. For
> rebuild-on-publish, Vercel's equivalent of a build hook is Settings → Git →
> Deploy Hooks.


Everything below is once-only. After it, publishing in `/admin` is the whole
workflow — write, hit Publish, the site rebuilds itself.

Budget about 20 minutes, most of it waiting for the first build.

---

## First, the thing that is easy to get wrong

**`/admin` does not need a server, and it does not need `npm run dev:admin`.**

`npm run build` compiles Sanity Studio into `dist/admin` as plain static files,
the same as every other page. On Netlify it is just there. `npm run dev:admin`
exists only so you can open the Studio while working on your own machine; it
has nothing to do with the deployed site.

What `/admin` *does* need, once, is for Sanity to accept browser requests from
your domain. That is step 4. Skip it and `/admin` loads but shows
"Connect this Studio to your project" instead of a login.

---

## How content reaches the site

Two paths, and the site uses both.

**Instantly, in the browser.** Every page ships as prerendered HTML, then asks
Sanity what exists now and fills in anything newer. A roundtable or post
published a minute ago shows up on the next page load, with no rebuild. Its own
page works too: `vercel.json` rewrites a `/roundtables/<slug>` that was not
built to `roundtables/_fallback.html`, a shell that reads the slug from the
address bar and renders it.

One request per page load, to Sanity's API CDN, shared by every component on
the page. If Sanity is unreachable or over quota the request fails silently and
the page keeps the content it was built with. The site is never broken by this,
only occasionally a build behind.

**Properly, at the next build.** The live path leaves the prerendered HTML and
the sitemap unchanged, so a crawler would not see the new page. The webhook in
step 6 fixes that: publishing also triggers a rebuild, and a minute later the
page is static and indexed like every other.

Episodes are not in the live path. Their titles and thumbnails come from the
YouTube API, which needs a key, and a key in browser JavaScript is a key anyone
can take. Silicon Voices updates on rebuild only.

---

## 1. Put the code on GitHub

Netlify builds from a repository, which is what makes "publish in the Studio →
site updates" possible later.

```bash
git init
git add .
git commit -m "Technophiles India website"
git branch -M main
git remote add origin https://github.com/<you>/technophiles-india.git
git push -u origin main
```

`.gitignore` already keeps `node_modules`, `dist` and `.env.local` out. Check
before you push that `.env.local` is **not** listed:

```bash
git status --short | grep env
```

Nothing should come back.

---

## 2. Create the Netlify site

**app.netlify.com → Add new site → Import an existing project → GitHub →**
pick the repository.

Netlify reads `netlify.toml` from the repo, so the build settings are already
filled in:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |
| Node version | 22 |

Leave them as they are. Do not deploy yet — set the variables first, or the
first build produces a site with no content.

---

## 3. Environment variables

**Site configuration → Environment variables → Add a variable.** Add all five,
scoped to all deploy contexts:

| Key | Value |
|---|---|
| `VITE_SANITY_PROJECT_ID` | `bht5koxf` |
| `VITE_SANITY_DATASET` | `production` |
| `VITE_SITE_URL` | `https://technophilesindia.com` |
| `YOUTUBE_API_KEY` | your key |
| `YOUTUBE_PLAYLIST_ID` | `https://www.youtube.com/@TechnophilesIndia/videos` |

Notes:

- **`YOUTUBE_API_KEY` must be a new key.** The one used while building this was
  pasted into a chat, so treat it as burned. Delete it in Google Cloud Console
  → APIs & Services → Credentials, create a new one, and restrict it to
  **YouTube Data API v3** under *API restrictions*. Then put the new key here
  and nowhere else.
- `YOUTUBE_PLAYLIST_ID` takes the channel address, a playlist link, a `PL…` or
  `UU…` id, or an `@handle`. The build resolves whichever you give it and logs
  what it resolved to.
- `VITE_SITE_URL` is what canonical tags, the sitemap and share cards are built
  from. Set it to the real domain, not the `.netlify.app` one, or Google will
  index the wrong address.

Now **Deploys → Trigger deploy → Deploy site.**

The build log should contain lines like:

```
  Sanity    2 roundtables, 1 posts, 0 episode details
  YouTube   resolved @TechnophilesIndia to playlist UUFV8MHcIJB_4KnuFAaB5D5w
  YouTube   45 videos in the playlist
Prerendered 57 pages + 404, sitemap.xml, robots.txt, llms.txt, 6 calendar feeds
Admin     building Sanity Studio into dist/admin
```

If a line says a service is *not configured*, that variable did not reach the
build. The build still succeeds — it falls back to the content committed in
`src/data/` rather than failing — so check the log, don't just check that it
went green.

---

## 4. Let the Studio talk to Sanity from the live domain

This is the step that makes `/admin` work. On your machine:

```bash
npm run cms -- login
npm run go-live -- https://technophilesindia.com
```

It prints what it did:

```
Project bht5koxf

  allowed          https://technophilesindia.com

Done. /admin can sign in from these domains.
```

Run it again for any other address the Studio will be opened from — the
Netlify subdomain, or a staging domain:

```bash
npm run go-live -- https://technophilesindia.netlify.app
```

It is safe to run repeatedly; an origin already allowed is skipped.

<details>
<summary>Doing it by hand instead</summary>

**[sanity.io/manage](https://www.sanity.io/manage) → your project → API → CORS
origins → Add origin.** Enter `https://technophilesindia.com`, tick **Allow
credentials**, save. The credentials tick is required: without it the login
cookie is not sent and sign-in fails with no useful error.

</details>

---

## 5. Give the client their login

**[sanity.io/manage](https://www.sanity.io/manage) → your project → Members →
Invite member.** Enter their email.

They sign in with Google or an email link. No password is shared, nothing is
stored in the repo, and removing them later is one click. The free plan covers
20 people.

Be straight with them about what this is: **`/admin` is a public URL with a
login on it**, exactly like WordPress or Shopify. Anyone can reach the login
screen; only invited members get past it. The address is not the protection and
should not be treated as a secret.

---

## 6. Make publishing update the site

Right now the site only changes when you push code. This connects the Publish
button to a rebuild.

**In Netlify:** Site configuration → Build & deploy → Build hooks → **Add build
hook**. Name it `Sanity publish`, branch `main`. Copy the URL it gives you.

**In Sanity:** [sanity.io/manage](https://www.sanity.io/manage) → your project →
API → Webhooks → **Create webhook**.

| Field | Value |
|---|---|
| Name | `Netlify rebuild` |
| URL | the build hook URL |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | `_type in ["roundtable", "post", "episode"]` |
| HTTP method | `POST` |

This one cannot be scripted — `sanity hooks create` is interactive only — so it
is a browser job.

Test it: change a blog post title in `/admin`, hit Publish, and watch Deploys in
Netlify. A build should start within a few seconds and the site updates in about
a minute.

---

## 6b. Write the shared blog banner

Every blog post carries a promotional banner at its foot, and the blog index
carries the same one. It is written once, not per post.

In the Studio, open **Blog settings** in the sidebar (below Silicon Voices
details) and fill in the default banner: a small label, a heading, a
supporting line, the button text and where the button goes. Publish it.

Until that document exists no banner appears anywhere, which is the correct
behaviour rather than a fault — an empty banner would be worse than none.

A single post can override it: open the post, go to the **Call to action**
tab and choose "Write one just for this post", or "No banner on this post".
To pull the banner from the whole archive at once, switch off "Show the
banner on posts" in Blog settings.

## 7. The domain

**Domain management → Add a domain → `technophilesindia.com`.**

Netlify gives you either nameservers or an A/CNAME pair to set at your
registrar. Either works; nameservers are less fiddly. HTTPS is issued
automatically once DNS resolves, usually within the hour.

After the domain is live, if `VITE_SITE_URL` was pointing at the Netlify
subdomain, change it and redeploy.

---

## Before you call it done

- [ ] Home, Events, each What We Do page, Silicon Voices, Blog, Contact all load
- [ ] A roundtable card on `/what-we-do/cxo-roundtables` opens its own page
- [ ] `/silicon-voices` shows the episodes with real thumbnails
- [ ] A blog post opens from `/blog` and reads properly on a phone
- [ ] The contact form submits and the enquiry arrives
- [ ] `/admin` shows a login, and the client can get in
- [ ] Publishing in `/admin` starts a Netlify build
- [ ] `https://technophilesindia.com/robots.txt` contains `Disallow: /admin`
- [ ] The old YouTube API key is deleted in Google Cloud Console

---

## One caveat worth knowing

On Sanity's free plan the dataset is **public**. The content API can be read by
anyone who knows the project ID, and the project ID ships in the site's
JavaScript because the browser needs it. That includes **unpublished drafts**.

For a marketing site this mostly does not matter — it is all headed for a public
page anyway. It matters for an unannounced roundtable naming a partner under
embargo. Either keep that out of Sanity until it is announced, or move to the
Growth plan for a private dataset.

Drafts are already excluded from the built site, so nothing unpublished appears
on a page. This is about the API, not the website.
