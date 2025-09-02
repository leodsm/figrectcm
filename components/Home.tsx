import { useState, useEffect, useRef, useCallback } from 'react';
import { contentService } from '../services/content-service';
import { ComMariliaPost } from '../types/wordpress';
import { StoryCard } from './StoryCard';
import { StoryPlayer } from './StoryPlayer';
import { NewsModal } from './NewsModal';
import { HamburgerMenu } from './HamburgerMenu';
// Placeholder logo served from public/
const comMariliaLogo = '/logo.svg';

// Type alias for backward compatibility
type NewsStory = ComMariliaPost;

export function Home() {
  const [stories, setStories] = useState<NewsStory[]>([]);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);
  const [showStoryPlayer, setShowStoryPlayer] = useState(false);
  const [showNewsModal, setShowNewsModal] = useState(false);
  const [selectedNewsStory, setSelectedNewsStory] = useState<NewsStory | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Load initial stories
  useEffect(() => {
    loadInitialStories();
  }, []);

  const loadInitialStories = async () => {
    setIsLoading(true);
    try {
      const posts = await contentService.getPosts({ 
        page: 1, 
        per_page: 20 
      });
      setStories(posts);
      setPage(2);
      setHasMore(posts.length === 20);
    } catch (error) {
      console.error('Error loading stories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load more stories for infinite scroll
  const loadMoreStories = useCallback(async () => {
    if (isLoading || !hasMore) return;
    
    setIsLoading(true);
    
    try {
      const newPosts = await contentService.getPosts({ 
        page, 
        per_page: 20 
      });
      
      if (newPosts.length === 0) {
        setHasMore(false);
      } else {
        setStories(prev => [...prev, ...newPosts]);
        setPage(prev => prev + 1);
        setHasMore(newPosts.length === 20);
      }
    } catch (error) {
      console.error('Error loading more stories:', error);
      // On error, stop trying to load more
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, hasMore, page]);

  // Handle scroll for infinite loading
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 1000;
      
      if (isNearBottom && !isLoading && hasMore) {
        loadMoreStories();
      }
    };

    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [loadMoreStories, isLoading, hasMore]);

  const handleStoryClick = (index: number) => {
    setSelectedStoryIndex(index);
    setShowStoryPlayer(true);
  };

  const handleCloseStoryPlayer = () => {
    setShowStoryPlayer(false);
    setSelectedStoryIndex(null);
  };

  const handleOpenNewsModal = (story: NewsStory) => {
    setSelectedNewsStory(story);
    setShowNewsModal(true);
  };

  const handleCloseNewsModal = () => {
    setShowNewsModal(false);
    setSelectedNewsStory(null);
  };

  const handleNextStory = () => {
    if (selectedStoryIndex !== null && selectedStoryIndex < stories.length - 1) {
      setSelectedStoryIndex(prev => (prev !== null ? prev + 1 : 0));
    }
  };

  const handlePreviousStory = () => {
    if (selectedStoryIndex !== null && selectedStoryIndex > 0) {
      setSelectedStoryIndex(prev => (prev !== null ? prev - 1 : 0));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
        <div className="w-full max-w-[990px] mx-auto">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center">
              <HamburgerMenu />
            </div>
            <div className="flex-1 flex justify-center">
              <img 
                src={comMariliaLogo} 
                alt="ComMarília" 
                className="h-8"
              />
            </div>
            <div className="w-12"></div> {/* Spacer para equilibrar o layout */}
          </div>
        </div>
      </header>

      {/* Stories Grid */}
      <main 
        ref={scrollContainerRef}
        className="pb-4 overflow-y-auto"
        style={{ height: 'calc(100vh - 73px)' }}
      >
        <div className="w-full max-w-[990px] mx-auto p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
            {stories.map((story, index) => (
              <div key={`${story.id}-${index}`}>
                <StoryCard
                  story={story}
                  onClick={() => handleStoryClick(index)}
                  className="w-full h-auto"
                />
              </div>
            ))}
          </div>
          
          {/* Loading indicator */}
          {isLoading && (
            <div className="flex justify-center py-8">
              <div className="flex items-center space-x-2 text-muted-foreground">
                <div className="w-4 h-4 border-2 border-[var(--commarilia-blue)] border-t-transparent rounded-full animate-spin"></div>
                <span>Carregando mais notícias...</span>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Story Player */}
      {showStoryPlayer && selectedStoryIndex !== null && (
        <StoryPlayer
          stories={stories}
          currentStoryIndex={selectedStoryIndex}
          onClose={handleCloseStoryPlayer}
          onOpenNewsModal={handleOpenNewsModal}
          onNext={handleNextStory}
          onPrevious={handlePreviousStory}
        />
      )}

      {/* News Modal */}
      <NewsModal
        story={selectedNewsStory}
        isOpen={showNewsModal}
        onClose={handleCloseNewsModal}
      />
    </div>
  );
}
