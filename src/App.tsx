import { useState, useEffect, useCallback } from 'react';
import { StoryList } from './components/StoryList';
import { StoryDetail } from './components/StoryDetail';
import { Header } from './components/Header';
import type { StoryType } from './api';

type View = 'list' | 'detail';

export function App() {
  const [view, setView] = useState<View>('list');
  const [storyType, setStoryType] = useState<StoryType>('top');
  const [selectedStoryId, setSelectedStoryId] = useState<number | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash.startsWith('item/')) {
        const id = parseInt(hash.split('/')[1], 10);
        if (!isNaN(id)) {
          setSelectedStoryId(id);
          setView('detail');
        }
      } else if (hash) {
        const [type, pageStr] = hash.split('/');
        if (type && ['top', 'new', 'best', 'ask', 'show', 'job'].includes(type)) {
          setStoryType(type as StoryType);
          setPage(pageStr ? parseInt(pageStr, 10) : 1);
          setView('list');
        }
      } else {
        setView('list');
        setStoryType('top');
        setPage(1);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavClick = useCallback((type: StoryType) => {
    window.location.hash = type;
  }, []);

  const handleStoryClick = useCallback((id: number) => {
    window.location.hash = `item/${id}`;
  }, []);

  const handleBack = useCallback(() => {
    window.location.hash = storyType;
  }, [storyType]);

  const handlePageChange = useCallback(
    (newPage: number) => {
      window.location.hash = `${storyType}/${newPage}`;
    },
    [storyType]
  );

  return (
    <div>
      <Header currentType={storyType} onNavClick={handleNavClick} />
      <div className="content">
        {view === 'list' ? (
          <StoryList
            type={storyType}
            page={page}
            onStoryClick={handleStoryClick}
            onPageChange={handlePageChange}
          />
        ) : selectedStoryId ? (
          <StoryDetail storyId={selectedStoryId} onBack={handleBack} />
        ) : null}
      </div>
    </div>
  );
}
