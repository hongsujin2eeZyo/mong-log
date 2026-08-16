const YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search";

export interface VideoResult {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  url: string;
}

interface YouTubeSearchResponse {
  items: {
    id: { videoId: string };
    snippet: {
      title: string;
      thumbnails: { medium: { url: string } };
    };
  }[];
}

/** 마음을 다독여주는 힐링/치유 유튜브 영상을 검색한다. */
export async function searchCalmingVideos(
  query: string,
  maxResults = 5,
): Promise<VideoResult[]> {
  const params = new URLSearchParams({
    part: "snippet",
    q: query,
    type: "video",
    maxResults: String(maxResults),
    videoEmbeddable: "true",
    relevanceLanguage: "ko",
    safeSearch: "strict",
    key: process.env.YOUTUBE_API_KEY!,
  });

  const res = await fetch(`${YOUTUBE_SEARCH_URL}?${params.toString()}`);

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`YouTube 검색 실패 (${res.status}): ${body}`);
  }

  const data = (await res.json()) as YouTubeSearchResponse;

  return data.items.map((item) => ({
    videoId: item.id.videoId,
    title: item.snippet.title,
    thumbnailUrl: item.snippet.thumbnails.medium.url,
    url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
  }));
}
