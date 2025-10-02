
"use client";

import { useState, useRef } from "react";
import { Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type ReviewFormProps = {
  advocateId: string;
};

export default function ReviewForm({ advocateId }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  if (isUserLoading) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  if (!user) {
    return (
      <Alert>
        <AlertTitle>Authentication Required</AlertTitle>
        <AlertDescription>
          You must be logged in to leave a review.
        </AlertDescription>
      </Alert>
    );
  }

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
    if (!firestore || !user) {
      setError("An unexpected error occurred. Please try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const reviewsColRef = collection(firestore, "advocates", advocateId, "reviews");
      
      const newReview = {
        rating: rating,
        comment: comment,
        date: new Date().toISOString(),
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0] || 'Anonymous',
        userAvatarUrl: user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`,
      };
      
      const docRef = await addDoc(reviewsColRef, newReview);
      
      // Since `addDoc` does not include the ID, we can update it if needed,
      // but most of the time we can rely on the ID from the `useCollection` hook.
      // For now, we will assume the hook will catch the new document.

      toast({
        title: "Success!",
        description: "Your review has been submitted.",
      });

      // Reset form state
      formRef.current?.reset();
      setRating(0);
      setComment("");

    } catch (err: any) {
      console.error("Error submitting review:", err);
      setError(err.message || "An error occurred while submitting your review.");
      toast({
        title: "Submission Error",
        description: err.message || "Could not submit review.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label>Rating</Label>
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
        <Label htmlFor="comment">Your Review</Label>
        <Textarea
          id="comment"
          name="comment"
          placeholder="Share your experience with this advocate..."
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />
      </div>
      
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit Review"
        )}
      </Button>
    </form>
  );
}
