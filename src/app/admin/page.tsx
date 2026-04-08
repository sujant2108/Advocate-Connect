'use client';

import { useUser, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { collection, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import type { Advocate, Appointment } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ClientDate } from '@/components/client-date';
import { ClientTime } from '@/components/client-time';
import { useToast } from '@/hooks/use-toast';
import { ShieldCheck, ShieldX, Loader2, Ban, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export default function AdminPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isProcessing, startTransition] = useTransition();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('pending-advocates');
  
  const isAdmin = useMemo(() => user?.email === 'advocate@gmail.com', [user]);

  const advocatesRef = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null;
    return collection(firestore, 'advocates');
  }, [firestore, isAdmin]);
  const { data: advocates, isLoading: advocatesLoading } = useCollection<Advocate>(advocatesRef);

  const appointmentsRef = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null;
    return collection(firestore, 'appointments');
  }, [firestore, isAdmin]);
  const { data: appointments, isLoading: appointmentsLoading } = useCollection<Appointment>(appointmentsRef);

  const pendingAdvocates = useMemo(() => {
    return advocates?.filter(adv => adv.verificationStatus === 'Pending') || [];
  }, [advocates]);

  const handleVerifyAdvocate = (advocateId: string) => {
    if (!firestore) return;
    setProcessingId(advocateId);
    startTransition(async () => {
      const advocateDocRef = doc(firestore, 'advocates', advocateId);
      try {
        await updateDoc(advocateDocRef, {
          isVerified: true,
          verificationStatus: 'Verified'
        });
        toast({
          title: 'Advocate Verified',
          description: 'The advocate profile has been successfully verified.',
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Verification Failed',
          description: error.message || 'An error occurred during verification.',
        });
      } finally {
        setProcessingId(null);
      }
    });
  };
  
  const handleRejectAdvocate = (advocateId: string) => {
    if (!firestore) return;
    setProcessingId(advocateId);
    startTransition(async () => {
        const advocateDocRef = doc(firestore, 'advocates', advocateId);
        try {
            await deleteDoc(advocateDocRef);
            toast({
                title: 'Advocate Rejected',
                description: 'The advocate profile has been deleted.',
                variant: 'destructive',
            });
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Action Failed',
                description: error.message || 'An error occurred while rejecting the profile.',
            });
        } finally {
            setProcessingId(null);
        }
    });
  };

  const handleToggleSuspend = (advocate: Advocate) => {
    if (!firestore) return;
    setProcessingId(advocate.id);
    const isSuspended = advocate.verificationStatus === 'Suspended';
    const newStatus = isSuspended ? 'Verified' : 'Suspended';
    const newVerification = !isSuspended;
    startTransition(async () => {
      const advocateDocRef = doc(firestore, 'advocates', advocate.id);
      try {
        await updateDoc(advocateDocRef, {
          verificationStatus: newStatus,
          isVerified: newVerification
        });
        toast({
          title: `Advocate ${newStatus}`,
          description: `The advocate profile has been successfully ${newStatus.toLowerCase()}.`,
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Update Failed',
          description: error.message || 'An error occurred.',
        });
      } finally {
        setProcessingId(null);
      }
    });
  };

  const handleDeleteProfile = (advocateId: string) => {
    if (!firestore) return;
    setProcessingId(advocateId);
    startTransition(async () => {
      const advocateDocRef = doc(firestore, 'advocates', advocateId);
      try {
        await deleteDoc(advocateDocRef);
        toast({
          title: 'Advocate Deleted',
          description: 'The advocate profile has been permanently removed.',
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Deletion Failed',
          description: error.message || 'An error occurred while deleting the profile.',
        });
      } finally {
        setProcessingId(null);
      }
    });
  };

  if (isUserLoading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-4">Loading Admin Panel...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
        <div className="container mx-auto px-4 py-12 text-center">
            <h1 className="text-2xl font-bold">Access Denied</h1>
            <p>You do not have permission to view this page.</p>
        </div>
    )
  }

  const isLoading = advocatesLoading || appointmentsLoading;

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-headline text-3xl font-bold mb-8">Admin Panel</h1>
      
      {/* Desktop Tabs */}
      <div className="hidden sm:block">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending-advocates">Pending Advocates ({pendingAdvocates.length})</TabsTrigger>
            <TabsTrigger value="all-advocates">All Advocates ({advocates?.length || 0})</TabsTrigger>
            <TabsTrigger value="all-appointments">All Appointments ({appointments?.length || 0})</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Mobile Select Menu */}
      <div className="sm:hidden mb-4 space-y-2">
        <Label htmlFor="admin-view-select">Select View</Label>
        <Select value={activeTab} onValueChange={setActiveTab}>
          <SelectTrigger id="admin-view-select" className="w-full">
            <SelectValue placeholder="Select a view" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending-advocates">Pending Advocates ({pendingAdvocates.length})</SelectItem>
            <SelectItem value="all-advocates">All Advocates ({advocates?.length || 0})</SelectItem>
            <SelectItem value="all-appointments">All Appointments ({appointments?.length || 0})</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Content Area */}
      <div className="mt-4">
        {activeTab === 'pending-advocates' && (
          <Card>
            <CardHeader>
              <CardTitle>Pending Verification</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Bar Council ID</TableHead>
                      <TableHead>Specialization</TableHead>
                      <TableHead>Experience</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingAdvocates.length > 0 ? pendingAdvocates.map(advocate => (
                      <TableRow key={advocate.id}>
                        <TableCell className="font-medium">{advocate.name}</TableCell>
                        <TableCell>{advocate.location}</TableCell>
                        <TableCell>{advocate.barCouncilId}</TableCell>
                        <TableCell>{advocate.specialization}</TableCell>
                        <TableCell>{advocate.experience} yrs</TableCell>
                        <TableCell>{advocate.contact.email}</TableCell>
                        <TableCell className="text-right flex items-center justify-end gap-2">
                          <Button onClick={() => handleVerifyAdvocate(advocate.id)} disabled={isProcessing && processingId === advocate.id} size="sm">
                            {isProcessing && processingId === advocate.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                            Verify
                          </Button>
                           <Button variant="destructive" onClick={() => handleRejectAdvocate(advocate.id)} disabled={isProcessing && processingId === advocate.id} size="sm">
                            {isProcessing && processingId === advocate.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldX className="mr-2 h-4 w-4" />}
                            Reject
                          </Button>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center h-24">No pending advocates.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
        {activeTab === 'all-advocates' && (
           <Card>
            <CardHeader>
              <CardTitle>All Advocates</CardTitle>
            </CardHeader>
            <CardContent>
               {isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Specialization</TableHead>
                      <TableHead>Experience</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {advocates?.map(advocate => (
                      <TableRow key={advocate.id}>
                        <TableCell className="font-medium">{advocate.name}</TableCell>
                        <TableCell>{advocate.contact.email}</TableCell>
                        <TableCell>{advocate.location}</TableCell>
                        <TableCell>{advocate.specialization}</TableCell>
                        <TableCell>{advocate.experience} yrs</TableCell>
                        <TableCell>
                           <Badge variant={
                              advocate.verificationStatus === 'Verified' ? 'secondary' :
                              advocate.verificationStatus === 'Suspended' ? 'destructive' :
                              'default'
                           } className={cn({
                            'bg-accent/10 text-accent border-accent/20': advocate.verificationStatus === 'Verified',
                            'bg-primary/10 text-primary border-primary/20': advocate.verificationStatus === 'Pending',
                           })}>
                            {advocate.verificationStatus}
                           </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end items-center gap-2">
                            <Button 
                              onClick={() => handleToggleSuspend(advocate)}
                              disabled={isProcessing && processingId === advocate.id}
                              size="sm"
                              variant="outline"
                            >
                               {isProcessing && processingId === advocate.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Ban className="mr-2 h-4 w-4" />}
                               {advocate.verificationStatus === 'Suspended' ? 'Unsuspend' : 'Suspend'}
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button 
                                  size="sm" 
                                  variant="destructive"
                                  disabled={isProcessing && processingId === advocate.id}
                                >
                                  {isProcessing && processingId === advocate.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the advocate profile for {advocate.name}.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteProfile(advocate.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
        {activeTab === 'all-appointments' && (
          <Card>
            <CardHeader>
              <CardTitle>All Appointments</CardTitle>
            </CardHeader>
            <CardContent>
               {isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Advocate</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appointments?.map(appointment => (
                      <TableRow key={appointment.id}>
                        <TableCell>{appointment.userName}</TableCell>
                        <TableCell>{appointment.advocateName}</TableCell>
                        <TableCell><ClientDate dateString={appointment.appointmentDate} /> at <ClientTime dateString={appointment.appointmentDate} /></TableCell>
                        <TableCell>
                          <Badge variant={
                              appointment.status === 'Accepted' ? 'secondary' :
                              appointment.status === 'Rejected' ? 'destructive' :
                              'default'
                          } className={cn({
                            'bg-accent/10 text-accent border-accent/20': appointment.status === 'Accepted',
                            'bg-primary/10 text-primary border-primary/20': appointment.status === 'Pending',
                          })}>
                            {appointment.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
