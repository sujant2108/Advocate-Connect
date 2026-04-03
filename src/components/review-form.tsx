"use client";

import { useState, useRef } from "react";
import { Star, Loader2, ShieldBan } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useUser, useFirestore } from "@/firebase";
import { collection, addDoc } from "firebase/firestore";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { sendEmailVerification } from "firebase/auth";

type ReviewFormProps = {
  advocateId: string;
};

// --- Validation Helpers ---

/**
 * Checks for URLs in a string.
 */
const containsUrl = (text: string): boolean => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return urlRegex.test(text);
};

/**
 * Checks for phone numbers.
 */
const containsPhoneNumber = (text: string): boolean => {
  const phoneRegex = /(\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9})/g;
  return phoneRegex.test(text);
};

/**
 * Checks for excessive repetition of characters, a sign of spam.
 * e.g., "aaaaaaa" or "abcabcabcabc"
 */
const isRepetitive = (text: string): boolean => {
    if (text.length < 15) return false;
    // Check for single character repetition (e.g., "aaaaaa")
    if (/(\w)\1{5,}/.test(text)) return true;
    // Check for short sequence repetition (e.g., "abcabcabc")
    const sub = text.substring(0, 5);
    if (text.split(sub).length - 1 > 2) return true;
    return false;
}


export default function ReviewForm({ advocateId }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const handleSendVerification = () => {
    if (user && !isSendingVerification) {
        setIsSendingVerification(true);
        const actionCodeSettings = {
            url: `${window.location.origin}/profile`,
            handleCodeInApp: true,
        };
        sendEmailVerification(user, actionCodeSettings)
            .then(() => {
                toast({
                    title: 'Verification Email Sent',
                    description: 'A new verification link has been sent to your email address. Please check your inbox (and spam folder).',
                });
            })
            .catch((error) => {
                console.error("Email verification error:", error);
                let description = 'Could not send verification email. Please try again in a few minutes.';
                if (error.code === 'auth/too-many-requests') {
                    description = 'You have sent too many verification requests. Please wait a moment before trying again.';
                } else if (error.message) {
                    description = error.message;
                }
                toast({
                    variant: 'destructive',
                    title: 'Error Sending Email',
                    description: description,
                });
            })
            .finally(() => {
                setIsSendingVerification(false);
            });
    }
  };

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

  if (!user.emailVerified) {
    return (
       <Alert variant="destructive">
        <ShieldBan className="h-4 w-4" />
        <AlertTitle>Email Verification Required</AlertTitle>
        <AlertDescription>
          You must verify your email address before you can submit a review.
        </AlertDescription>
        <Button
            variant="outline"
            size="sm"
            className="mt-2 text-destructive border-destructive hover:bg-destructive/10"
            onClick={handleSendVerification}
            disabled={isSendingVerification}
            >
            {isSendingVerification ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Resend verification link
        </Button>
      </Alert>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedComment = comment.trim();

    // --- Validation Logic ---
    if (rating === 0) {
      setError("Please provide a rating.");
      return;
    }
    if (trimmedComment.length < 20) {
      setError("Review must be at least 20 characters long.");
      return;
    }
     if (containsUrl(trimmedComment)) {
      setError("Reviews cannot contain website links or URLs.");
      return;
    }
    if (containsPhoneNumber(trimmedComment)) {
      setError("Reviews cannot contain phone numbers.");
      return;
    }
    if (isRepetitive(trimmedComment)) {
      setError("Review appears to be repetitive or spam. Please write a genuine comment.");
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
        comment: trimmedComment,
        date: new Date().toISOString(),
        userId: user.uid,
        userName: user.displayName || user.email?.split('@')[0] || 'Anonymous',
        userAvatarUrl: user.photoURL || `https://picsum.photos/seed/${user.uid}/40/40`,
      };
      
      await addDoc(reviewsColRef, newReview);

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

    