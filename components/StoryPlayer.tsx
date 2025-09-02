import { useState, useEffect, useRef } from 'react';
import { ComMariliaPost } from '../types/wordpress';

// Type alias for backward compatibility
type NewsStory = ComMariliaPost;
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Button } from './ui/button';

interface StoryPlayerProps {
  stories: NewsStory[];
  currentStoryIndex: number;
  onClose: () => void;
  onOpenNewsModal: (story: NewsStory) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function StoryPlayer({ 
  stories, 
  currentStoryIndex, 
  onClose, 
  onOpenNewsModal, 
  onNext, 
  onPrevious 
}: StoryPlayerProps) {
  const [currentScreenIndex, setCurrentScreenIndex] = useState(0);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentStory = stories[currentStoryIndex];

  // Reset screen index when story changes
  useEffect(() => {
    setCurrentScreenIndex(0);
  }, [currentStoryIndex]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (currentStoryIndex > 0) {
            onPrevious();
          }
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (currentStoryIndex < stories.length - 1) {
            onNext();
          } else {
            onClose();
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (currentScreenIndex > 0) {
            setCurrentScreenIndex(prev => prev - 1);
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (currentScreenIndex < currentStory.screens.length - 1) {
            setCurrentScreenIndex(prev => prev + 1);
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, currentStoryIndex, currentScreenIndex, stories.length, currentStory.screens.length, onNext, onPrevious]);

  // Handle wheel events for vertical navigation
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      
      if (e.deltaY > 0) {
        // Scroll down - next story
        if (currentStoryIndex < stories.length - 1) {
          onNext();
        } else {
          onClose();
        }
      } else {
        // Scroll up - previous story
        if (currentStoryIndex > 0) {
          onPrevious();
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('wheel', handleWheel, { passive: false });
      return () => container.removeEventListener('wheel', handleWheel);
    }
  }, [currentStoryIndex, stories.length, onNext, onPrevious, onClose]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
    setStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!startX || !startY) return;
    
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const deltaX = endX - startX;
    const deltaY = endY - startY;

    const minSwipeDistance = 50;

    // Vertical swipes (priority for closing and story navigation)
    if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > minSwipeDistance) {
      if (deltaY > 0) {
        // Swipe down - close
        onClose();
      } else {
        // Swipe up - next story or close
        if (currentStoryIndex < stories.length - 1) {
          onNext();
        } else {
          onClose();
        }
      }
      return;
    }

    // Horizontal swipes (for screen navigation within story)
    if (Math.abs(deltaX) > minSwipeDistance) {
      if (deltaX > 0) {
        // Swipe right - previous screen
        if (currentScreenIndex > 0) {
          setCurrentScreenIndex(prev => prev - 1);
        }
      } else {
        // Swipe left - next screen
        if (currentScreenIndex < currentStory.screens.length - 1) {
          setCurrentScreenIndex(prev => prev + 1);
        }
      }
    }

    setStartX(0);
    setStartY(0);
  };

  const handleTap = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const width = rect.width;

