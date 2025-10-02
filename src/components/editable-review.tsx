
'use client';

import { useState, useRef, useEffect, useTransition } from 'react';
import type { Review } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { StarRating } from './star-rating';
import { ClientDate } from './client-date';
import { Button } from './ui/button';
import { Pencil, Trash2, Star, Save, Loader2 } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useFirestore } from '@/firebase';
import { doc, deleteDoc, updateDoc } from 'firebase/firestore';


type EditableReviewProps = {
  review: Review;
  isOwner: boolean;
  advocateId: string;
};

export default function EditableReview({ review, isOwner, advocateId }: EditableReviewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const firestore = useFirestore();

  const handleDelete = () => {
    if (!firestore) return;

    startTransition(async () => {
      try {
        const reviewRef = doc(firestore, 'advocates', advocateId, 'reviews', review.id);
        await deleteDoc(reviewRef);
        toast({ title: "Success", description: "Review deleted successfully." });
      } catch (error: any) {
        console.error("Error deleting review: ", error);
        toast({ title: "Error", description: error.message || "Could not delete review.", variant: 'destructive' });
      }
    });
  };

  if (isEditing) {
    return (
      <EditReviewForm
        review={review}
        advocateId={advocateId}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="flex gap-4">
      <Avatar>
        <AvatarImage src={review.userAvatarUrl} alt={review.userName} data-ai-hint="user avatar" />
        <AvatarFallback>{review.userName.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className="font-semibold">{review.userName}</p>
          <div className="flex items-center gap-2">
            <StarRating rating={review.rating} />
            <span className="text-xs text-muted-foreground">
              <ClientDate dateString={review.date} />
            </span>
          </div>
        </div>
        <p className="text-muted-foreground mt-1">{review.comment}</p>
        {isOwner && (
          <div className="mt-2 flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
              <Pencil className="h-4 w-4 mr-2" /> Edit
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your review.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} disabled={isPending}>
                    {isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Deleting...</> : 'Delete'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>
    </div>
  );
}


// --- Edit Form Sub-component ---

type EditReviewFormProps = {
    review: Review;
    advocateId: string;
    onCancel: () => void;
}

function EditReviewForm({ review, advocateId, onCancel }: EditReviewFormProps) {
    const [rating, setRating] = useState(review.rating);
    const [comment, setComment] = useState(review.comment);
    const [hoverRating, setHoverRating] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const { toast } = useToast();
    const firestore = useFirestore();

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);

      if (rating === 0) {
        setError("Please provide a rating.");
        return;
      }
      if (comment.trim().length < 10) {
        setError("Comment must be at least 10 characters long.");
        return;
      }
      if (!firestore) {
        setError("An unexpected error occurred. Please try again.");
        return;
      }

      setIsSubmitting(true);
      
      try {
        const reviewRef = doc(firestore, 'advocates', advocateId, 'reviews', review.id);
        await updateDoc(reviewRef, {
            rating: rating,
            comment: comment,
            date: new Date().toISOString(),
        });
        toast({
            title: "Success!",
            description: "Review updated successfully.",
        });
        onCancel(); // Close form on success
      } catch (err: any) {
        console.error("Error updating review:", err);
        setError(err.message || "Could not update review.");
        toast({
            title: "Update Error",
            description: err.message || "Could not update review.",
            variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
    };


    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border bg-secondary/50 p-4">
            <div className="space-y-2">
                <Label>Your Rating</Label>
                <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1"
                    aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                    >
                    <Star
                        className={cn(
                        "h-6 w-6 transition-colors",
                        (hoverRating || rating) >= star
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-muted-foreground/50"
                        )}
                    />
                    </button>
                ))}
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor={`edit-comment-${review.id}`}>Your Review</Label>
                <Textarea
                    id={`edit-comment-${review.id}`}
                    name="comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                    required
                />
            </div>

            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
            
            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {isSubmitting ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </form>
    )
}
