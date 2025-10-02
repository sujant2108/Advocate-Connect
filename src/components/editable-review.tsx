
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
import { deleteReview, updateReview } from '@/lib/actions';
import { useFormState } from 'react-dom';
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
} from "@/components/ui/alert-dialog"


type EditableReviewProps = {
  review: Review;
  isOwner: boolean;
  advocateId: string;
};

export default function EditableReview({ review, isOwner, advocateId }: EditableReviewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
        const result = await deleteReview(advocateId, review.id);
        if(result.message.startsWith('Error')) {
            toast({ title: "Error", description: result.message, variant: 'destructive' });
        } else {
            toast({ title: "Success", description: result.message });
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
                    {isPending ? 'Deleting...' : 'Delete'}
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
    const [hoverRating, setHoverRating] = useState(0);
    const formRef = useRef<HTMLFormElement>(null);
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();

    const initialState = { message: null, errors: {} };
    const [state, dispatch] = useFormState(updateReview.bind(null, advocateId, review.id), initialState);
    
    useEffect(() => {
        if (state?.message?.startsWith("Error")) {
          toast({
            title: "Update Error",
            description: state.message,
            variant: "destructive",
          });
        } else if (state?.message) {
          toast({
            title: "Success!",
            description: state.message,
          });
          onCancel(); // Close the form on success
        }
      }, [state, toast, onCancel]);
      
    const handleSubmit = (formData: FormData) => {
        startTransition(() => {
            dispatch(formData);
        });
    }

    return (
        <form action={handleSubmit} ref={formRef} className="space-y-4 rounded-lg border bg-secondary/50 p-4">
            <input type="hidden" name="rating" value={rating} />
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
                 {state.errors?.rating && <p className="text-sm font-medium text-destructive">{state.errors.rating[0]}</p>}
            </div>
            <div className="space-y-2">
                <Label htmlFor={`edit-comment-${review.id}`}>Your Review</Label>
                <Textarea
                    id={`edit-comment-${review.id}`}
                    name="comment"
                    defaultValue={review.comment}
                    rows={4}
                    required
                />
                 {state.errors?.comment && <p className="text-sm font-medium text-destructive">{state.errors.comment[0]}</p>}
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={isPending}>
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {isPending ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </form>
    )
}
