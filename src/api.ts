const BASE_URL = 'https://hacker-news.firebaseio.com/v0';

export interface Story {
  id: number;
  title: string;
  url?: string;
  score: number;
  by: string;
  time: number;
  descendants?: number;
  kids?: number[];
  type: string;
  text?: string;
}

export interface Comment {
  id: number;
  by?: string;
  time: number;
  text?: string;
  kids?: number[];
  parent: number;
  type: string;
  deleted?: boolean;
  dead?: boolean;
}

export type StoryType = 'top' | 'new' | 'best' | 'ask' | 'show' | 'job';

const STORY_ENDPOINTS: Record<StoryType, string> = {
  top: 'topstories',
  new: 'newstories',
  best: 'beststories',
  ask: 'askstories',
  show: 'showstories',
  job: 'jobstories',
};

export async function fetchStoryIds(type: StoryType): Promise<number[]> {
  const endpoint = STORY_ENDPOINTS[type];
  const response = await fetch(`${BASE_URL}/${endpoint}.json`);
  return response.json();
}

export async function fetchItem<T>(id: number): Promise<T> {
  const response = await fetch(`${BASE_URL}/item/${id}.json`);
  return response.json();
}

export async function fetchStories(
  type: StoryType,
  page: number,
  perPage: number = 30
): Promise<{ stories: Story[]; hasMore: boolean }> {
  const ids = await fetchStoryIds(type);
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const pageIds = ids.slice(start, end);

  const stories = await Promise.all(
    pageIds.map((id) => fetchItem<Story>(id))
  );

  return {
    stories: stories.filter(Boolean),
    hasMore: end < ids.length,
  };
}

export async function fetchStory(id: number): Promise<Story> {
  return fetchItem<Story>(id);
}

export async function fetchComment(id: number): Promise<Comment> {
  return fetchItem<Comment>(id);
}

export function timeAgo(timestamp: number): string {
  const seconds = Math.floor(Date.now() / 1000 - timestamp);

  if (seconds < 60) return `${seconds} seconds ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days !== 1 ? 's' : ''} ago`;
}

export function getDomain(url?: string): string | null {
  if (!url) return null;
  try {
    const domain = new URL(url).hostname;
    return domain.replace(/^www\./, '');
  } catch {
    return null;
  }
}
