'use server';

/**
 * @fileOverview A server-side flow to update a user's wishlist.
 *
 * - updateWishlist - A function that adds or removes an advocate from a user's wishlist.
 * - UpdateWishlistInput - The input type for the updateWishlist function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirestore, doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';


const UpdateWishlistInputSchema = z.object({
  userId: z.string().describe('The ID of the user.'),
  advocateId: z.string().describe('The ID of the advocate.'),
  action: z.enum(['add', 'remove']).describe('Whether to add or remove the advocate from the wishlist.'),
});
export type UpdateWishlistInput = z.infer<typeof UpdateWishlistInputSchema>;

export async function updateWishlist(
  input: UpdateWishlistInput
): Promise<void> {
  return updateWishlistFlow(input);
}

// Initialize Firebase client SDK
const { firestore } = initializeFirebase();

const updateWishlistFlow = ai.defineFlow(
  {
    name: 'updateWishlistFlow',
    inputSchema: UpdateWishlistInputSchema,
    outputSchema: z.void(),
  },
  async ({ userId, advocateId, action }) => {
    const userDocRef = doc(firestore, 'users', userId);

    if (action === 'add') {
      // The `await` here will now let the original error propagate
      await updateDoc(userDocRef, {
        wishlistAdvocates: arrayUnion(advocateId),
      });
    } else {
      await updateDoc(userDocRef, {
        wishlistAdvocates: arrayRemove(advocateId),
      });
    }
  }
);