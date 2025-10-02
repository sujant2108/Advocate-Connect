"use server";

import { z } from "zod";

const reviewSchema = z.object({
  advocateId: z.string(),
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().min(10, "Comment must be at least 10 characters long."),
});

export async function submitReview(prevState: any, formData: FormData) {
  const validatedFields = reviewSchema.safeParse({
    advocateId: formData.get("advocateId"),
    rating: formData.get("rating"),
    comment: formData.get("comment"),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: "Error: Please check the fields.",
    };
  }

  // Simulate database submission
  console.log("New Review Submitted:");
  console.log(validatedFields.data);
  
  // In a real app, you would save this to your database.
  // Then, you might revalidate the path to update the UI.
  // revalidatePath(`/advocates/${validatedFields.data.advocateId}`);

  return { message: "Review submitted successfully!", errors: {} };
}
