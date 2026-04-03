'use client';

import React, { Suspense, useMemo } from 'react';
import Image from 'next/image';
import { notFound, useParams } from 'next/navigation';
import { getAdvocateById, getReviewsByAdvocateId } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/star-rating';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, Globe, CheckCircle, Briefcase, MapPin, Calendar, MessageSquare, ShieldBan, Lock, CalendarPlus } from 'lucide-react';
import ReviewForm from '@/components/review-form';
import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { useCollection } from '@/firebase/firestore/use-collection';
import { useDoc } from '@/firebase/firestore/use-doc';
import type { Review, Advocate } from '@/lib/types';
import EditableReview from '@/components/editable-review';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

// ✅ Outer component wrapped in Suspense for Next.js hydration safety
export default function AdvocateProfilePage() {
  return (
    <Suspense fallback={<div className="text-center py-10">Loading profile...</div>}>
      <AdvocateProfileContent />
    </Suspense>
  );
}

// ✅ Actual content component (your original logic)
function AdvocateProfileContent() {
  const params = useParams();
  const id = params.id as string;
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const advocateRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'advocates', id);
  }, [firestore, id]);

  const { data: advocateData, isLoading: advocateLoading } = useDoc<Advocate>(advocateRef);
  const staticAdvocate = useMemo(() => getAdvocateById(id), [id]);
  const advocate = advocateData || staticAdvocate;

  const reviewsRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return collection(firestore, 'advocates', id, 'reviews');
  }, [firestore, id]);

  const { data: firestoreReviews, isLoading: reviewsLoading } = useCollection<Review>(reviewsRef);

  const allReviews = useMemo(() => {
    const staticReviews = getReviewsByAdvocateId(id);
    if (!firestoreReviews) return staticReviews;

    const reviewMap = new Map<string, Review>();
    staticReviews.forEach(r => reviewMap.set(r.id, r));
    firestoreReviews.forEach(r => reviewMap.set(r.id, r));
    return Array.from(reviewMap.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [firestoreReviews, id]);

  const aggregateRating = useMemo(() => {
    if (allReviews.length === 0) return advocate?.rating || 0;
    const total = allReviews.reduce((acc, review) => acc + review.rating, 0);
    return total / allReviews.length;
  }, [allReviews, advocate]);

  if (advocateLoading || isUserLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6 text-center space-y-4">
                <Skeleton className="h-36 w-36 rounded-full mx-auto" />
                <Skeleton className="h-8 w-3/4 mx-auto" />
                <Skeleton className="h-6 w-1/2 mx-auto" />
                <Skeleton className="h-5 w-1/3 mx-auto" />
              </CardContent>
              <hr />
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          </div>
          <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-1/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-1/3" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!advocate) return notFound();

  const finalAdvocate = {
    ...staticAdvocate,
    ...advocateData,
    id: id,
    rating: aggregateRating,
    contact: {
      email: advocateData?.contact?.email || staticAdvocate?.contact?.email || '',
      phone: advocateData?.contact?.phone || staticAdvocate?.contact?.phone || '',
      website: advocateData?.contact?.website || staticAdvocate?.contact?.website || '',
    },
    avatarUrl:
      advocateData?.avatarUrl ||
      staticAdvocate?.avatarUrl ||
      'https://picsum.photos/seed/placeholder/200/200',
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="p-6 text-center">
              <Image
                src={finalAdvocate.avatarUrl}
                alt={`Portrait of ${finalAdvocate.name}`}
                width={150}
                height={150}
                onContextMenu={(e) => e.preventDefault()}
                className="rounded-full mx-auto border-4 border-primary/20 shadow-lg object-cover pointer-events-none"
              />
              <h1 className="font-headline text-3xl font-bold mt-4">{finalAdvocate.name}</h1>
              {finalAdvocate.isVerified ? (
                <Badge variant="secondary" className="mt-2 inline-flex items-center gap-1 bg-accent/10 text-accent border-accent/20">
                  <CheckCircle className="h-4 w-4" />
                  Verified Professional
                </Badge>
              ) : (
                 <Badge variant="secondary" className="mt-2 inline-flex items-center gap-1 bg-primary/10 text-primary border-primary/20">
                  <Briefcase className="h-4 w-4" />
                  In Practice
                </Badge>
              )}
              <div className="flex justify-center items-center gap-2 mt-2">
                <StarRating rating={finalAdvocate.rating} starClassName="h-5 w-5" />
                <span className="text-md text-muted-foreground">({allReviews.length} reviews)</span>
              </div>
            </CardContent>
            <hr />
            <CardContent className="p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Briefcase className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Specialization</p>
                  <p className="text-muted-foreground">{finalAdvocate.specialization}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Location</p>
                  <p className="text-muted-foreground">{finalAdvocate.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Experience</p>
                  <p className="text-muted-foreground">{finalAdvocate.experience} years</p>
                </div>
              </div>
            </CardContent>
            <hr />
            <CardContent className="p-6 space-y-3 text-sm">
              <h3 className="font-semibold text-md">Contact Information</h3>
              {user ? (
                <>
                    <a
                    href={`mailto:${finalAdvocate.contact.email}`}
                    className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Mail className="h-4 w-4" />
                    <span>{finalAdvocate.contact.email}</span>
                  </a>
                  <a
                    href={`tel:${finalAdvocate.contact.phone}`}
                    className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Phone className="h-4 w-4" />
                    <span>{finalAdvocate.contact.phone}</span>
                  </a>
                  {finalAdvocate.contact.website && (
                    <a
                      href={finalAdvocate.contact.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Globe className="h-4 w-4" />
                      <span>{finalAdvocate.contact.website}</span>
                    </a>
                  )}
                   <Button asChild className="w-full !mt-6">
                    <a href={`mailto:${finalAdvocate.contact.email}?subject=Appointment%20Request%20with%20${finalAdvocate.name}`}>
                      <CalendarPlus className="h-4 w-4" />
                      Book Appointment
                    </a>
                  </Button>
                </>
              ) : (
                <div className="text-center bg-secondary/50 rounded-lg p-4">
                  <Lock className="h-6 w-6 text-primary mx-auto mb-2" />
                  <p className="font-semibold text-foreground">Log in to view</p>
                  <p className="text-xs text-muted-foreground">Full contact details are available to members only.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">About {finalAdvocate.name.split(' ')[0]}</CardTitle>
            </CardHeader>
            <CardContent>
               {user ? (
                 <p className="text-muted-foreground whitespace-pre-line">{finalAdvocate.bio}</p>
               ) : (
                 <div className="relative">
                   <p className="text-muted-foreground whitespace-pre-line blur-md select-none pointer-events-none">
                     {finalAdvocate.bio}
                   </p>
                   <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-lg">
                      <Alert className="max-w-md text-center">
                        <AlertTitle className="font-headline text-lg">Want to know more?</AlertTitle>
                        <AlertDescription>
                          Sign up or log in to view the full biography and contact information.
                        </AlertDescription>
                        <div className="flex gap-4 justify-center mt-4">
                            <Button asChild><Link href="/login">Log In</Link></Button>
                            <Button asChild variant="outline"><Link href="/signup">Sign Up</Link></Button>
                        </div>
                      </Alert>
                   </div>
                 </div>
               )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center gap-2">
                <MessageSquare className="h-6 w-6 text-primary" />
                Client Reviews
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {reviewsLoading ? (
                <p className="text-muted-foreground text-center py-4">Loading reviews...</p>
              ) : allReviews.length > 0 ? (
                allReviews.map(review => (
                  <EditableReview
                    key={review.id}
                    review={review}
                    isOwner={user?.uid === review.userId}
                    advocateId={finalAdvocate.id}
                  />
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No reviews yet for {finalAdvocate.name}.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Leave a Review</CardTitle>
            </CardHeader>
            <CardContent>
              <ReviewForm advocateId={finalAdvocate.id} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
