const CHANNEL_ID = "UCke1ji1ju117fG2wsYKS70Q";
const RSS = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;

export async function onRequestGet() {
  try {
    const res = await fetch(RSS, {
      headers: { "user-agent": "nmlss.io/1.0" },
    });
    if (!res.ok) {
      return json({ error: "youtube_unavailable" }, 502);
    }
    const xml = await res.text();
    const videos = parseFeed(xml).slice(0, 3);
    return json({ videos }, 200, { "cache-control": "public, max-age=300" });
  } catch (error) {
    return json({ error: "fetch_failed", message: String(error) }, 500);
  }
}

function parseFeed(xml) {
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
  return entries.map(([, block]) => {
    const id = pick(block, /<yt:videoId>([^<]+)<\/yt:videoId>/);
    const title = decode(pick(block, /<title>([^<]+)<\/title>/));
    const url = pick(block, /<link rel="alternate" href="([^"]+)"/) || (id ? `https://www.youtube.com/watch?v=${id}` : "");
    const published = pick(block, /<published>([^<]+)<\/published>/);
    const thumbnail = pick(block, /<media:thumbnail url="([^"]+)"/) || (id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : "");
    const views = pick(block, /<media:statistics views="([^"]+)"/);
    return { id, title, url, published, thumbnail, views };
  }).filter((video) => video.id);
}

function pick(text, re) {
  return text.match(re)?.[1] || "";
}

function decode(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      ...extra,
    },
  });
}
