import { ComMariliaPost } from '../types/wordpress';

// Type alias for backward compatibility
type NewsStory = ComMariliaPost;
import { ImageWithFallback } from './figma/ImageWithFallback';
import { ExternalLink, Calendar } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';

interface NewsModalProps {
  story: NewsStory | null;
  isOpen: boolean;
  onClose: () => void;
}

export function NewsModal({ story, isOpen, onClose }: NewsModalProps) {
  if (!story) return null;

  const formatDate = (dateString: string) => {
    const now = new Date();
    const publishDate = new Date(dateString);
    const diffTime = Math.abs(now.getTime() - publishDate.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));

    if (diffDays <= 7) {
      if (diffDays === 0) {
        if (diffHours === 0) {
          return 'postado há poucos minutos';
        } else if (diffHours === 1) {
          return 'postado há 1 hora';
        } else {
          return `postado há ${diffHours} horas`;
        }
      } else if (diffDays === 1) {
        return 'postado há 1 dia';
      } else {
        return `postado há ${diffDays} dias`;
      }
    } else {
      return publishDate.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    }
  };



  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-background p-0 gap-0 [&>button]:text-white [&>button]:bg-black/20 [&>button]:hover:bg-black/40 [&>button]:z-10">
        <div className="relative">
          {/* Header Image */}
          <div className="relative h-64 w-full">
            <ImageWithFallback
              src={story.imageUrl}
              alt={story.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Date */}
            <div className="flex items-center mb-4">
              <div className="flex items-center space-x-2 text-muted-foreground text-sm">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(story.publishDate)}</span>
              </div>
            </div>

            {/* Title */}
            <DialogHeader className="mb-4">
              <DialogTitle className="text-left text-2xl text-foreground leading-tight">
                {story.title}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Leia a notícia completa: {story.title}
              </DialogDescription>
            </DialogHeader>

            {/* Subtitle */}
            <p className="text-lg text-muted-foreground mb-6 text-left">
              {story.subtitle}
            </p>

            {/* Content */}
            <div className="prose max-w-none mb-6">
              {story.content.split('\n\n').map((paragraph, index) => (
                <p key={index} className="text-foreground leading-relaxed text-left mb-4 last:mb-0">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* External Link */}
            <div className="flex justify-center">
              <Button
                variant="outline"
                className="inline-flex items-center space-x-2"
                onClick={() => window.open(story.link, '_blank')}
              >
                <ExternalLink className="h-4 w-4" />
                <span>Ler matéria completa</span>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}