    if (x < width / 3) {
      // Left tap - previous screen
      if (currentScreenIndex > 0) {
        setCurrentScreenIndex(prev => prev - 1);
      }
    } else if (x > (2 * width) / 3) {
      // Right tap - next screen
      if (currentScreenIndex < currentStory.screens.length - 1) {
        setCurrentScreenIndex(prev => prev + 1);
      }
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'política':
        return 'bg-[var(--commarilia-blue)]';
      case 'economia':
        return 'bg-[var(--commarilia-orange)]';
      case 'esportes':
        return 'bg-[var(--commarilia-red)]';
      case 'cultura':
        return 'bg-[var(--commarilia-orange)]';
      case 'segurança':
        return 'bg-[var(--commarilia-red)]';
      default:
        return 'bg-[var(--commarilia-blue)]';
    }
  };

  if (!currentStory) return null;

  const currentScreen = currentStory.screens[currentScreenIndex];

  return (
    <div className="fixed inset-0 bg-gray-900 z-50" style={{ fontFamily: 'Inter, sans-serif' }}>
      <div className="flex items-center justify-center w-full h-full">
        <div 
          ref={containerRef}
          className="swiper-main-wrapper w-full h-full max-w-[450px] relative overflow-hidden rounded-none md:rounded-[2rem] md:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] md:aspect-[9/16] md:h-auto"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={handleTap}
        >
          {/* Story Content */}
          <div className="news-card h-full w-full">
            <ImageWithFallback
              src={currentScreen.imageUrl || currentStory.imageUrl}
              alt={currentScreen.content}
              className="absolute inset-0 w-full h-full object-cover z-0"
            />
            
            <div className="news-content">
              <div className="w-full max-w-3xl">
                {currentScreenIndex === 0 && (
                  <>
                    <span className={`${getCategoryColor(currentStory.category)} text-white text-xs font-bold px-3 py-1 rounded-full mb-3 inline-block uppercase tracking-widest`}>
                      {currentStory.category}
                    </span>
                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-black mb-2 text-left">
                      {currentStory.title}
                    </h1>
                    <p className="text-base opacity-90 mb-6 text-left">
                      {currentStory.subtitle}
                    </p>
                    <Button
                      variant="ghost"
                      className="text-white border border-white/30 hover:bg-white hover:text-black"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenNewsModal(currentStory);
                      }}
                    >
                      Leia Mais
                    </Button>
                  </>
                )}
                
                {currentScreenIndex > 0 && (
                  <>
                    <h2 className="text-2xl md:text-3xl font-bold mb-4 text-left">
                      {currentScreen.type === 'quote' ? 'Citação' : currentScreen.content}
                    </h2>
                    {currentScreen.type === 'quote' && currentScreen.quote && (
                      <>
                        <div className="text-4xl mb-4">"</div>
                        <p className="text-xl mb-4 italic text-left">{currentScreen.quote}</p>
                        <p className="text-sm opacity-75 text-left">— {currentScreen.author}</p>
                      </>
                    )}
                    {currentScreen.type !== 'quote' && (
                      <p className="text-xl text-left">{currentScreen.content}</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Story Progress Indicators (Vertical - Right Side) - Limited to 5 bullets */}
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex flex-col space-y-2">
            {(() => {
              const maxBullets = 5;
              const totalStories = stories.length;
              
              if (totalStories <= maxBullets) {
                // Show all bullets if 5 or fewer stories
                return stories.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentStoryIndex
                        ? 'bg-white h-6'
                        : index < currentStoryIndex
                        ? 'bg-white/70'
                        : 'bg-white/30'
                    }`}
                    style={{
                      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))'
                    }}
                  />
                ));
              } else {
                // Show only 5 bullets with smart positioning
                const startIndex = Math.max(0, Math.min(currentStoryIndex - 2, totalStories - maxBullets));
                
                return Array.from({ length: maxBullets }, (_, i) => {
                  const storyIndex = startIndex + i;
                  return (
                    <div
                      key={storyIndex}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        storyIndex === currentStoryIndex
                          ? 'bg-white h-6'
                          : storyIndex < currentStoryIndex
                          ? 'bg-white/70'
                          : 'bg-white/30'
                      }`}
                      style={{
                        filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))'
                      }}
                    />
                  );
                });
              }
            })()}
          </div>

          {/* Screen Progress Indicators (Horizontal - Top) */}
          <div className="absolute top-4 left-0 right-0 px-4 flex space-x-1 z-40">
            {currentStory.screens.map((_, index) => (
              <div
                key={index}
                className={`h-1 rounded-full transition-all duration-300 flex-1 ${
                  index === currentScreenIndex
                    ? 'bg-white'
                    : index < currentScreenIndex
                    ? 'bg-white/80'
                    : 'bg-white/30'
                }`}
                style={{
                  filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))'
                }}
              />
            ))}
          </div>
          
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-8 right-4 z-50 text-white hover:bg-white/20"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
}