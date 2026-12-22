// LatestVideos — auto-updating YouTube section (server component).
// Reads the channel's public RSS feed, so every new video or Short
// uploaded to YouTube appears here automatically. No API key needed.
// The feed is revalidated every hour.

const CHANNEL_ID = "UCYntDOYBFSsThB1e-dR2rvA";
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const CHANNEL_URL = "https://www.youtube.com/@rafaycodelume";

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
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      url: `https://www.youtube.com/watch?v=${id}`,
    });
    if (videos.length >= 12) break;
  }
  return videos;
}

async function getVideos() {
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseFeed(xml);
  } catch {
    return [];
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

export default async function LatestVideos() {
  const videos = await getVideos();

  return (
    <section id="videos" className="w-full bg-white py-20 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-8 md:px-12">
        <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-orange-500">
          Learn with me
        </p>
        <h2 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-tight text-[#111827] sm:text-[42px]">
          New videos, every day.
        </h2>
        <p className="mt-4 max-w-[560px] text-[16px] leading-relaxed text-[#45474d]">
          Simple theory, real code — daily tutorials on JavaScript, SQL and
          web development.
        </p>

        {videos.length > 0 ? (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video) => (
              <a
                key={video.id}
                href={video.url}
                target="_blank"
                rel="noreferrer"
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_2px_16px_rgba(17,24,39,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(17,24,39,0.12)]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-gray-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111827]/85 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="ml-0.5 h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M8 5.14v13.72c0 .8.87 1.3 1.56.88l10.5-6.86a1.04 1.04 0 0 0 0-1.76L9.56 4.26A1.03 1.03 0 0 0 8 5.14z" />
                      </svg>
                    </span>
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="line-clamp-2 min-h-[44px] text-[15px] font-semibold leading-snug text-[#111827]">
                    {video.title}
                  </h3>
                  {video.published ? (
                    <p className="mt-2 text-[13px] text-gray-400">
                      {formatDate(video.published)}
                    </p>
                  ) : null}
                </div>
              </a>
            ))}
          </div>
        ) : null}

        <div className="mt-12 flex flex-wrap items-center gap-3">
          <a
            href={CHANNEL_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-[#111827] px-7 py-3 text-[14px] font-medium text-white shadow-sm transition-colors hover:bg-black"
          >
            Watch on YouTube
          </a>
          {SOCIALS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-6 py-3 text-[14px] font-medium text-[#111827] transition-colors hover:border-gray-300 hover:bg-gray-50"
            >
              {social.label}
            </a>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-gray-400">@rafaycodelume</p>
      </div>
    </section>
  );
}
