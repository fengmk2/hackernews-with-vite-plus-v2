import { useState, useEffect } from 'react';
import { fetchStory, fetchComment, timeAgo, getDomain, type Story, type Comment } from '../api';

interface StoryDetailProps {
  storyId: number;
  onBack: () => void;
}

export function StoryDetail({ storyId, onBack }: StoryDetailProps) {
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchStory(storyId);
        if (!cancelled) {
          setStory(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load story');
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
  }, [storyId]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error || !story) {
    return <div className="error">{error || 'Story not found'}</div>;
  }

  const domain = getDomain(story.url);

  return (
    <div>
      <a href="#" className="back-link" onClick={(e) => { e.preventDefault(); onBack(); }}>
        &larr; Back
      </a>

      <div className="story-detail">
        <div className="story-title">
          {story.url ? (
            <a href={story.url} target="_blank" rel="noopener noreferrer">
              {story.title}
            </a>
          ) : (
            story.title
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
          {timeAgo(story.time)} | {story.descendants ?? 0} comments
        </div>
        {story.text && (
          <div
            className="comment-text"
            style={{ marginTop: '12px' }}
            dangerouslySetInnerHTML={{ __html: story.text }}
          />
        )}
      </div>

      {story.kids && story.kids.length > 0 && (
        <CommentList commentIds={story.kids} />
      )}
    </div>
  );
}

interface CommentListProps {
  commentIds: number[];
}

function CommentList({ commentIds }: CommentListProps) {
  return (
    <ul className="comment-list">
      {commentIds.map((id) => (
        <CommentItem key={id} commentId={id} />
      ))}
    </ul>
  );
}

interface CommentItemProps {
  commentId: number;
}

function CommentItem({ commentId }: CommentItemProps) {
  const [comment, setComment] = useState<Comment | null>(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchComment(commentId);
        if (!cancelled) {
          setComment(data);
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
  }, [commentId]);

  if (loading) {
    return <li className="comment-item">Loading...</li>;
  }

  if (!comment || comment.deleted || comment.dead) {
    return null;
  }

  return (
    <li className="comment-item">
      <div className="comment-meta">
        <a
          href={`https://news.ycombinator.com/user?id=${comment.by}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {comment.by}
        </a>{' '}
        {timeAgo(comment.time)}{' '}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setCollapsed(!collapsed);
          }}
        >
          [{collapsed ? '+' : '-'}]
        </a>
      </div>

      {!collapsed && (
        <>
          {comment.text && (
            <div
              className="comment-text"
              dangerouslySetInnerHTML={{ __html: comment.text }}
            />
          )}

          {comment.kids && comment.kids.length > 0 && (
            <div className="comment-replies">
              <CommentList commentIds={comment.kids} />
            </div>
          )}
        </>
      )}
    </li>
  );
}
