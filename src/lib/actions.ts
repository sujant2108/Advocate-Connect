
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { getFirestore } from "firebase-admin/firestore";
import { initAdmin } from "@/firebase/server-init";

// Correctly initialize the Firebase Admin SDK
const app = initAdmin();
const db = getFirestore(app);

const reviewSchema = z.object({
  advocateId: z.string(),
  rating: z.coerce.number().min(1, "Rating is required.").max(5),
  comment: z.string().min(10, "Comment must be at least 10 characters long."),
  userId: z.string(),
  userName: z.string(),
  userAvatarUrl: z.string().url().optional(),
});

export async function submitReview(prevState: any, formData: FormData) {
  const validatedFields = reviewSchema.safeParse({
    advocateId: formData.get("advocateId"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
    userId: formData.get("userId"),
    userName: formData.get("userName"),
    userAvatarUrl: formData.get("userAvatarUrl")
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Error: Please check the fields.",
    };
  }

  const { advocateId, ...reviewData } = validatedFields.data;

  try {
    const reviewRef = db.collection("advocates").doc(advocateId).collection("reviews").doc();
    await reviewRef.set({
      ...reviewData,
      id: reviewRef.id,
      date: new Date().toISOString(),
    });
    
    revalidatePath(`/advocates/${advocateId}`);
    return { message: "Review submitted successfully!", errors: {} };
  } catch (error) {
    console.error("Error submitting review:", error);
    return { message: "Error: Could not submit review.", errors: {} };
  }
}

const updateReviewSchema = z.object({
  rating: z.coerce.number().min(1, "Rating is required.").max(5),
  comment: z.string().min(10, "Comment must be at least 10 characters long."),
});

export async function updateReview(advocateId: string, reviewId: string, prevState: any, formData: FormData) {
    // Note: In a real app, you MUST verify the user's identity (e.g., via session)
    // to ensure they are authorized to edit this review.
    // For this implementation, we are trusting the client request.
    const validatedFields = updateReviewSchema.safeParse({
        rating: formData.get("rating"),
        comment: formData.get("comment"),
    });

    if (!validatedFields.success) {
        return {
        errors: validatedFields.error.flatten().fieldErrors,
        message: "Error: Please check the fields.",
        };
    }

    try {
        const reviewRef = db.collection('advocates').doc(advocateId).collection('reviews').doc(reviewId);
        await reviewRef.update({
        ...validatedFields.data,
        date: new Date().toISOString(), // Update timestamp
        });

        revalidatePath(`/advocates/${advocateId}`);
        return { message: "Review updated successfully!", errors: {} };
    } catch (error) {
        console.error("Error updating review:", error);
        return { message: "Error: Could not update review.", errors: {} };
    }
}


export async function deleteReview(advocateId: string, reviewId: string) {
    // Note: In a real app, you MUST verify the user's identity (e.g., via session)
    // to ensure they are authorized to delete this review.
    try {
        await db.collection('advocates').doc(advocateId).collection('reviews').doc(reviewId).delete();
        revalidatePath(`/advocates/${advocateId}`);
        return { message: 'Review deleted successfully.' };
    } catch (error) {
        console.error("Error deleting review:", error);
        return { message: 'Error: Could not delete review.' };
    }
}
