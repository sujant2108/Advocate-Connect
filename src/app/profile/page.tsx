'use client';

import { useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, getDocs, deleteDoc, updateDoc, Timestamp } from 'firebase/firestore';
import { sendEmailVerification } from 'firebase/auth';
import { useDoc } from '@/firebase/firestore/use-doc';
import type { UserProfile, Advocate, Appointment } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getAdvocatesByIds } from '@/lib/data';
import AdvocateCard from '@/components/advocate-card';
import { useMemo, useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { ClipboardList, User as UserIcon, Mail, Calendar, Edit, Trash2, Briefcase, PlusCircle, Heart, CalendarCheck, Check, X, Loader2 } from 'lucide-react';
import { ClientDate } from '@/components/client-date';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { useCollection } from '@/firebase';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ClientTime } from '@/components/client-time';


export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const [advocateProfile, setAdvocateProfile] = useState<Advocate | null>(null);
  const [isAdvocateProfileLoading, setIsAdvocateProfileLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isSendingVerification, setIsSendingVerification] = useState(false);
  const [isVerificationOnCooldown, setIsVerificationOnCooldown] = useState(false);

  // All hooks are now at the top level
  const userProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);

  const appointmentsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'appointments'), where('userId', '==', user.uid));
  }, [user, firestore]);

  const { data: appointments, isLoading: appointmentsLoading } = useCollection<Appointment>(appointmentsQuery);

  const advocateAppointmentsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'appointments'), where('advocateUserId', '==', user.uid));
  }, [user, firestore]);

  const { data: advocateAppointments, isLoading: advocateAppointmentsLoading } = useCollection<Appointment>(advocateAppointmentsQuery);

  const favoriteAdvocates = useMemo(() => {
    if (!userProfile?.favoriteAdvocates) return [];
    return getAdvocatesByIds(userProfile.favoriteAdvocates);
  }, [userProfile]);
  
  const sortedAppointments = useMemo(() => {
    return appointments?.sort((a, b) => {
      const timeA = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
      const timeB = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
      return timeB - timeA;
    });
  }, [appointments]);

  const sortedAdvocateAppointments = useMemo(() => {
    return advocateAppointments?.sort((a, b) => {
      const timeA = a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
      const timeB = b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
      return timeB - timeA;
    });
  }, [advocateAppointments]);


  useEffect(() => {
    // Set time on mount to avoid hydration mismatch and start timer.
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // 60 seconds
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (user && firestore) {
      const fetchAdvocateProfile = async () => {
        setIsAdvocateProfileLoading(true);
        const advocatesRef = collection(firestore, 'advocates');
        const q = query(advocatesRef, where('userId', '==', user.uid));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const advocateDoc = querySnapshot.docs[0];
          setAdvocateProfile({ id: advocateDoc.id, ...advocateDoc.data() } as Advocate);
        } else {
          setAdvocateProfile(null);
        }
        setIsAdvocateProfileLoading(false);
      };

      fetchAdvocateProfile();
    } else {
      setIsAdvocateProfileLoading(false);
    }
  }, [user, firestore]);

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
  
  const handleDeleteAdvocateProfile = async () => {
    if (!firestore || !advocateProfile) return;

    try {
      const advocateDocRef = doc(firestore, 'advocates', advocateProfile.id);
      await deleteDoc(advocateDocRef);
      toast({
        title: "Success",
        description: "Your advocate profile has been deleted.",
      });
      setAdvocateProfile(null); // Refresh state to remove the card
    } catch (error: any) {
       toast({
        title: "Error",
        description: "Could not delete your advocate profile. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    if (!firestore) return;
    const appointmentRef = doc(firestore, 'appointments', appointmentId);
    try {
      await deleteDoc(appointmentRef);
      toast({
        title: 'Appointment Cancelled',
        description: 'Your appointment request has been successfully cancelled.',
      });
    } catch (error: any) {
      toast({
        title: 'Cancellation Failed',
        description: 'Could not cancel the appointment. Please try again.',
        variant: 'destructive',
      });
    }
  };
  
  const handleUpdateAppointmentStatus = async (appointmentId: string, status: 'Accepted' | 'Rejected') => {
    if (!firestore) return;
    const appointmentRef = doc(firestore, 'appointments', appointmentId);
    try {
      await updateDoc(appointmentRef, { status });
      toast({
        title: `Appointment ${status}`,
        description: `The appointment request has been ${status.toLowerCase()}.`
      });
    } catch (error: any) {
      toast({
        title: "Update Failed",
        description: "Could not update the appointment status.",
        variant: "destructive"
      });
    }
  };

  const isLoading = isUserLoading || isProfileLoading || isAdvocateProfileLoading || appointmentsLoading || advocateAppointmentsLoading;

  if (isLoading) {
    return (
        <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-8 w-3/4" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center space-x-4">
                                <Skeleton className="h-16 w-16 rounded-full" />
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-48" />
                                    <Skeleton className="h-4 w-32" />
                                </div>
                            </div>
                             <Skeleton className="h-4 w-full" />
                             <Skeleton className="h-4 w-full" />
                        </CardContent>
                    </Card>
                </div>
                 <div className="lg:col-span-2 space-y-8">
                    <Card>
                         <CardHeader>
                             <Skeleton className="h-8 w-1/2" />
                         </CardHeader>
                         <CardContent>
                            <Skeleton className="h-40 w-full" />
                         </CardContent>
                    </Card>
                    <Card>
                         <CardHeader>
                             <Skeleton className="h-8 w-1/2" />
                         </CardHeader>
                         <CardContent>
                            <Skeleton className="h-40 w-full" />
                         </CardContent>
                    </Card>
                 </div>
            </div>
        </div>
    );
  }

  if (!user || !userProfile) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p>You must be logged in to view your profile.</p>
         <Button asChild className="mt-4">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">Your Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="text-xl bg-primary text-primary-foreground">
                    {advocateProfile 
                      ? advocateProfile.name.split(" ").map((n) => n[0]).slice(0, 2).join("")
                      : userProfile.displayName?.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h2 className="text-xl font-semibold">{advocateProfile ? advocateProfile.name : userProfile.displayName}</h2>
                </div>
              </div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-primary" />
                    <span>{userProfile.email}</span>
                    {user.emailVerified ? (
                        <Badge variant="secondary" className="bg-accent/10 text-accent border-accent/20">Verified</Badge>
                    ) : (
                        <Badge variant="destructive">Unverified</Badge>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span>Joined on <ClientDate dateString={userProfile.dateJoined} /></span>
                </div>
              </div>
            </CardContent>
            {!user.emailVerified && (
              <CardFooter className="flex-col items-start border-t pt-4">
                <p className="text-sm text-muted-foreground mb-2">Your email is not verified.</p>
                 <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSendVerification}
                    disabled={isSendingVerification || isVerificationOnCooldown}
                  >
                    {isSendingVerification ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    {isVerificationOnCooldown ? 'Wait to Resend' : 'Send Verification Email'}
                  </Button>
              </CardFooter>
            )}
          </Card>
        </div>
        <div className="lg:col-span-2 space-y-8">
           <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center gap-2">
                <Briefcase className="h-6 w-6 text-primary"/>
                Your Advocate Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              {advocateProfile ? (
                <AdvocateCard advocate={advocateProfile} />
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <p>You have not created an advocate profile yet.</p>
                   <Button asChild className="mt-4">
                      <Link href="/advocates/create">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Your Profile
                      </Link>
                    </Button>
                </div>
              )}
            </CardContent>
            {advocateProfile && (
              <CardFooter className="border-t pt-4 flex justify-end gap-2">
                <Button variant="outline" asChild>
                  <Link href={`/profile/advocate/edit`}>
                    <Edit className="mr-2 h-4 w-4" /> Edit Profile
                  </Link>
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      <Trash2 className="mr-2 h-4 w-4" /> Delete Profile
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete your advocate profile.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteAdvocateProfile}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardFooter>
            )}
          </Card>

           {advocateProfile && (
            <Card>
              <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                  <ClipboardList className="h-6 w-6 text-primary"/>
                  Appointment Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sortedAdvocateAppointments && sortedAdvocateAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {sortedAdvocateAppointments.map((appointment) => (
                      <div key={appointment.id} className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 rounded-lg border p-4">
                        <div className="flex-grow">
                          <p className="font-semibold text-lg">{appointment.userName}</p>
                          <p className="text-sm text-muted-foreground">
                            <ClientDate dateString={appointment.appointmentDate} /> at <ClientTime dateString={appointment.appointmentDate} />
                          </p>
                          {appointment.note && <p className="text-sm mt-2 italic text-muted-foreground border-l-2 pl-2">"{appointment.note}"</p>}
                        </div>
                        <div className='flex flex-col items-center gap-2 self-start'>
                           <Badge variant={
                              appointment.status === 'Accepted' ? 'secondary' :
                              appointment.status === 'Rejected' ? 'destructive' :
                              'default'
                            } className={cn("w-full justify-center", {
                                'bg-accent/10 text-accent border-accent/20': appointment.status === 'Accepted',
                                'bg-primary/10 text-primary border-primary/20': appointment.status === 'Pending',
                            })}>
                              {appointment.status}
                          </Badge>
                          {appointment.status === 'Pending' && (
                            <div className="flex gap-2 mt-2">
                              <Button size="sm" variant="outline" className="text-accent hover:bg-accent/10 hover:text-accent border-accent/30" onClick={() => handleUpdateAppointmentStatus(appointment.id, 'Accepted')}>
                                <Check className="h-4 w-4" />
                                <span className="hidden sm:inline ml-2">Accept</span>
                              </Button>
                              <Button size="sm" variant="outline" className="text-destructive hover:bg-destructive/10 hover:text-destructive border-destructive/30" onClick={() => handleUpdateAppointmentStatus(appointment.id, 'Rejected')}>
                                <X className="h-4 w-4" />
                                <span className="hidden sm:inline ml-2">Reject</span>
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    You have no pending appointment requests.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
          
           <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center gap-2">
                <CalendarCheck className="h-6 w-6 text-primary"/>
                Your Booked Appointments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {sortedAppointments && sortedAppointments.length > 0 ? (
                <div className="space-y-4">
                  {sortedAppointments.map((appointment) => {
                     const createdAtTime = appointment.createdAt instanceof Timestamp 
                        ? appointment.createdAt.toMillis() 
                        : new Date(appointment.createdAt).getTime();
                    const timeDiff = currentTime.getTime() - createdAtTime;
                    const isCancellable = appointment.status === 'Pending' && timeDiff < 10 * 60 * 1000; // 10 minutes

                    return (
                      <div key={appointment.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-lg border p-4">
                        <div>
                          <p className="font-semibold text-lg">{appointment.advocateName}</p>
                          <p className="text-sm text-muted-foreground">
                             <ClientDate dateString={appointment.appointmentDate} /> at <ClientTime dateString={appointment.appointmentDate} />
                          </p>
                          {appointment.note && <p className="text-sm mt-2 italic text-muted-foreground border-l-2 pl-2">"{appointment.note}"</p>}
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <Badge variant={
                              appointment.status === 'Accepted' ? 'secondary' :
                              appointment.status === 'Rejected' ? 'destructive' :
                              'default'
                          } className={cn('w-24 justify-center', {
                              'bg-accent/10 text-accent border-accent/20': appointment.status === 'Accepted',
                              'bg-primary/10 text-primary border-primary/20': appointment.status === 'Pending',
                          })}>
                              {appointment.status}
                          </Badge>
                          {isCancellable && (
                             <AlertDialog>
                              <AlertDialogTrigger asChild>
                                 <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive-foreground hover:bg-destructive/90 active:bg-destructive active:text-destructive-foreground h-8 w-8">
                                    <Trash2 className="h-4 w-4" />
                                    <span className="sr-only">Cancel Request</span>
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently cancel your appointment request. This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Back</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleCancelAppointment(appointment.id)}>
                                    Yes, Cancel
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  You haven't booked any appointments yet.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center gap-2">
                <Heart className="h-6 w-6 text-primary"/>
                Your Favorites
              </CardTitle>
            </CardHeader>
            <CardContent>
              {favoriteAdvocates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {favoriteAdvocates.map((advocate) => (
                    <AdvocateCard key={advocate.id} advocate={advocate} />
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  You haven't added any advocates to your favorites yet.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
