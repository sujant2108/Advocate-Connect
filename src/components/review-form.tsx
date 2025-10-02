
"use client";

import { useState, useRef, useEffect, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { submitReview } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/firebase";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type ReviewFormProps = {
  advocateId: string;
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Submitting..." : "Submit Review"}
    </Button>
  );
}

export default function ReviewForm({ advocateId }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  const initialState = { message: null, errors: {} };
  const [state, dispatch] = useActionState(submitReview, initialState);

  useEffect(() => {
    if (state?.message?.startsWith("Error")) {
      toast({
        title: "Submission Error",
        description: state.message,
        variant: "destructive",
      });
    } else if (state?.message) {
      toast({
        title: "Success!",
        description: state.message,
      });
      formRef.current?.reset();
      setRating(0);
    }
  }, [state, toast]);
  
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
  
  // Ensure a valid user name is passed. Fallback to email prefix if displayName is null.
  const getUserName = () => {
    if (user.displayName) return user.displayName;
    if (user.email) return user.email.split('@')[0];
    return 'Anonymous User';
  }

  return (
    <form ref={formRef} action={dispatch} className="space-y-6">
      <input type="hidden" name="advocateId" value={advocateId} />
      <input type="hidden" name="rating" value={rating} />
      <input type="hidden" name="userId" value={user.uid} />
      <input type="hidden" name="userName" value={getUserName()} />
      <input type="hidden" name="userAvatarUrl" value={user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`} />
      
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
        {state.errors?.rating && <p className="text-sm font-medium text-destructive">{state.errors.rating[0]}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="comment">Your Review</Label>
        <Textarea
          id="comment"
          name="comment"
          placeholder="Share your experience with this advocate..."
          rows={4}
          required
        />
        {state.errors?.comment && <p className="text-sm font-medium text-destructive">{state.errors.comment[0]}</p>}
      </div>

      <SubmitButton />
    </form>
  );
}
