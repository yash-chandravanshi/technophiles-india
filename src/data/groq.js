/*
 * The queries that read published content out of Sanity.
 *
 * Shared on purpose: scripts/fetch-content.mjs runs them at build time, and
 * src/lib/live.js runs the same text in the browser. One definition means the
 * live page and the built page can never disagree about what counts as
 * published.
 *
 * Every query excludes drafts. On Sanity's free plan the dataset is public, so
 * an unpublished draft is readable by anyone holding the project id; keeping
 * the filter here means no surface can leak one by accident.
 */

export const ROUNDTABLES = `*[_type == "roundtable" && defined(slug.current) && !(_id in path("drafts.**"))]{
    "slug": slug.current, title, kind, summary, audience, topics,
    start, end, city, venue, site, video, featured, highlights,
    agenda[]{time, item, detail},
    "speakers": speakers[]{name, role, "photo": photo.asset->url},
    "partners": partners[]{name, "logo": logo.asset->url},
    "hero": hero.asset->url, "heroAlt": hero.alt,
    "image": image.asset->url, "imageAlt": image.alt,
    "gallery": gallery[]{"url": asset->url, alt}
  } | order(start desc)`

export const POSTS = `*[_type == "post" && defined(slug.current) && defined(body) && publishedAt <= now() && !(_id in path("drafts.**"))]{
    "slug": slug.current, title, excerpt, publishedAt, topics,
    "cover": cover.asset->url, "coverAlt": cover.alt,
    "gallery": gallery[]{"url": asset->url, alt, caption},
    faq[]{question, answer},
    metaTitle, metaDescription, keywords, canonicalUrl, noindex,
    author{name, role, "photo": photo.asset->url},
    body[]{
      ...,
      _type == "image" => { "url": asset->url, alt, caption }
    }
  } | order(publishedAt desc)`

export const EPISODES = `*[_type == "episode" && defined(videoId) && !(_id in path("drafts.**"))]{ videoId, guest, role, topic, titleOverride, hidden }`

/*
 * One request for everything the browser is allowed to refresh by itself.
 *
 * Episodes are deliberately absent: their titles and thumbnails come from the
 * YouTube API, which needs a key, and a key in browser JavaScript is a key
 * anyone can take. Episodes stay a build-time concern.
 */
export const LIVE = `{"roundtables": ${ROUNDTABLES}, "posts": ${POSTS}}`
