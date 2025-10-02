import { Star, StarHalf, StarOff } from 'lucide-react';
import { cn } from '@/lib/utils';

type StarRatingProps = {
  rating: number;
  totalStars?: number;
  className?: string;
  starClassName?: string;
};

export function StarRating({ rating, totalStars = 5, className, starClassName }: StarRatingProps) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 >= 0.5 ? 1 : 0;
  const emptyStars = totalStars - fullStars - halfStar;

  if (rating === 0) {
      return (
        <div className={cn("flex items-center gap-0.5", className)}>
             <span className="text-xs text-muted-foreground">No ratings yet</span>
        </div>
      )
  }

  return (
    <div className={cn("flex items-center gap-0.5", className)} aria-label={`Rating: ${rating} out of ${totalStars} stars`}>
      {Array.from({ length: fullStars }, (_, i) => (
        <Star key={`full-${i}`} className={cn("h-4 w-4 text-yellow-400 fill-yellow-400", starClassName)} />
      ))}
      {halfStar === 1 && <StarHalf className={cn("h-4 w-4 text-yellow-400 fill-yellow-400", starClassName)} />}
      {Array.from({ length: emptyStars }, (_, i) => (
        <Star key={`empty-${i}`} className={cn("h-4 w-4 text-yellow-400", starClassName)} />
      ))}
    </div>
  );
}
