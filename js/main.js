const CHANNEL_ID = "UCke1ji1ju117fG2wsYKS70Q";
const RSS = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const RSS2JSON = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(RSS)}`;

const FALLBACK_VIDEOS = [
  {
    id: "hbq4_X1iTQI",
    title: "Introduction to Hermes AI Agent | Step-by-Step Newbie-Friendly Guide | 2026",
    url: "https://www.youtube.com/watch?v=hbq4_X1iTQI",
    published: "2026-07-15T21:17:54+00:00",
    thumbnail: "https://i.ytimg.com/vi/hbq4_X1iTQI/hqdefault.jpg",
    views: "123",
  },
  {
    id: "rHX9vomMD-0",
    title: "How to connect Telegram channel to Postiz | Step-by-Step Newbie-Friendly Guide | 2026",
    url: "https://www.youtube.com/watch?v=rHX9vomMD-0",
    published: "2026-06-10T15:51:54+00:00",
    thumbnail: "https://i.ytimg.com/vi/rHX9vomMD-0/hqdefault.jpg",
    views: "178",
  },
  {
    id: "KOmREFqdWKE",
    title: "How to connect TikTok account to Postiz | Step-by-Step Newbie-Friendly Guide | 2026",
    url: "https://www.youtube.com/watch?v=KOmREFqdWKE",
    published: "2026-05-20T20:08:05+00:00",
    thumbnail: "https://i.ytimg.com/vi/KOmREFqdWKE/hqdefault.jpg",
    views: "",
  },
];

const FALLBACK_SLIDES = [
  { src: "/img/carousel/01-setup.jpg", alt: "Couch streaming setup in teal light" },
  { src: "/img/carousel/02-orb.jpg", alt: "Bioluminescent particle orb" },
  { src: "/img/carousel/03-cat.jpg", alt: "Sphynx cat sleeping on a dark couch" },
  { src: "/img/carousel/04-desk.jpg", alt: "Night desk with teal monitor glow" },
];

const yearEl = document.querySelector("[data-year]");
if (yearEl) yearEl.textContent = new Date().getFullYear();

initNav();
initCarousel();
initVideos();
initFeed();

function initNav() {
  const nav = document.querySelector(".nav");
  const toggle = document.querySelector(".nav-toggle");
  if (!nav || !toggle) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

async function initCarousel() {
  const root = document.querySelector("[data-carousel]");
  const track = document.querySelector("[data-track]");
  const dots = document.querySelector("[data-dots]");
  if (!root || !track || !dots) return;

  let slides = FALLBACK_SLIDES;
  try {
    const res = await fetch("/data/carousel.json", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.slides) && data.slides.length) slides = data.slides;
    }
  } catch {
    /* use fallback */
  }

  track.innerHTML = slides
    .map(
      (slide, i) => `
      <div class="carousel-slide${i === 0 ? " is-active" : ""}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}">
        <img src="${slide.src}" alt="${escapeHtml(slide.alt || "")}" ${i === 0 ? "fetchpriority=\"high\"" : "loading=\"lazy\""} />
      </div>`
    )
    .join("");

  dots.innerHTML = slides
    .map((_, i) => `<button type="button" aria-label="Go to slide ${i + 1}"${i === 0 ? " class=\"is-active\"" : ""}></button>`)
    .join("");

  const slideEls = [...track.querySelectorAll(".carousel-slide")];
  const dotEls = [...dots.querySelectorAll("button")];
  let index = 0;
  let timer;

  const go = (next) => {
    index = (next + slides.length) % slides.length;
    slideEls.forEach((el, i) => el.classList.toggle("is-active", i === index));
    dotEls.forEach((el, i) => el.classList.toggle("is-active", i === index));
  };

  const play = () => {
    stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = window.setInterval(() => go(index + 1), 6500);
  };
  const stop = () => {
    if (timer) window.clearInterval(timer);
  };

  root.querySelector("[data-prev]")?.addEventListener("click", () => {
    go(index - 1);
    play();
  });
  root.querySelector("[data-next]")?.addEventListener("click", () => {
    go(index + 1);
    play();
  });
  dotEls.forEach((dot, i) =>
    dot.addEventListener("click", () => {
      go(i);
      play();
    })
  );

  let startX = 0;
  root.addEventListener("touchstart", (e) => {
    startX = e.changedTouches[0].screenX;
  }, { passive: true });
  root.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].screenX - startX;
    if (Math.abs(dx) > 40) {
      go(index + (dx < 0 ? 1 : -1));
      play();
    }
  });

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", play);
  play();
}

async function initVideos() {
  const grid = document.querySelector("[data-videos]");
  if (!grid) return;

  let videos = FALLBACK_VIDEOS;
  try {
    const local = await fetch("/api/videos", { cache: "no-store" });
    if (local.ok) {
      const data = await local.json();
      if (Array.isArray(data.videos) && data.videos.length) videos = data.videos.slice(0, 3);
    } else {
      throw new Error("local api miss");
    }
  } catch {
    try {
      const remote = await fetch(RSS2JSON);
      if (remote.ok) {
        const data = await remote.json();
        if (data.status === "ok" && Array.isArray(data.items)) {
          videos = data.items.slice(0, 3).map((item) => ({
            id: (item.link || "").split("v=")[1] || "",
            title: item.title,
            url: item.link,
            published: item.pubDate,
            thumbnail: item.thumbnail,
            views: item.views || "",
          }));
        }
      }
    } catch {
      /* fallback already set */
    }
  }

  grid.innerHTML = videos.slice(0, 3).map(renderVideo).join("");
}

function renderVideo(video) {
  const thumb = video.thumbnail || (video.id ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : "");
  const views = video.views ? `${formatViews(video.views)} views · ` : "";
  return `
    <article class="video-card">
      <a href="${video.url}" target="_blank" rel="noopener">
        <div class="video-thumb">
          <img src="${thumb}" alt="" />
          <span class="play-badge" aria-hidden="true">▶</span>
        </div>
        <div class="video-body">
          <p class="video-date">${formatDate(video.published)}</p>
          <h3>${escapeHtml(video.title)}</h3>
          <p class="video-meta">${views}YouTube</p>
        </div>
      </a>
    </article>`;
}

async function initFeed() {
  const root = document.querySelector("[data-feed]");
  if (!root) return;
  try {
    const res = await fetch("/data/news.json", { cache: "no-store" });
    if (!res.ok) throw new Error("feed missing");
    const data = await res.json();
    const posts = (data.posts || []).slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    if (!posts.length) {
      root.innerHTML = `<p class="feed-status">Nothing in the feed yet.</p>`;
      return;
    }
    root.innerHTML = posts.map(renderPost).join("");
  } catch {
    root.innerHTML = `<p class="feed-error">Could not load the newsfeed. Check <code>/data/news.json</code>.</p>`;
  }
}

function renderPost(post) {
  const link = post.link
    ? `<a class="more" href="${post.link}" ${post.link.startsWith("http") ? "target=\"_blank\" rel=\"noopener\"" : ""}>Open <span aria-hidden="true">↗</span></a>`
    : "";
  return `
    <article class="feed-item">
      <div class="feed-kicker">
        <p class="feed-date">${formatDate(post.date)}</p>
        ${post.tag ? `<span class="tag">${escapeHtml(post.tag)}</span>` : ""}
      </div>
      <div>
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.body)}</p>
        ${link}
      </div>
    </article>`;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();
}

function formatViews(value) {
  const n = Number(String(value).replace(/[^\d]/g, ""));
  if (!n) return value;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
