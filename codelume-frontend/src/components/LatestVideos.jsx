// LatestVideos — auto-updating YouTube sections (server component).
// Reads the channel's public RSS feed, so every new video or Short
// uploaded to YouTube appears here automatically. No API key needed.
// Shorts and long videos are shown in two separate premium sections:
// "Daily Reels" (portrait rail) and "Videos" (landscape grid).
// The feed is revalidated every 10 minutes.

const CHANNEL_ID = "UCYntDOYBFSsThB1e-dR2rvA";
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CHANNEL_URL = "https://www.youtube.com/@rafaycodelume";

// Featured fallback so the Videos section never looks empty.
const FEATURED_VIDEO = {
  id: "15aS50Vg7EI",
  title: "SQL SELECT Explained in 3 Minutes | SQL for Beginners — Part 1",
  published: null,
};

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/rafaycodelume" },
  { label: "Facebook", href: "https://www.facebook.com/rafaycodelume" },
  { label: "TikTok", href: "https://www.tiktok.com/@rafaycodelume" },
];

function decodeEntities(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, "&");
}

function parseFeed(xml) {
  const videos = [];
  const entries = xml.split("<entry>").slice(1);
  for (const entry of entries) {
    const id = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1];
    const title = entry.match(/<title>([^<]+)<\/title>/)?.[1];
    const published = entry.match(/<published>([^<]+)<\/published>/)?.[1];
    if (!id || !title) continue;
    videos.push({
      id,
      title: decodeEntities(title),
      published: published || null,
    });
  }
  return videos;
}

// The RSS feed carries no duration, so classify each entry by asking
// YouTube: /shorts/<id> redirects to /watch for a long video and stays
// put (200) for a real Short. Cached for a day; any failure defaults
// the item to the Videos section.
async function isShort(video) {
  if (video.id === FEATURED_VIDEO.id) return false;
  try {
    const res = await fetch(`https://www.youtube.com/shorts/${video.id}`, {
      redirect: "manual",
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(5000),
    });
    const location = res.headers.get("location") || "";
    if (res.status >= 300 && res.status < 400 && location.includes("/watch")) {
      return false;
    }
    return res.status === 200;
  } catch {
    return false;
  }
}

async function getSections() {
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: 600 } });
    if (!res.ok) return { reels: [], videos: [] };
    const entries = parseFeed(await res.text());
    const flags = await Promise.all(entries.map((entry) => isShort(entry)));
    const reels = entries.filter((_, i) => flags[i]).slice(0, 12);
    const videos = entries.filter((_, i) => !flags[i]).slice(0, 9);
    return { reels, videos };
  } catch {
    return { reels: [], videos: [] };
  }
}

function formatDate(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function PlayBadge({ className = "" }) {
  return (
    <span
      className={`flex items-center justify-center rounded-full bg-white/90 text-[#0B1F4B] shadow-md backdrop-blur ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="ml-0.5 h-3.5 w-3.5"
        aria-hidden="true"
      >
        <path d="M8 5.14v13.72c0 .8.87 1.3 1.56.88l10.5-6.86a1.04 1.04 0 0 0 0-1.76L9.56 4.26A1.03 1.03 0 0 0 8 5.14z" />
      </svg>
    </span>
  );
}

function SectionHeading({ eyebrow, heading, subline }) {
  return (
    <div className="max-w-2xl">
      <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-orange-500">
        {eyebrow}
      </p>
      <h2 className="mt-4 text-[34px] font-semibold leading-[1.05] tracking-tight text-[#0B1F4B] sm:text-[48px]">
        {heading}
      </h2>
      <p className="mt-4 text-[16px] leading-relaxed text-[#4B5563] sm:text-[17px]">
        {subline}
      </p>
    </div>
  );
}

export default async function LatestVideos() {
  const { reels, videos } = await getSections();
  const longVideos = videos.length > 0 ? videos : [FEATURED_VIDEO];

  return (
    <>
      {/* ——— Daily Reels ——— */}
      <section id="reels" className="w-full bg-white py-24">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 md:px-12">
          <SectionHeading
            eyebrow="Shorts · Daily"
            heading="Learn in under a minute."
            subline="One concept, one reel — simple theory, real code."
          />
        </div>

        {reels.length > 0 ? (
          <div className="mt-12 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex w-max snap-x snap-mandatory gap-5 px-4 pb-4 sm:px-8 md:px-12 lg:mx-auto lg:w-full lg:max-w-7xl">
              {reels.map((reel) => (
                <a
                  key={reel.id}
                  href={`https://www.youtube.com/shorts/${reel.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative aspect-[9/16] w-44 shrink-0 snap-start overflow-hidden rounded-[28px] bg-[#0B1F4B] shadow-[0_10px_36px_rgba(11,31,75,0.16)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_48px_rgba(11,31,75,0.24)] sm:w-52"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.ytimg.com/vi/${reel.id}/oardefault.jpg`}
                    alt={reel.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                  <span className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <PlayBadge className="absolute left-4 top-4 h-9 w-9" />
                  <span className="absolute inset-x-0 bottom-0 p-4">
                    <span className="line-clamp-2 text-[14px] font-semibold leading-snug text-white">
                      {reel.title}
                    </span>
                    {reel.published ? (
                      <span className="mt-1.5 block text-[12px] font-medium text-white/70">
                        {formatDate(reel.published)}
                      </span>
                    ) : null}
                  </span>
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* ——— Videos ——— */}
      <section
        id="videos"
        className="w-full bg-gradient-to-b from-white via-[#F4F7FC] to-[#EDF2F9] py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 md:px-12">
          <SectionHeading
            eyebrow="YouTube · Tutorials"
            heading="Full lessons, step by step."
            subline="Complete tutorials and series — SQL and JavaScript in 3 Minutes."
          />

          <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {longVideos.map((video) => (
              <a
                key={video.id}
                href={`https://www.youtube.com/watch?v=${video.id}`}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-3xl border border-white bg-white shadow-[0_4px_24px_rgba(11,31,75,0.07)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_44px_rgba(11,31,75,0.14)]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#E6ECF5]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <PlayBadge className="h-12 w-12 opacity-0 transition-all duration-300 group-hover:scale-105 group-hover:opacity-100" />
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="line-clamp-2 min-h-[46px] text-[16px] font-semibold leading-snug text-[#0B1F4B]">
                    {video.title}
                  </h3>
                  {video.published ? (
                    <p className="mt-2 text-[13px] font-medium text-[#8A94A6]">
                      {formatDate(video.published)}
                    </p>
                  ) : null}
                </div>
              </a>
            ))}
          </div>

          <div className="mt-14 flex flex-wrap items-center gap-3">
            <a
              href={CHANNEL_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-[#0B1F4B] px-8 py-3.5 text-[14px] font-semibold text-white shadow-[0_10px_28px_rgba(11,31,75,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#12295E]"
            >
              Watch on YouTube
            </a>
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full border border-[#D7DEEA] bg-white px-6 py-3.5 text-[14px] font-medium text-[#0B1F4B] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0B1F4B]/30"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
