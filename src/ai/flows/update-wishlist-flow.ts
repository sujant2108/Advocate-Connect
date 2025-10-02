'use server';

/**
 * @fileOverview A server-side flow to update a user's wishlist.
 *
 * - updateWishlist - A function that adds or removes an advocate from a user's wishlist.
 * - UpdateWishlistInput - The input type for the updateWishlist function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import admin from 'firebase-admin';

const UpdateWishlistInputSchema = z.object({
  userId: z.string().describe('The ID of the user.'),
  advocateId: z.string().describe('The ID of the advocate.'),
  action: z.enum(['add', 'remove']).describe('Whether to add or remove the advocate from the wishlist.'),
});
export type UpdateWishlistInput = z.infer<typeof UpdateWishlistInputSchema>;


// Initialize Firebase Admin SDK if it hasn't been already.
if (!admin.apps.length) {
  admin.initializeApp();
}

const db = getFirestore();

export async function updateWishlist(
  input: UpdateWishlistInput
): Promise<void> {
  return updateWishlistFlow(input);
}

const updateWishlistFlow = ai.defineFlow(
  {
    name: 'updateWishlistFlow',
    inputSchema: UpdateWishlistInputSchema,
    outputSchema: z.void(),
  },
  async ({ userId, advocateId, action }) => {
    const userDocRef = db.collection('users').doc(userId);

    if (action === 'add') {
      await userDocRef.update({
        wishlistAdvocates: FieldValue.arrayUnion(advocateId),
      });
    } else {
      await userDocRef.update({
        wishlistAdvocates: FieldValue.arrayRemove(advocateId),
      });
    }
  }
);
