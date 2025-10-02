
'use client';

import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getAdvocateById, getReviewsByAdvocateId } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/star-rating';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Mail, Phone, Globe, CheckCircle, Briefcase, MapPin, Calendar, MessageSquare } from 'lucide-react';
import ReviewForm from '@/components/review-form';
import { ClientDate } from '@/components/client-date';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import type { Review } from '@/lib/types';
import EditableReview from '@/components/editable-review';
import { useMemo } from 'react';

export default function AdvocateProfilePage({ params }: { params: { id: string } }) {
  const { user } = useUser();
  const firestore = useFirestore();

  // Note: getAdvocateById still returns static data.
  // In a full Firestore implementation, this would also be a real-time hook.
  const advocate = getAdvocateById(params.id);

  const reviewsRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'advocates', params.id, 'reviews');
  }, [firestore, params.id]);

  const { data: firestoreReviews, isLoading: reviewsLoading } = useCollection<Review>(reviewsRef);

  const allReviews = useMemo(() => {
    const staticReviews = getReviewsByAdvocateId(params.id);
    if (!firestoreReviews) return staticReviews;

    // Combine and deduplicate, giving precedence to firestore reviews
    const reviewMap = new Map<string, Review>();
    staticReviews.forEach(r => reviewMap.set(r.id, r));
    firestoreReviews.forEach(r => reviewMap.set(r.id, r));

    return Array.from(reviewMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [firestoreReviews, params.id]);


  if (!advocate) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6 text-center">
              <Image
                src={advocate.avatarUrl}
                alt={`Portrait of ${advocate.name}`}
                width={150}
                height={150}
                className="rounded-full mx-auto border-4 border-primary/20 shadow-lg"
                data-ai-hint="advocate portrait"
              />
              <h1 className="font-headline text-3xl font-bold mt-4">{advocate.name}</h1>
              {advocate.isVerified && (
                <Badge variant="secondary" className="mt-2 inline-flex items-center gap-1 bg-accent/10 text-accent border-accent/20">
                  <CheckCircle className="h-4 w-4" />
                  Verified Professional
                </Badge>
              )}
              <div className="flex justify-center items-center gap-2 mt-2">
                <StarRating rating={advocate.rating} starClassName="h-5 w-5" />
                <span className="text-md text-muted-foreground">({allReviews.length} reviews)</span>
              </div>
            </CardContent>
            <hr/>
            <CardContent className="p-6 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                    <Briefcase className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold">Specialization</p>
                        <p className="text-muted-foreground">{advocate.specialization}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold">Location</p>
                        <p className="text-muted-foreground">{advocate.location}</p>
                    </div>
                </div>
                 <div className="flex items-start gap-3">
                    <Calendar className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="font-semibold">Experience</p>
                        <p className="text-muted-foreground">{advocate.experience} years</p>
                    </div>
                </div>
            </CardContent>
             <hr/>
            <CardContent className="p-6 space-y-3 text-sm">
                <h3 className="font-semibold text-md">Contact Information</h3>
                <a href={`mailto:${advocate.contact.email}`} className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                    <Mail className="h-4 w-4" />
                    <span>{advocate.contact.email}</span>
                </a>
                 <a href={`tel:${advocate.contact.phone}`} className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                    <Phone className="h-4 w-4" />
                    <span>{advocate.contact.phone}</span>
                </a>
                <a href={advocate.contact.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors">
                    <Globe className="h-4 w-4" />
                    <span>{advocate.contact.website}</span>
                </a>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">About {advocate.name.split(' ')[0]}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground whitespace-pre-line">{advocate.bio}</p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl flex items-center gap-2">
                        <MessageSquare className="h-6 w-6 text-primary"/>
                        Client Reviews
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {reviewsLoading ? (
                         <p className="text-muted-foreground text-center py-4">Loading reviews...</p>
                    ) : allReviews.length > 0 ? allReviews.map(review => (
                        <EditableReview 
                            key={review.id} 
                            review={review} 
                            isOwner={user?.uid === review.userId} 
                            advocateId={advocate.id}
                        />
                    )) : (
                        <p className="text-muted-foreground text-center py-4">No reviews yet for {advocate.name}.</p>
                    )}
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Leave a Review</CardTitle>
                </CardHeader>
                <CardContent>
                   <ReviewForm advocateId={advocate.id} />
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
