const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

/** Return a YouTube video ID from a supported YouTube URL or a bare video ID. */
export const extractYouTubeId = (input: string): string | null => {
  const value = input.trim();
  if (VIDEO_ID_PATTERN.test(value)) return value;

  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

  const host = parsed.hostname.toLowerCase();
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0];
    return id && VIDEO_ID_PATTERN.test(id) ? id : null;
  }

  const supportedHosts = new Set([
    'youtube.com',
    'www.youtube.com',
    'm.youtube.com',
    'music.youtube.com',
    'youtube-nocookie.com',
    'www.youtube-nocookie.com',
  ]);
  if (!supportedHosts.has(host)) return null;

  const segments = parsed.pathname.split('/').filter(Boolean);
  const id = parsed.pathname === '/watch'
    ? parsed.searchParams.get('v')
    : ['embed', 'shorts', 'live'].includes(segments[0] ?? '')
      ? segments[1]
      : null;

  return id && VIDEO_ID_PATTERN.test(id) ? id : null;
};