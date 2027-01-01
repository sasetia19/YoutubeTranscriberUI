export interface TranscriptSegment {
  start: number;
  duration: number;
  text: string;
}

const YOUTUBE_HOSTNAMES = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "www.youtu.be",
]);
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function extractYouTubeVideoId(value: string): string | null {
  const input = value.trim();
  if (!input) return null;

  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `https://${input}`,
    );
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.port ||
      !YOUTUBE_HOSTNAMES.has(url.hostname.toLowerCase())
    ) {
      return null;
    }

    const path = url.pathname.split("/").filter(Boolean);
    let videoId: string | null = null;

    if (url.hostname === "youtu.be" || url.hostname === "www.youtu.be") {
      if (path.length === 1) videoId = path[0];
    } else if (path.length === 1 && path[0] === "watch") {
      videoId = url.searchParams.get("v");
    } else if (
      path.length === 2 &&
      ["shorts", "live", "embed"].includes(path[0])
    ) {
      videoId = path[1];
    }

    return videoId && VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
}

export function formatTranscriptTimestamp(seconds: number): string {
  const totalSeconds = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;

  return [hours, minutes, remainingSeconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function formatTimestampedText(segments: readonly TranscriptSegment[]): string {
  return segments
    .map((segment) => `[${formatTranscriptTimestamp(segment.start)}] ${segment.text}`)
    .join("\n");
}

export function formatTimestampedMarkdown(
  segments: readonly TranscriptSegment[],
): string {
  return segments
    .map(
      (segment) =>
        `**[${formatTranscriptTimestamp(segment.start)}]** ${segment.text}`,
    )
    .join("\n\n");
}
