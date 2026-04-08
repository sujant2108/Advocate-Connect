'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Image from 'next/image';
import { notFound, useParams } from 'next/navigation';
import { getAdvocateById, getReviewsByAdvocateId } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { StarRating } from '@/components/star-rating';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, Phone, Globe, CheckCircle, Briefcase, MapPin, Calendar as CalendarIcon, MessageSquare, ShieldBan, Lock, CalendarPlus, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import ReviewForm from '@/components/review-form';
import { useUser, useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, doc, serverTimestamp } from 'firebase/firestore';
import { sendEmailVerification } from 'firebase/auth';
import { useCollection } from '@/firebase/firestore/use-collection';
import { useDoc } from '@/firebase/firestore/use-doc';
import type { Review, Advocate, UserProfile } from '@/lib/types';
import EditableReview from '@/components/editable-review';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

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
  const { toast } = useToast();

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);
  const { data: userProfile } = useDoc<UserProfile>(userProfileRef);

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [note, setNote] = useState('');
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const [isVerificationOnCooldown, setIsVerificationOnCooldown] = useState(false);

  const timeSlots = React.useMemo(() => {
    const slots = [];
    for (let i = 1; i <= 12; i++) {
        const hour = i.toString().padStart(2, '0');
        slots.push(`${hour}:00`);
        slots.push(`${hour}:30`);
    }
    return slots;
  }, []);
  
  const [selectedTime, setSelectedTime] = useState<string>('09:00');
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('AM');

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

  const handlePrevTime = () => {
    const currentIndex = timeSlots.indexOf(selectedTime);
    const prevIndex = (currentIndex - 1 + timeSlots.length) % timeSlots.length;
    setSelectedTime(timeSlots[prevIndex]);
  };

  const handleNextTime = () => {
    const currentIndex = timeSlots.indexOf(selectedTime);
    const nextIndex = (currentIndex + 1) % timeSlots.length;
    setSelectedTime(timeSlots[nextIndex]);
  };
  
  const handleSendVerification = () => {
    if (user && !isSendingVerification && !isVerificationOnCooldown) {
        setIsSendingVerification(true);
        setIsVerificationOnCooldown(true);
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
                setTimeout(() => setIsVerificationOnCooldown(false), 60000);
            });
    }
  };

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

  const handleBooking = () => {
    if (!selectedDate || !selectedTime) {
        toast({
            variant: 'destructive',
            title: 'Incomplete Selection',
            description: 'Please select both a date and a time.'
        });
        return;
    }
    
    if (!firestore || !user) {
      toast({
          variant: 'destructive',
          title: 'Booking Failed',
          description: 'You must be logged in to book an appointment.'
      });
      return;
    }
    
    if (!finalAdvocate.userId) {
      toast({
        variant: "destructive",
        title: "Booking Unavailable",
        description: "This advocate cannot be booked through the platform at this time.",
      });
      return;
    }

    const [hour, minute] = selectedTime.split(':').map(Number);
    const fullDate = new Date(selectedDate);
    let hours = hour;
    if (selectedPeriod === 'PM' && hours < 12) {
        hours += 12;
    }
    if (selectedPeriod === 'AM' && hours === 12) { // Midnight case: 12:00 AM is 00:00
        hours = 0;
    }
    fullDate.setHours(hours, minute, 0, 0); // set seconds and ms to 0

    const prefixedUserName = user.displayName || user.email || "Unknown User";

    const appointmentsCollection = collection(firestore, 'appointments');
    const newAppointmentData = {
        userId: user.uid,
        userName: prefixedUserName,
        advocateId: finalAdvocate.id,
        advocateName: finalAdvocate.name,
        advocateUserId: finalAdvocate.userId,
        appointmentDate: fullDate.toISOString(),
        note: note,
        status: 'Pending',
        createdAt: serverTimestamp(),
    };

    addDocumentNonBlocking(appointmentsCollection, newAppointmentData);

    toast({
        title: 'Appointment Requested',
        description: `Your request has been sent to ${finalAdvocate.name}. You can check its status on your profile page.`,
    });
    
    // Reset form
    setSelectedDate(new Date());
    setSelectedTime('09:00');
    setSelectedPeriod('AM');
    setNote('');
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
                <CalendarIcon className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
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
                  {user.uid !== finalAdvocate.userId && (
                    user.emailVerified ? (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="w-full !mt-6">
                            <CalendarPlus className="h-4 w-4" />
                            Book Appointment
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md flex flex-col max-h-[90vh]">
                          <DialogHeader className="p-6 pb-4">
                            <DialogTitle>Book an Appointment with {finalAdvocate.name}</DialogTitle>
                            <DialogDescription>
                              Select a date and time for your consultation.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="overflow-y-auto px-6 pb-4 space-y-6 flex-grow">
                            <div className="flex justify-center">
                              <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                className="rounded-md border"
                                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label htmlFor="time-slot" className="text-sm font-medium">Select a Time</Label>
                              <div id="time-slot" className="flex items-center justify-between rounded-md border p-1.5">
                                  <div className="flex-1 flex items-baseline justify-center gap-1">
                                      <span className="text-xl font-semibold tabular-nums">
                                          {selectedTime}
                                      </span>
                                      <button 
                                          type="button"
                                          className="text-lg font-semibold text-primary px-2 rounded-md hover:bg-accent"
                                          onClick={() => setSelectedPeriod(p => p === 'AM' ? 'PM' : 'AM')}
                                      >
                                          {selectedPeriod}
                                      </button>
                                  </div>
                                  <div className="flex flex-col">
                                      <Button variant="ghost" size="icon" onClick={handlePrevTime} className="h-6 w-6">
                                          <ChevronUp className="h-4 w-4" />
                                          <span className="sr-only">Previous time</span>
                                      </Button>
                                      <Button variant="ghost" size="icon" onClick={handleNextTime} className="h-6 w-6">
                                          <ChevronDown className="h-4 w-4" />
                                          <span className="sr-only">Next time</span>
                                      </Button>
                                  </div>
                              </div>
                            </div>

                            <div>
                              <Label htmlFor="booking-note" className="text-sm font-medium">
                                    Note (Optional)
                              </Label>
                              <Textarea
                                id="booking-note"
                                className="mt-2"
                                placeholder="Briefly describe your legal issue..."
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                />
                            </div>
                          </div>
                          <DialogFooter className="p-6 pt-4 border-t">
                            <DialogClose asChild>
                              <Button type="button" variant="outline">Cancel</Button>
                            </DialogClose>
                            <DialogClose asChild>
                              <Button type="button" onClick={handleBooking}>
                                Request Appointment
                              </Button>
                            </DialogClose>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    ) : (
                       <div className="!mt-6">
                        <Alert variant="destructive">
                            <ShieldBan className="h-4 w-4" />
                            <AlertTitle>Email Verification Required</AlertTitle>
                            <AlertDescription>
                                You must verify your email to book an appointment.
                            </AlertDescription>
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-2 text-destructive border-destructive hover:bg-destructive/10"
                              onClick={handleSendVerification}
                              disabled={isSendingVerification || isVerificationOnCooldown}
                            >
                              {isSendingVerification ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                              {isVerificationOnCooldown ? 'Wait to Resend' : 'Resend verification link'}
                            </Button>
                        </Alert>
                      </div>
                    )
                  )}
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

          {user?.uid !== finalAdvocate.userId && (
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-2xl">Leave a Review</CardTitle>
              </CardHeader>
              <CardContent>
                <ReviewForm advocateId={finalAdvocate.id} />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

    