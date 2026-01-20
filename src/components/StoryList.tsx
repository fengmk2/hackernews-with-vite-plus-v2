import { useState, useEffect } from 'react';
import { fetchStories, timeAgo, getDomain, type Story, type StoryType } from '../api';

interface StoryListProps {
  type: StoryType;
  page: number;
  onStoryClick: (id: number) => void;
  onPageChange: (page: number) => void;
}

export function StoryList({ type, page, onStoryClick, onPageChange }: StoryListProps) {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const result = await fetchStories(type, page);
        if (!cancelled) {
          setStories(result.stories);
          setHasMore(result.hasMore);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load stories');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [type, page]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  const startRank = (page - 1) * 30 + 1;

  return (
    <>
      <ol className="story-list">
        {stories.map((story, index) => (
          <StoryItem
            key={story.id}
            story={story}
            rank={startRank + index}
            onStoryClick={onStoryClick}
          />
        ))}
      </ol>
      <div className="pagination">
        {hasMore && (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onPageChange(page + 1);
            }}
          >
            More
          </a>
        )}
      </div>
    </>
  );
}

interface StoryItemProps {
  story: Story;
  rank: number;
  onStoryClick: (id: number) => void;
}

function StoryItem({ story, rank, onStoryClick }: StoryItemProps) {
  const domain = getDomain(story.url);

  return (
    <li className="story-item">
      <span className="story-rank">{rank}.</span>
      <div className="story-content">
        <div className="story-title">
          {story.url ? (
            <a href={story.url} target="_blank" rel="noopener noreferrer">
              {story.title}
            </a>
          ) : (
            <a
              href={`#item/${story.id}`}
              onClick={(e) => {
                e.preventDefault();
                onStoryClick(story.id);
              }}
            >
              {story.title}
            </a>
          )}
          {domain && <span className="story-domain"> ({domain})</span>}
        </div>
        <div className="story-meta">
          {story.score} points by{' '}
          <a
            href={`https://news.ycombinator.com/user?id=${story.by}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {story.by}
          </a>{' '}
          {timeAgo(story.time)} |{' '}
          <a
            href={`#item/${story.id}`}
            onClick={(e) => {
              e.preventDefault();
              onStoryClick(story.id);
            }}
          >
            {story.descendants ?? 0} comments
          </a>
        </div>
      </div>
    </li>
  );
}
