import { ComMariliaPost } from '../types/wordpress';

// Type alias for backward compatibility
type NewsStory = ComMariliaPost;
import { ImageWithFallback } from './figma/ImageWithFallback';

interface StoryCardProps {
  story: NewsStory;
  onClick: () => void;
  className?: string;
}

export function StoryCard({ story, onClick, className = "" }: StoryCardProps) {
  const getCategoryColor = (category: string) => {
    // Use categoryColor from story if available, otherwise fallback to switch
    if (story.categoryColor) {
      return `bg-[${story.categoryColor}]`;
    }
    
    const normalize = (s: string) => s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase();
    switch (normalize(category)) {
      case 'politica':
        return 'bg-[var(--commarilia-blue)]';
      case 'economia':
        return 'bg-[var(--commarilia-orange)]';
      case 'esportes':
        return 'bg-[var(--commarilia-red)]';
      case 'cultura':
        return 'bg-[var(--commarilia-orange)]';
      case 'seguranca':
        return 'bg-[var(--commarilia-red)]';
      case 'segurança':
        return 'bg-[var(--commarilia-red)]';
      default:
        return 'bg-[var(--commarilia-blue)]';
    }
  };

  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`card relative rounded-xl shadow-lg overflow-hidden group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/50 cursor-pointer block ${className}`}
      style={{ aspectRatio: '3/4', maxWidth: '400px', width: '100%' }}
      aria-label={`Leia: ${story.title}`}
    >
      {/* Background Image */}
      <ImageWithFallback
        src={story.imageUrl}
        alt={story.title}
        className="w-full h-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>
      
      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10 text-white z-10">
        {/* Category Badge */}
        <div className="flex items-center gap-2 mb-2">
          <span className={`px-2 py-1 rounded-full text-[11px] md:text-[10px] uppercase tracking-widest text-white font-semibold ${getCategoryColor(story.category)}`}>
            {story.category}
          </span>
        </div>
        
        {/* Title */}
        <h3 
          className="font-extrabold text-left"
          style={{ fontSize: 'var(--fs-title)', lineHeight: 'var(--lh-title)' }}
        >
          {story.title}
        </h3>
        
        {/* Subtitle */}
        <p 
          className="mt-1 text-white/90 line-clamp-2 text-left"
          style={{ fontSize: 'var(--fs-sub)', lineHeight: 'var(--lh-sub)' }}
        >
          {story.subtitle || story.excerpt?.replace(/<[^>]*>/g, '')}
        </p>
      </div>
    </a>
  );
}


