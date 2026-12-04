/**
 * Converts standard YouTube URLs (watch, youtu.be, shorts, live, embed)
 * into an iframe-safe https://www.youtube.com/embed/... URL.
 */
export function normalizeYouTubeEmbedUrl(url) {
  if (!url || typeof url !== "string") return url;
  const trimmed = url.trim();

  // Already an embed URL (including /embed/live_stream?channel=...)
  if (/^https?:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\/embed\//i.test(trimmed)) {
    return trimmed;
  }

  let videoId = null;

  // youtube.com/watch?v=VIDEO_ID (or m.youtube.com)
  const watchMatch = trimmed.match(/[?&]v=([^&#]+)/);
  if (watchMatch && watchMatch[1]) {
    videoId = watchMatch[1];
  }

  // youtu.be/VIDEO_ID
  if (!videoId) {
    const shortMatch = trimmed.match(/youtu\.be\/([^/?&#]+)/);
    if (shortMatch && shortMatch[1]) {
      videoId = shortMatch[1];
    }
  }

  // youtube.com/shorts/VIDEO_ID or youtube.com/live/VIDEO_ID
  if (!videoId) {
    const pathMatch = trimmed.match(/youtube\.com\/(?:shorts|live)\/([^/?&#]+)/);
    if (pathMatch && pathMatch[1]) {
      videoId = pathMatch[1];
    }
  }

  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}`;
  }

  return trimmed;
}
